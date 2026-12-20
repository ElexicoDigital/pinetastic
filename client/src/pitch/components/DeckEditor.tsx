import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Eye, EyeOff, LockKeyhole, RotateCcw, X } from 'lucide-react';
import { z } from 'zod';
import { verifyEditCode } from '@/pitch/lib/gate.functions';

type Slide = { num: number; label: string; html: string | null };
type Values = Record<string, string>;
type Field = [selector: string, label: string, limit: number];

// Only replace text in selected elements. Never interpolate draft text into HTML.
const fields: Record<number, Field[]> = {
  1: [
    ['.pf-kicker', 'Opening line', 26],
    ['.pf-cover p', 'Tagline', 54],
  ],
  3: [
    ['.pine-solution header p', 'Process', 155],
    ['.ps-outputs p', 'Application', 52],
  ],
  4: [
    ['.seed-split h3', 'Market focus', 40],
    ['.seed-split p:not(.seed-small)', 'Buyer description', 110],
  ],
  5: [['.seed-products figcaption b', 'Product', 30]],
  11: [['.seed-list p', 'Business model', 145]],
  12: [
    ['.tm-role', 'Role', 25],
    ['.tm-bio', 'Responsibilities', 110],
  ],
  13: [
    ['.seed-ask > div > strong', 'Amount including currency', 12],
    ['.seed-ask > div > p', 'Funding purpose', 132],
    ['.seed-uses p', 'Use of funds', 68],
  ],
};

function readSlide(slide: Slide, changes: Values = {}) {
  const items: { id: string; label: string; value: string; limit: number }[] = [];
  if (!fields[slide.num] || !slide.html) return { items, slide };
  const template = document.createElement('template');
  template.innerHTML = slide.html;
  fields[slide.num]?.forEach(([selector, label, max], group) => {
    const nodes = template.content.querySelectorAll(selector);
    nodes.forEach((node, index) => {
      const id = [slide.num, group, index].join('.');
      const value = node.textContent ?? '';
      const limit = Math.max(max, value.length);
      const caption = node.parentElement?.querySelector('h3,.tm-name,h4')?.textContent;
      items.push({
        id,
        label: nodes.length === 1 ? label : label + ' / ' + (caption || index + 1),
        value,
        limit,
      });
      const text = changes[id]?.trim();
      if (text && text.length <= limit && text !== value) node.textContent = text;
    });
  });
  return { items, slide: { ...slide, html: template.innerHTML } };
}

const key = 'pinetastic:deck:edits:v1';
const snapshot = z.object({
  id: z.string(),
  expires: z.number(),
  minutes: z.number(),
  changes: z.record(z.string(), z.string()),
});
type Session = z.infer<typeof snapshot>;
function clear() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* Storage may be disabled. */
  }
}

export function useDeckEdits(originals: Slide[]) {
  const [session, setSession] = useState<Session | null>(null);
  const reset = () => {
    clear();
    setSession(null);
  };
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return;
      const saved = snapshot.parse(JSON.parse(raw));
      if (saved.expires > Date.now()) setSession(saved);
      else clear();
    } catch {
      clear();
    }
  }, []);
  useEffect(() => {
    if (!session?.expires) return;
    const check = () => {
      if (Date.now() >= session.expires) reset();
    };
    const timer = window.setTimeout(check, Math.max(0, session.expires - Date.now() + 5));
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [session]);
  const slides = useMemo(
    () =>
      !session
        ? originals
        : originals.map((slide) =>
            Object.keys(session.changes).some((id) => id.startsWith(slide.num + '.'))
              ? readSlide(slide, session.changes).slide
              : slide,
          ),
    [originals, session],
  );
  function save(changes: Values, minutes: number) {
    if (!Object.keys(changes).length) {
      reset();
      return;
    }
    const next = {
      id: crypto.randomUUID(),
      minutes,
      expires: minutes ? Date.now() + minutes * 60000 : 0,
      changes,
    };
    if (minutes) sessionStorage.setItem(key, JSON.stringify(next));
    else clear();
    setSession(next);
  }
  return { slides, session, reset, save };
}

