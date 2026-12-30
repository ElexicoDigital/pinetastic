import { BrandPanel } from './Confirm';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowDown, ArrowUp, Download, FileText, GripVertical, Images, X } from 'lucide-react';
import type { ExportFormat, ExportProgress } from '@/pitch/lib/exportSlides';
import type { DeckPage } from './pages';
import './DeckExport.css';

type Props = {
  title: string;
  pages: DeckPage[];
  edited: string[];
  prepare: (setup: { details: string[]; buttons: boolean } | null) => void;
  source: RefObject<HTMLDivElement | null>;
  close: () => void;
};

function ProgressView({ done, total, message, file, resolution }: ExportProgress & { total: number; file: string; resolution: string }) {
  const [elapsed, setElapsed] = useState(0);
  const percent = Math.round(100 * done / total);
  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="de-progress">
      <div className="de-sheets" aria-hidden="true"><i /><i /><i /></div>
      <h3>{message}</h3>
      <p title={file}>{file}</p>
      <div className="de-count" role="status">
        <strong>{done} / {total} pages ready</strong><b>{percent}%</b>
      </div>
      <div className="de-track" role="progressbar" aria-label="Slides ready"
        aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
        <div style={{ width: percent + '%' }} />
      </div>
      <div className="de-time">{resolution} <span>{elapsed}s elapsed</span></div>
    </div>
  );
}

