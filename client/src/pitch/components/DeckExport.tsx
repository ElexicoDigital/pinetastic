import { useEffect, useRef, useState, type RefObject } from 'react';
import { Download, FileText, Images, X } from 'lucide-react';
import type { ExportFormat, ExportProgress } from '@/pitch/lib/exportSlides';
import './DeckExport.css';

type Props = {
  slides: { num: number; label: string }[];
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
        <strong>{done} / {total} slides ready</strong><b>{percent}%</b>
      </div>
      <div className="de-track" role="progressbar" aria-label="Slides ready"
        aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
        <div style={{ width: percent + '%' }} />
      </div>
      <div className="de-time">{resolution} <span>{elapsed}s elapsed</span></div>
    </div>
  );
}

export function DeckExport({ slides, source, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const job = useRef<AbortController | null>(null);
  const all = slides.map(s => s.num);
  const [selected, setSelected] = useState(all);
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [filename, setFilename] = useState('Pinetastic Pitch Deck');
  const [status, setStatus] = useState<ExportProgress | null>(null);
  const [error, setError] = useState('');
  const [limited, setLimited] = useState(false);
  const [limit, setLimit] = useState('10');
  const resolution = 'High Resolution · ' + (limited ? 'Up to ' : '') + '3840 × 2160';
  const name = filename.trim().replace(/\.(zip|pdf|png)$/i, '').replace(/[. ]+$/, '');
  const invalid = !name || /[<>:"/\\|?*]/.test(name) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => {
      job.current?.abort();
      node.close();
    };
  }, []);

  function cancel() {
    if (job.current) {
      job.current.abort();
      setStatus(prev => prev && { ...prev, message: 'Cancelling...' });
    } else close();
  }

  async function run() {
    if (job.current || !source.current || invalid || !selected.length) return;
    const controller = new AbortController();
    job.current = controller;
    setError('');
    setStatus({ done: 0, message: 'Preparing slides' });
    try {
      const { exportSlides } = await import('@/pitch/lib/exportSlides');
      await exportSlides(source.current, all.filter(n => selected.includes(n)), format, name, controller.signal,
        next => { if (!controller.signal.aborted) setStatus(next); }, limited ? Number(limit) : undefined);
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
    }
  }

  return (
    <dialog className="deck-export" aria-labelledby="export-title" ref={dialog}
      onCancel={e => { e.preventDefault(); cancel(); }}>
      <form onSubmit={e => { e.preventDefault(); void run(); }}>
        <header>
          <h2 id="export-title">Export slides</h2>
          <button type="button" aria-label="Close" onClick={cancel}><X size={19} /></button>
        </header>
        {status && <ProgressView {...status} resolution={resolution} total={selected.length} file={name + (format === 'pdf' ? '.pdf' : '.zip')} />}
        <fieldset hidden={!!status} disabled={!!status}>
          <div className="de-formats">
            {(['pdf', 'png'] as const).map(f => (
              <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)}>
                {f === 'pdf' ? <FileText size={20} /> : <Images size={20} />}
                {f === 'pdf' ? 'PDF' : 'PNG (.zip)'}
              </button>
            ))}
          </div>
          <label className="de-label" htmlFor="de-name">File name</label>
          <div className="de-name">
            <input id="de-name" maxLength={120} value={filename} onChange={e => setFilename(e.target.value.replace(/\.(zip|pdf|png)$/i, ''))} aria-invalid={invalid} />
            <span>{format === 'pdf' ? '.pdf' : '.zip'}</span>
          </div>
          {invalid && <small role="alert">Enter a valid file name without special characters.</small>}
          <div className="de-tools">
            <strong>Slides ({selected.length}/{all.length})</strong>
            <label>
              <input
                type="checkbox"
                checked={selected.length === all.length}
                ref={input => {
                  if (input) input.indeterminate = selected.length > 0 && selected.length < all.length;
                }}
                onChange={e => setSelected(e.target.checked ? all : [])}
              />
              Select All
            </label>
          </div>
          <div className="de-list">
            {slides.map(({ num, label }) => (
              <label key={num}>
                <input type="checkbox" checked={selected.includes(num)} onChange={e =>
                  setSelected(e.target.checked ? [...selected, num] : selected.filter(n => n !== num))} />
                <span>{String(num).padStart(2, '0')}</span>{label}
              </label>
            ))}
          </div>
          <div className="de-limit">
            <label><input type="checkbox" checked={limited} onChange={e => setLimited(e.target.checked)} />Limit file size</label>
            <label><input type="number" aria-label="Maximum file size in MB" min="1" required
              disabled={!limited} value={limit} onChange={e => setLimit(e.target.value)} /> MB</label>
          </div>
        </fieldset>
        {!status && <div role="status">{error || resolution}</div>}
        <footer>
          <button type="button" onClick={cancel}>Cancel</button>
          {!status && <button type="submit" disabled={invalid || !selected.length}>
            <Download size={16} /> Download {format === 'pdf' ? 'PDF' : 'ZIP'}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}
