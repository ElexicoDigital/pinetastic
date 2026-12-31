import pitchMark from '@/assets/Generated/pinetastic-mark.png';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LogOut, ChevronLeft, ChevronRight, LayoutGrid, Maximize2, Download, X, ZoomIn, ZoomOut } from 'lucide-react';
import { hasEditorAccess, lockInvestor } from '@/pitch/lib/gate.functions';
import { Confirm } from '@/pitch/components/Confirm';
import { currencyOf, fallbackRate, inCurrency, useCurrency } from '@/pitch/components/currency';
import { DeckEditor, EditorIcon } from '@/pitch/components/DeckEditor';
import { defaults, publish, useEdits, type Published } from '@/pitch/components/editModel';
import { deckPages } from '@/pitch/components/pages';
import { Slide } from '@/pitch/components/Slide';
import { useDrawn, type DeckSlide } from '@/pitch/components/useDrawn';
import { DeckLoading } from '@/pitch/DeckLoading';
import { DeckExport } from '@/pitch/components/DeckExport';
import { MOBILE_ROTATE, useMobilePortrait } from '@/pitch/lib/landscape';

// Include the photos used by the server-rendered pages in Vite's client build.
const photos = Object.values(import.meta.glob<string>([
  '../assets/Background/{dry-needles.jpg,pine-surface-fire.jpg,needle-slope.jpg,pine-forest.jpg,himachal-cow.jpg,needle-cover.jpg}',
  '../assets/Field/*.{jpg,png,svg}',
  '../assets/Product/*.{jpg,png}',
  '!../assets/Product/*-green.jpg',
  '../assets/Team/{Dr.Kritika.jpg,Krishna.jpg,Sapna.png}',
], { eager: true, import: 'default', query: '?url' }));

const slideKey = 'pinetastic:deck:slide';
const pad = (n: number) => String(n).padStart(2, '0');

type PrintSetup = { details: string[]; buttons: boolean };
const PLAIN: PrintSetup = { details: [], buttons: false };

/** What a slide shows, without the parts that say nothing about its content. */
const contentOf = (html: string) => html.replace(/(<[a-z]+[^>]*data-fx-label[^>]*>)[^<]*/, '$1');

function Scaled({ children, zoom = 1, pad: gap = 28 }: { children: React.ReactNode; zoom?: number; pad?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current; if (!el) return;
    const compute = () => {
      const aw = (el.clientWidth - gap) * zoom, ah = (el.clientHeight - gap) * zoom;
      const w = Math.min(aw, (ah * 16) / 9);
      setSize({ w: Math.max(0, Math.round(w)), h: Math.max(0, Math.round((w * 9) / 16)) });
    };
    compute();
    const ro = new ResizeObserver(compute); ro.observe(el);
    return () => ro.disconnect();
  }, [zoom, gap]);
  return (
    <div className="pd-canvas" ref={box}>
      {size.w > 0 && (
        <div className="pd-frame" style={{ width: size.w, height: size.h }}>
          <div className="pd-inner" style={{ transform: `scale(${size.w / 1280})` }}>{children}</div>
        </div>
      )}
    </div>
  );
}

function Thumb({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => { const el = ref.current; if (!el) return; const u = () => setW(el.clientWidth); u(); const ro = new ResizeObserver(u); ro.observe(el); return () => ro.disconnect(); }, []);
  return <div className="pd-thumb-frame" ref={ref}><div className="pd-inner" style={{ transform: `scale(${w / 1280 || 0.2})` }}>{children}</div></div>;
}

// How long the pointer must rest on a photo before it is enlarged, so passing over one does nothing.
const zoomDelay = 500;
let zoomTimer = 0;
let zoomPhoto: HTMLElement | null = null;
let pointer = { x: 0, y: 0 };

function closePhotoZoom(root: Element) {
  window.clearTimeout(zoomTimer);
  zoomPhoto = null;
  root.querySelector('.photo-zoom')?.setAttribute('hidden', '');
  root.querySelector('.photo-lens.on')?.classList.remove('on');
}