type Props = ReturnType<typeof useDeckEdits> & {
  initial: number;
  go: (n: number) => void;
  close: () => void;
};
export function DeckEditor({ slides, session, initial, go, close, reset, save }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [allowed, unlock] = useState(false);
  const [visible, show] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, ask] = useState(false);
  const [index, select] = useState(initial);
  const [draft, setDraft] = useState<Values>(session?.changes ?? {});
  const [minutes, time] = useState(session?.minutes ?? 0);
  const durations = [0, 20, 30, 60, 120, 240, 300];
  const [custom, customize] = useState(!durations.includes(minutes));
  const page = slides[index]!;
  const items = useMemo(() => (allowed ? readSlide(page).items : []), [page, allowed]);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    ref.current
      ?.querySelector('button[aria-current=true]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [allowed, index]);
  async function verify() {
    setBusy(true);
    try {
      const message = await verifyEditCode({ data: { code } });
      setError(message);
      if (!message) {
        unlock(true);
        setCode('');
      }
    } catch {
      setError('Could not verify access. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      className={'pe ' + (allowed ? 'pe-wide' : '')}
      onCancel={close}
      aria-label="Slide Editor"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!allowed) {
            if (!busy && code.length === 4) void verify();
            return;
          }
          if (Object.values(draft).some((value) => !value.trim())) {
            setError('Fill in the empty fields before saving.');
            return;
          }
          try {
            save(draft, minutes);
            go(index);
            close();
          } catch {
            setError('Storage unavailable. Choose Until refresh.');
          }
        }}
      >
        <button type="button" className="pe-close" onClick={close} aria-label="Close editor">
          <X size={18} />
        </button>
        {!allowed ? (
          <div className="pe-gate">
            <h2>Slide Editor</h2>
            <p>You need to enter the edit code to access the edit feature.</p>
            <div className="pe-code">
              <input
                name="code"
                autoFocus
                type={visible ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                aria-label="Edit code"
                placeholder="Edit code"
                maxLength={4}
                value={code}
                required
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
              />
              <button
                type="button"
                aria-label={visible ? 'Hide edit code' : 'Show edit code'}
                onClick={() => show(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            <button className="pe-save" disabled={busy || code.length !== 4}>
              {busy ? 'Verifying...' : 'Continue'}
            </button>
          </div>
        ) : (
          <>
            <header>
              <h2>Edit slides</h2>
              <p>
                {session ? 'Session ' + session.id.slice(0, 8) : 'Private to this tab'} &middot; Published
                slides stay unchanged
              </p>
            </header>
            <div className="pe-body">
              <nav>
                {slides.map((slide, i) => (
                  <button
                    key={slide.num}
                    type="button"
                    aria-current={index === i}
                    onClick={() => {
                      select(i);
                      ask(false);
                      setError('');
                    }}
                  >
                    <small>{String(slide.num).padStart(2, '0')}</small>
                    {slide.label}
                    {!fields[slide.num] && <LockKeyhole size={12} />}
                  </button>
                ))}
              </nav>
              <section key={index}>
                <h3>{page.label}</h3>
                {!items.length && <p>This slide is read-only.</p>}
                {items.map(({ id, label, value, limit }) => {
                  const attrs = {
                    required: true,
                    maxLength: limit,
                    value: draft[id] ?? value,
                    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                      const next = { ...draft };
                      if (e.target.value === value) delete next[id];
                      else next[id] = e.target.value;
                      setDraft(next);
                      ask(false);
                      setError('');
                    },
                  };
                  return (
                    <label key={id}>
                      {label}
                      {limit > 60 ? <textarea {...attrs} /> : <input {...attrs} />}
                    </label>
                  );
                })}
              </section>
            </div>
            {error && <p role="alert">{error}</p>}
            <footer>
              <button
                className="pe-reset"
                type="button"
                onClick={() => {
                  if (confirm) {
                    reset();
                    close();
                  } else ask(true);
                }}
              >
                <RotateCcw size={14} />
                {confirm ? 'Confirm reset' : 'Reset to Default'}
              </button>
              <select
                aria-label="Save duration"
                value={custom ? 'custom' : minutes}
                onChange={(e) => {
                  const manual = e.target.value === 'custom';
                  customize(manual);
                  time(manual ? 30 : Number(e.target.value));
                }}
              >
                {durations.map((m) => (
                  <option key={m} value={m}>
                    {!m
                      ? 'Until refresh'
                      : m < 60
                        ? m + ' minutes'
                        : m / 60 + (m === 60 ? ' hour' : ' hours')}
                  </option>
                ))}
                <option value="custom">Custom minutes</option>
              </select>
              {custom && (
                <input
                  aria-label="Minutes"
                  type="number"
                  min={1}
                  max={300}
                  required
                  value={minutes || ''}
                  onChange={(e) => time(Number(e.target.value))}
                />
              )}
              <button className="pe-save">
                <Check size={16} />
                Save changes
              </button>
            </footer>
          </>
        )}
      </form>
    </dialog>
  );
}