export function DeckExport({ title, pages, edited, prepare, source, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const job = useRef<AbortController | null>(null);
  const all = pages.map(p => p.key);
  const detail = (key: string) => key.includes('.');
  const [order, setOrder] = useState(all);
  // Until asked for, the pages behind the buttons are not listed.
  const [whole, setWhole] = useState(false);
  const listed = (list: string[]) => whole ? list : list.filter(k => !detail(k));
  const rows = listed(order);
  const [selected, setSelected] = useState(all.filter(k => !detail(k)));
  const [hideButtons, setHideButtons] = useState(true);
  // The controls that move a page stay hidden until they are asked for.
  const [links, setLinks] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [dragged, drag] = useState<string | null>(null);
  // Pages take their numbers from the order of the ticked rows.
  const chosen = order.filter(k => selected.includes(k));
  const details = all.filter(detail);
  const move = (key: string, to: number) => setOrder(list => {
    const rest = listed(list).filter(k => k !== key);
    rest.splice(Math.max(0, Math.min(rest.length, to)), 0, key);
    // Pages that are not listed stay behind their own slide.
    return whole ? rest : rest.flatMap(k => all.filter(a => a.split('.')[0] === k));
  });
  /** Makes a page number `n` of the exported file. */
  const place = (key: string, n: number) => {
    if (!Number.isInteger(n) || n < 1) return;
    const others = chosen.filter(k => k !== key), next = others[n - 1];
    const rest = rows.filter(k => k !== key);
    move(key, next ? rest.indexOf(next) : rest.indexOf(others.at(-1) ?? '') + 1);
  };
  const tick = (keys: string[], on: boolean) => setSelected(on ? [...new Set([...selected, ...keys])] : selected.filter(k => !keys.includes(k)));
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [filename, setFilename] = useState(title);
  const [status, setStatus] = useState<ExportProgress | null>(null);
  const [error, setError] = useState('');
  const [limited, setLimited] = useState(false);
  const [limit, setLimit] = useState('10');
  const resolution = format === 'pdf' && !chosen.some(k => edited.includes(k)) && (!limited || Number(limit) >= 10) ? 'Vector PDF · Sharp at any zoom' : 'Ultra HD · ' + (limited ? 'Up to ' : '') + '3840 × 2160';
  // A single picture needs no ZIP.
  const extension = format === 'pdf' ? 'pdf' : chosen.length > 1 ? 'zip' : 'png';
  const name = filename.trim().replace(/\.(zip|pdf|png)$/i, '').replace(/[. ]+$/, '');
  const invalid = !name || /[<>:"/\\|?*]/.test(name) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => {
      job.current?.abort();
      node.close();
      prepare(null);
    };
  }, [prepare]);

  function cancel() {
    if (job.current) {
      job.current.abort();
      setStatus(prev => prev && { ...prev, message: 'Cancelling...' });
    } else close();
  }

  async function run() {
    if (job.current || !source.current || invalid || !chosen.length) return;
    const controller = new AbortController();
    job.current = controller;
    setError('');
    setStatus({ done: 0, message: 'Preparing slides' });
    try {
      const { exportSlides } = await import('@/pitch/lib/exportSlides');
      // Draw the asked pages, then wait until they are on the page.
      const asked = chosen.filter(detail);
      prepare({ details: asked, buttons: !hideButtons });
      while (asked.some(k => !source.current?.querySelector(`[data-page="${k}"]`))) {
        controller.signal.throwIfAborted();
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
      await exportSlides({ source: source.current, keys: chosen, all, edited, buttons: !hideButtons, links, format, name, limitMB: limited ? Number(limit) : undefined },
        controller.signal, next => { if (!controller.signal.aborted) setStatus(next); });
      close();
    } catch (err) {
      if (!controller.signal.aborted) {
        console.error('Slide export failed', err);
        setError(err instanceof RangeError && err.message === 'Size limit too small'
          ? 'Increase the file size limit or select fewer slides.'
          : 'Export failed. Check that slide images have loaded and try again.');
      }
    } finally {
      job.current = null;
      setStatus(null);
      prepare(null);
    }
  }

  return (
    <dialog className="deck-export" aria-labelledby="export-title" ref={dialog}
      onCancel={e => { e.preventDefault(); cancel(); }}>
      <BrandPanel note="Export" />
      <form onSubmit={e => { e.preventDefault(); void run(); }}>
        <header>
          <h2 id="export-title">Export <b>Slides</b></h2>
          <button type="button" aria-label="Close" onClick={cancel}><X size={19} /></button>
        </header>
        {status && <ProgressView {...status} resolution={resolution} total={chosen.length} file={name + '.' + extension} />}
        <fieldset hidden={!!status} disabled={!!status}>
          <div className="de-formats">
            {(['pdf', 'png'] as const).map(f => (
              <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)}>
                {f === 'pdf' ? <FileText size={19} /> : <Images size={19} />}{f.toUpperCase()}
              </button>
            ))}
          </div>
          <label className="de-label" htmlFor="de-name">File Name</label>
          <div className="de-name">
            <input id="de-name" maxLength={120} value={filename} onChange={e => setFilename(e.target.value.replace(/\.(zip|pdf|png)$/i, ''))} aria-invalid={invalid} />
            <span>{'.' + extension}</span>
          </div>
          {invalid && <small role="alert">Enter a valid file name without special characters.</small>}
          <div className="de-options">
            <label title="View Tests, Unit Economics, Detailed Model and others">Hide External Buttons<input type="checkbox" role="switch" checked={hideButtons} onChange={e => setHideButtons(e.target.checked)} /></label>
            <label title={`Adds the ${details.length} slides behind the buttons`}>Include Sub Slides<input type="checkbox" role="switch" checked={whole} onChange={e => { setWhole(e.target.checked); tick(details, e.target.checked); }} /></label>
            <label title={format === 'pdf' ? 'Sources open their web page when clicked in the PDF' : 'Pictures cannot hold links. Choose PDF.'}>Active Source Links<input type="checkbox" role="switch" disabled={format !== 'pdf'} checked={links && format === 'pdf'} onChange={e => setLinks(e.target.checked)} /></label>
            <label title="Move slides up or down, or type a page number">Change Serial<input type="checkbox" role="switch" checked={ordering} onChange={e => setOrdering(e.target.checked)} /></label>
          </div>
          <div className="de-pages">
          <div className="de-tools">
            <label><input type="checkbox" checked={rows.every(k => selected.includes(k))} onChange={e => setSelected(e.target.checked ? rows : [])} />Select All</label>
            {order.some((k, i) => k !== all[i]) && <button type="button" onClick={() => setOrder(all)}>Reset Order</button>}
            <strong>{chosen.length} {chosen.length === 1 ? 'Page' : 'Pages'}</strong>
          </div>
          <ol className="de-list">
            {rows.map((key, i) => {
              const { label } = pages.find(p => p.key === key)!, n = chosen.indexOf(key) + 1;
              return (
                <li key={key} draggable={ordering} data-detail={detail(key)} data-off={!n} data-dragged={dragged === key}
                  onDragStart={e => { drag(key); e.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => drag(null)}
                  onDragOver={e => { e.preventDefault(); if (dragged && dragged !== key) move(dragged, i); }} onDrop={e => e.preventDefault()}>
                  {ordering && <GripVertical size={16} aria-hidden="true" />}
                  <input type="checkbox" aria-label={`Export ${key} ${label}`} checked={n > 0} onChange={e => tick([key], e.target.checked)} />
                  <span>{key}</span><b>{label}</b>
                  {ordering && n > 0 && <label>Page <input key={n} type="number" aria-label={`Page number of ${label}`} min={1} max={chosen.length} defaultValue={n}
                    onBlur={e => { if (e.target.valueAsNumber !== n) { place(key, e.target.valueAsNumber); e.target.value = String(n); } }}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} /></label>}
                  {ordering && <>
                    <button type="button" className="de-move" aria-label={`Move ${label} up`} disabled={i === 0} onClick={() => move(key, i - 1)}><ArrowUp size={15} strokeWidth={2.2} /></button>
                    <button type="button" className="de-move" aria-label={`Move ${label} down`} disabled={i === rows.length - 1} onClick={() => move(key, i + 1)}><ArrowDown size={15} strokeWidth={2.2} /></button>
                  </>}
                </li>
              );
            })}
          </ol>
          </div>
        </fieldset>
        {!status && <div role="status">{error}</div>}
        <footer>
          {!status && <div className="de-limit">
            <label><input type="checkbox" role="switch" checked={limited} onChange={e => setLimited(e.target.checked)} />Limit File Size</label>
            <label data-off={!limited}><input type="number" aria-label="Maximum file size in MB" min="1" required disabled={!limited} value={limit} onChange={e => setLimit(e.target.value)} />MB</label>
          </div>}
          <button type="button" onClick={cancel}>Cancel</button>
          {!status && <button type="submit" title={resolution} disabled={invalid || !chosen.length}>
            <Download size={16} /> Download {extension.toUpperCase()}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}