/** Shop-style zoom: a lens follows the pointer and a box over the next column shows that part enlarged. */
function trackPhotoZoom(e: React.MouseEvent) {
  const root = e.currentTarget;
  // Dragging moves a zoomed report.
  const pages = e.buttons === 1 ? (e.target as Element).closest<HTMLElement>('.nf-pages') : null;
  if (pages) {
    const scale = pages.getBoundingClientRect().width / pages.offsetWidth;
    pages.scrollBy(-e.movementX / scale, -e.movementY / scale);
    return;
  }
  const box = root.querySelector<HTMLElement>('.photo-zoom');
  if (!box) return;
  const photo = e.type === 'mousemove' ? (e.target as Element).closest<HTMLElement>('.product-photo') : null;
  pointer = { x: e.clientX, y: e.clientY };
  if (photo !== zoomPhoto) {
    closePhotoZoom(root);
    zoomPhoto = photo;
    if (photo) zoomTimer = window.setTimeout(() => openPhotoZoom(root, box, photo), zoomDelay);
  } else if (photo && !box.hidden) aimPhotoZoom(box, photo);
}

function openPhotoZoom(root: Element, box: HTMLElement, photo: HTMLElement) {
  // The box covers the neighbouring column exactly, so the product's own card stays readable.
  const cards = [...root.querySelectorAll('.seed-products > figure')];
  const column = cards.indexOf(photo.closest('figure')!) % 3;
  const beside = column === 2 ? 1 : column + 1;
  const first = cards[beside]!.getBoundingClientRect();
  const last = cards[beside + 3]!.getBoundingClientRect();
  box.hidden = false;
  const page = box.offsetParent!.getBoundingClientRect();
  // The slide is drawn scaled, so screen distances are converted back to slide pixels.
  const scale = photo.getBoundingClientRect().width / photo.offsetWidth;
  box.style.left = `${(first.left - page.left) / scale}px`;
  box.style.top = `${(first.top - page.top) / scale}px`;
  box.style.width = `${first.width / scale}px`;
  box.style.height = `${(last.bottom - first.top) / scale}px`;
  const lens = photo.querySelector<HTMLElement>('.photo-lens')!;
  lens.classList.add('on');
  lens.style.height = `${(lens.offsetWidth * box.offsetHeight) / box.offsetWidth}px`;
  box.firstElementChild!.replaceChildren(photo.querySelector('span')!.cloneNode(true));
  aimPhotoZoom(box, photo);
}

function aimPhotoZoom(box: HTMLElement, photo: HTMLElement) {
  const lens = photo.querySelector<HTMLElement>('.photo-lens')!;
  const frame = photo.getBoundingClientRect();
  const scale = frame.width / photo.offsetWidth;
  const place = (at: number, start: number, length: number, size: number) =>
    Math.max(0, Math.min(length - size, (at - start) / scale - size / 2));
  const x = place(pointer.x, frame.left, photo.offsetWidth, lens.offsetWidth);
  const y = place(pointer.y, frame.top, photo.offsetHeight, lens.offsetHeight);
  lens.style.transform = `translate(${x}px, ${y}px)`;
  (box.firstElementChild as HTMLElement).style.transform =
    `scale(${box.offsetWidth / lens.offsetWidth}) translate(${-x}px, ${-y}px)`;
}

/** Zoom the scanned reports by a step in percent (0 resets), keeping the same spot in view. */
function zoomReport(button: HTMLElement) {
  const sheet = button.closest('.nf-report')!;
  const pages = sheet.querySelector<HTMLElement>('.nf-pages')!;
  const step = Number(button.dataset['reportZoom']);
  const zoom = step ? Math.max(50, Math.min(250, Number(pages.dataset['zoom'] ?? 100) + step)) : 100;
  const x = (pages.scrollLeft + pages.clientWidth / 2) / pages.scrollWidth;
  const y = (pages.scrollTop + pages.clientHeight / 2) / pages.scrollHeight;
  pages.dataset['zoom'] = String(zoom);
  pages.style.setProperty('--zoom', String(zoom / 100));
  pages.scrollTo(x * pages.scrollWidth - pages.clientWidth / 2, y * pages.scrollHeight - pages.clientHeight / 2);
  sheet.querySelector('[data-report-zoom="0"]')!.textContent = zoom + '%';
}

