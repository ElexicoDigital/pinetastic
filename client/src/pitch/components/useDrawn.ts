import { useEffect, useMemo, useState } from 'react';
import { getPitchSlides, renderDeck } from '@/pitch/lib/gate.functions';
import { defaults, type Values } from './editModel';

export type DeckSlide = NonNullable<Awaited<ReturnType<typeof getPitchSlides>>>['slides'][number];
type Drawn = NonNullable<Awaited<ReturnType<typeof renderDeck>>>;
// Words are changed in the browser, so they never need a new drawing.
const keyOf = (values: Values) => JSON.stringify({ ...values, texts: {} });
// The editor and the deck share what has been drawn, so saving shows at once.
const drawings = new Map<string, Drawn>();
const nothing: Drawn = { whole: false, slides: [] };
const drawingOf = (key: string) => key === keyOf(defaults) ? nothing : drawings.get(key);

/** The slides with an editor's own figures, drawn by the server. The last drawing stays until the next one arrives. */
export function useDrawn(originals: DeckSlide[], values: Values, delay = 0) {
  const key = keyOf(values);
  const [last, setLast] = useState(() => drawingOf(key) ?? nothing);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const ready = drawingOf(key);
  const changed = ready ?? last;
  useEffect(() => {
    if (ready) { setLast(ready); setFailed(null); return }
    let active = true;
    const timer = window.setTimeout(() => {
      renderDeck({ data: { values: { ...values, texts: {} } } }).then(next => {
        if (!next) throw new Error('Signed out');
        if (drawings.size > 40) for (const old of [...drawings.keys()].slice(0, 20)) drawings.delete(old);
        drawings.set(key, next);
        if (active) { setLast(next); setFailed(null) }
      }).catch(() => { if (active) setFailed(key) });
    }, delay);
    return () => { active = false; window.clearTimeout(timer) };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key stands for the values
  }, [key, ready, attempt]);
  const slides = useMemo((): DeckSlide[] => {
    if (changed.whole) return changed.slides.map(slide => ({ ...slide, saved: false }));
    if (!changed.slides.length) return originals;
    const html = new Map(changed.slides.map(slide => [slide.num, slide.html]));
    return originals.map(slide => html.has(slide.num) ? { ...slide, html: html.get(slide.num)! } : slide);
  }, [originals, changed]);
  return { slides, pending: !ready, failed: failed === key, retry: () => { setFailed(null); setAttempt(n => n + 1) } };
}