/** Show the next (1) or previous (-1) product's unit economics, wrapping at either end. */
function stepSheet(current: HTMLDetailsElement, by: number) {
  // Scanned reports scroll in one sheet instead.
  const pages = current.querySelector('.nf-pages');
  if (pages) {
    pages.scrollBy({ top: by * pages.clientHeight * 0.8, behavior: 'smooth' });
    return current;
  }
  const group = current.dataset['ueGroup'];
  const sheets = [...current.closest('article')!.querySelectorAll<HTMLDetailsElement>(`[data-ue-group="${group}"]`)];
  const next = sheets[(sheets.indexOf(current) + by + sheets.length) % sheets.length]!;
  current.open = false;
  next.open = true;
  return next;
}

export function PitchDeck({ slides: originals, published }: { slides: DeckSlide[]; published: Published }) {
  publish(published);
  const { session, restored, save, reset } = useEdits();
  const values = session?.values ?? defaults;
  const { texts } = values;
  const { slides: drawn, pending, failed, retry } = useDrawn(originals, values);
  const { currency, setCurrency, convert } = useCurrency();
  const slides = useMemo(() => convert(drawn), [convert, drawn]);
  const pages = useMemo(() => deckPages(slides), [slides]);
  const preset = values.preset !== 'none';
  function selectCurrency(e: React.MouseEvent) {
    const target = e.target as Element;
    const article = e.currentTarget;
    // A product photo opens the same sheet as its Unit Economics link.
    const sheet = target.closest('.product-photo')?.closest('figure')?.querySelector('details');
    if (sheet) {
      closePhotoZoom(article);
      sheet.open = true;
      return;
    }
    const step = target.closest<HTMLElement>('[data-ue-step]');
    const current = step?.closest('details');
    if (step && current) {
      const by = step.dataset['ueStep']!;
      stepSheet(current, Number(by)).querySelector<HTMLElement>(`[data-ue-step="${by}"]`)?.focus({ preventScroll: true });
      return;
    }
    // The partners page and the signed agreements take each other's place.
    const agreement = target.closest<HTMLElement>('[data-agreement]');
    const scans = article.querySelector<HTMLDetailsElement>('.mou-scans');
    const partners = article.querySelector<HTMLDetailsElement>('.pt');
    if (scans && partners && (agreement || (scans.open && target.closest('.mou-scans > summary')))) {
      e.preventDefault();
      partners.open = !agreement;
      scans.open = !!agreement;
      const page = agreement && scans.querySelector('.nf-pages')?.children[Number(agreement.dataset['agreement'])];
      if (page) page.parentElement!.scrollTop = (page as HTMLElement).offsetTop;
      return;
    }
    const zoomButton = target.closest<HTMLElement>('[data-report-zoom]');
    if (zoomButton) {
      zoomReport(zoomButton);
      return;
    }
    const report = target.closest<HTMLElement>('[data-report-page]');
    const pages = report?.closest('.nf-report')?.querySelector('.nf-pages');
    if (report && pages) {
      const page = pages.children[Number(report.dataset['reportPage'])] as HTMLElement;
      pages.scrollTo({ top: page.offsetTop, behavior: 'smooth' });
      return;
    }
    const value = target.closest<HTMLElement>('[data-currency]')?.dataset['currency'];
    if (value !== 'USD' && value !== 'INR') return;
    // A currency change replaces the slide's HTML, so reopen the sheet being read.
    const open = [...article.querySelectorAll('details')].findIndex(sheet => sheet.open);
    setCurrency(value);
    if (open >= 0) requestAnimationFrame(() => { article.querySelectorAll('details')[open]!.open = true; });
  }
  const [editing, setEditing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [editorAccess, setEditorAccess] = useState(false);
  // The edit code is asked for once in 24 hours, not after every refresh.
  useEffect(() => { hasEditorAccess().then(setEditorAccess).catch(() => { /* The code is asked for. */ }); }, []);
  const exit = async () => {
    await lockInvestor();
    reset();
    window.removeEventListener('pagehide', rememberSlide);
    try { sessionStorage.removeItem(slideKey); } catch { /* Storage disabled. */ }
    window.location.replace('/');
  };
  const total = slides.length;
  const [chosen, setI] = useState(0);
  // A preset may have fewer slides.
  const i = Math.min(chosen, total - 1);
  // Preserve position on a browser refresh without changing new visits or shared links.
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    try {
      const stored = sessionStorage.getItem(slideKey);
      sessionStorage.removeItem(slideKey);
      if (navigation?.type !== 'reload' || stored === null) return;
      const index = Number(stored);
      if (Number.isInteger(index) && index >= 0 && index < total) setI(index);
    } catch { /* Storage disabled. */ }
  }, [total]);

  const rememberSlide = useCallback(() => {
    try { sessionStorage.setItem(slideKey, String(i)); } catch { /* Storage disabled. */ }
  }, [i]);
  useEffect(() => {
    window.addEventListener('pagehide', rememberSlide);
    return () => window.removeEventListener('pagehide', rememberSlide);
  }, [rememberSlide]);

  const [zoom, setZoom] = useState(90);
  const [exportOpen, setExportOpen] = useState(false);
  const exportSource = useRef<HTMLDivElement>(null);
  // The hidden copy of every slide, for files and printing, is drawn once the first slide is on screen.
  const [copies, setCopies] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setCopies(true), 2000); return () => window.clearTimeout(timer); }, []);
  // Detail pages are drawn for export only when they are asked for.
  const [setup, setSetup] = useState(PLAIN);
  const prepare = useCallback((next: PrintSetup | null) => setSetup(next ?? PLAIN), []);
  // scripts/render-pitch.mjs asks for the same pages when it saves the PDFs.
  useEffect(() => {
    const listen = (e: Event) => prepare((e as CustomEvent<PrintSetup>).detail);
    window.addEventListener('pitch:prepare', listen);
    return () => window.removeEventListener('pitch:prepare', listen);
  }, [prepare]);
  // Pages that no longer look like the saved PDFs are exported as they are on the screen.
  const changed = useMemo(() => !exportOpen ? [] : preset ? pages.map(p => p.key) : originals.flatMap((slide, n) => {
    const same = slide.saved && !texts[slide.num] && !texts['all'] && (slide.html === null
      || (currencyOf(slides[n]!.html!, currency) === 'USD' && contentOf(inCurrency(slide.html, 'USD', fallbackRate)) === contentOf(slides[n]!.html!))
      || (!slide.html.includes('data-rupees') && slide.html === slides[n]!.html));
    return same ? [] : pages.filter(p => p.num === slide.num).map(p => p.key);
  }), [exportOpen, preset, originals, slides, texts, currency, pages]);

  const [grid, setGrid] = useState(false);
  const [full, setFull] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const rotated = useMobilePortrait();
  const go = useCallback((n: number) => setI(Math.max(0, Math.min(total - 1, n))), [total]);

  // While a unit-economics sheet is open it takes the arrow keys, Escape and swipes.
  const openSheet = useCallback(() => document.querySelector<HTMLDetailsElement>(
    (full ? '.pd-fs-body ' : '') + '[data-ue-group][open]'), [full]);

  useEffect(() => {
    if (exportOpen || editing) return;
    const h = (e: KeyboardEvent) => {
      if (document.querySelector('dialog.eg[open]')) return;
      const sheet = grid ? null : openSheet();
      if (sheet) {
        const by = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 0;
        // Focus is dropped so the browser draws no outline around a button.
        if (by || e.key === 'Escape') (document.activeElement as HTMLElement | null)?.blur();
        if (by) { e.preventDefault(); stepSheet(sheet, by); }
        if (e.key === 'Escape') sheet.open = false;
        return;
      }
      if (e.key === 'Escape') { setFull(false); setGrid(false); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [i, go, exportOpen, editing, grid, openSheet]);
  useEffect(() => { strip.current?.querySelector<HTMLElement>('.active')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [i]);

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { const t = (e.target as Element).closest('.nf-pages') ? undefined : e.touches[0]; touch.current = t ? { x: t.clientX, y: t.clientY } : null; },
    onTouchEnd: (e: React.TouchEvent) => {
      const t = e.changedTouches[0]; const st = touch.current; touch.current = null;
      if (!t || !st) return;
      const dx = t.clientX - st.x, dy = t.clientY - st.y;
      const d = rotated && Math.abs(dy) > Math.abs(dx) ? (MOBILE_ROTATE === 90 ? dy : -dy) : dx;
      if (Math.abs(d) <= 45) return;
      const sheet = openSheet();
      if (sheet) stepSheet(sheet, d < 0 ? 1 : -1);
      else go(i + (d < 0 ? 1 : -1));
    },
  };
  // The loading page stays until saved edits are back and the first slide has its photos and fonts.
  const [opened, setOpened] = useState<'loading' | 'ready' | 'shown'>('loading');
  const complete = restored && !pending;
  useEffect(() => {
    if (!complete) return;
    let active = true;
    const images = [...document.querySelectorAll<HTMLImageElement>('.pd-stage img')];
    void Promise.race([
      Promise.all([document.fonts.ready, ...images.map(image => image.decode().catch(() => {}))]),
      new Promise(resolve => window.setTimeout(resolve, 8000)),
    ]).then(() => { if (active) setOpened(state => state === 'loading' ? 'ready' : state); });
    return () => { active = false; };
  }, [complete]);
  const shown = useCallback(() => setOpened('shown'), []);

  const upcoming = slides[i + 1]?.html;
  useEffect(() => {
    if (!upcoming) return;
    for (const src of photos) {
      if (upcoming.includes(src)) {
        const photo = new Image();
        photo.src = src;
        void photo.decode().catch(() => {});
      }
    }
  }, [upcoming]);
  const slide = slides[i];
  if (!slide) return null;
  const progress = ((i + 1) / total) * 100;

  return (
    <div className={opened === 'shown' ? 'pd-root' : 'pd-root pd-waiting'}>
        <header className="pd-topbar">
          <a href="/" className="ir-brand">
            <img src={pitchMark} alt="" width={32} height={32}/>
            <span><strong>PINETASTIC</strong><small>INVESTOR SPACE</small></span>
          </a>
          <div className="pd-topbar-left">
            <span className="pd-index">{pad(i + 1)} / {pad(total)}</span>
            <span className="pd-sep" />
            <span className="pd-title">{slide.label}</span>
          </div>
          <div className="pd-notch"><strong>Pinetastic Pitch Deck</strong><span>Elevator Pitch</span><span className="pd-round">{preset ? 'RAFTAAR Seed' : `${values.stage} Round`}</span></div>
          <div className="pd-topbar-right">
            <div className="pd-zoom">
              <button className="pd-icon" aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(z => z - 10)}><ZoomOut size={13} /></button>
              <span>{zoom}%</span>
              <button className="pd-icon" aria-label="Zoom in" disabled={zoom >= 100} onClick={() => setZoom(z => z + 10)}><ZoomIn size={13} /></button>
            </div>
            <button className="pd-icon pd-grid-btn" title="Grid view" aria-label="All slides" onClick={() => setGrid(true)}><LayoutGrid size={14} /></button>
            <button className="pd-icon pd-edit" title={session?'Edit Local Session':'Edit Slides'} aria-label="Edit slides" onClick={()=>setEditing(true)}><EditorIcon size={14}/></button>
            <button className="pd-icon" title="Export slides" aria-label="Export slides" aria-haspopup="dialog" onClick={() => setExportOpen(true)}><Download size={14} /></button>
            <button className="pd-primary" onClick={() => setFull(true)}><Maximize2 size={13} /><span>Present</span></button>
            <button className="ir-btn ir-exit" onClick={()=>setLeaving(true)} aria-label="Exit"><LogOut size={15}/><span>Exit</span></button>
          </div>
        </header>

      <aside className="pd-sidebar">
        <header><span>Elevator Pitch Deck</span></header>
        <nav>
          {slides.map((s, n) => (
            <button key={s.num} className={`pd-nav-item${n === i ? ' active' : ''}${n < i ? ' done' : ''}`} onClick={() => go(n)}>
              <span className="pd-nav-num">{pad(n + 1)}</span>
              <span className="pd-nav-text">{s.label}{n === i && <small>Current</small>}</span>
            </button>
          ))}
        </nav>
        <footer>
          <div><span>Progress</span><b>{Math.round(progress)}%</b></div>
          <i><em style={{ width: `${progress}%` }} /></i>
        </footer>
      </aside>

      <section className="pd-main">
        <div className="pd-strip" ref={strip}>
          {slides.map((s, n) => <button key={s.num} className={n === i ? 'active' : ''} onClick={() => go(n)}><b>{pad(n + 1)}</b>{s.label}</button>)}
        </div>

        <div className="pd-stage" {...swipe}>
          <Scaled zoom={zoom / 100}><Slide slide={slide} texts={texts} onClick={selectCurrency} onPoint={trackPhotoZoom} /></Scaled>
        </div>

        <footer className="pd-bottombar">
          <button className="pd-arrow" aria-label="Previous slide" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={16} /></button>
          <div className="pd-dots">{slides.map((s, n) => <button key={s.num} aria-label={`Go to ${s.label}`} className={n === i ? 'active' : ''} onClick={() => go(n)} />)}</div>
          <span className="pd-count">{i + 1} / {total}</span>
          <button className="pd-arrow" aria-label="Next slide" disabled={i === total - 1} onClick={() => go(i + 1)}><ChevronRight size={16} /></button>
        </footer>
      </section>

      {grid && (
        <div className="pd-grid">
          <header><span>All Slides</span><button className="pd-close" onClick={() => setGrid(false)}><X size={14} /> Close</button></header>
          <div className="pd-grid-body">
            {slides.map((s, n) => (
              <button key={s.num} className={`pd-thumb${n === i ? ' active' : ''}`} onClick={() => { go(n); setGrid(false); }}>
                <Thumb><Slide slide={s} texts={texts} /></Thumb>
                <span><b>{pad(n + 1)}</b>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {full && (
        <div className="pd-fs" {...swipe}>
          <header><span>{pad(i + 1)} / {pad(total)} — {slide.label}</span><button className="pd-close solid" onClick={() => setFull(false)}><X size={14} /> Exit</button></header>
          <div className="pd-fs-body"><Scaled pad={16}><Slide slide={slide} texts={texts} onClick={selectCurrency} onPoint={trackPhotoZoom} /></Scaled></div>
          <footer>
            <button className="pd-arrow" aria-label="Previous slide" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={16} /></button>
            <span className="pd-count">{i + 1} / {total}</span>
            <button className="pd-arrow" aria-label="Next slide" disabled={i === total - 1} onClick={() => go(i + 1)}><ChevronRight size={16} /></button>
          </footer>
        </div>
      )}

      {leaving && <Confirm title="Exit" bold="Presentation?" text={'You will need to sign in again to come back.' + (session ? ' Your local edits will be cleared.' : '')}
        no="Stay" yes="Exit" onNo={() => setLeaving(false)} onYes={() => { setLeaving(false); void exit(); }} />}
      {editing && <DeckEditor allowed={editorAccess} authorize={() => setEditorAccess(true)} key={'editor-' + (session?.id ?? 'default')} slides={originals} convert={convert} initial={slide.num} session={session} save={save} reset={reset} go={go} close={() => setEditing(false)} />}
      {exportOpen && <DeckExport title={preset ? 'Pinetastic RAFTAAR Seed Deck' : 'Pinetastic Pitch Deck'} pages={pages} edited={changed} prepare={prepare} source={exportSource} close={() => setExportOpen(false)} />}
      <div key={'print-' + (session?.id ?? 'default')} ref={exportSource} className="pd-print-all" aria-hidden="true">
        {(copies || exportOpen) && slides.map(s => <div className={`pd-print-page${setup.buttons ? ' pd-buttons' : ''}`} data-page={s.num} key={s.num}><Slide slide={s} texts={texts} /></div>)}
        {pages.filter(p => setup.details.includes(p.key)).map(p => <div className="pd-print-page pd-detail" data-page={p.key} key={p.key}><Slide slide={slides.find(s => s.num === p.num)!} texts={texts} view={p.view} /></div>)}
      </div>
      {opened !== 'shown' && <DeckLoading ready={opened === 'ready'} failed={failed && opened === 'loading'} retry={retry} done={shown} />}
    </div>
  );
}
