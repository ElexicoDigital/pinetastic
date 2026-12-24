import pitchMark from '@/assets/Generated/pinetastic-mark.png';
import { DeckEditor, useDeckEdits } from '@/pitch/components/DeckEditor';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LogOut, Settings, ChevronLeft, ChevronRight, LayoutGrid, Maximize2, Download, X, ZoomIn, ZoomOut } from 'lucide-react';
import { getPitchSlides, lockInvestor } from '@/pitch/lib/gate.functions';
import Problem from '@/pitch/components/slides/Slide2';
import { DeckExport } from '@/pitch/components/DeckExport';
import { MOBILE_ROTATE, useMobilePortrait } from '@/pitch/lib/landscape';

// Include the photos used by the server-rendered pages in Vite's client build.
const photos = Object.values(import.meta.glob<string>([
  '../assets/Background/{dry-needles.jpg,pine-surface-fire.jpg,needle-slope.jpg,pine-forest.jpg}',
  '../assets/Field/*.{jpg,png,svg}',
  '../assets/Product/*.{jpg,png}',
  '!../assets/Product/*-green.jpg',
  '../assets/Team/{Dr.Kritika.jpg,Krishna.jpg,Sapna.png}',
], { eager: true, import: 'default', query: '?url' }));

const slideKey = 'pinetastic:deck:slide';
const pad = (n: number) => String(n).padStart(2, '0');

type DeckSlide = NonNullable<Awaited<ReturnType<typeof getPitchSlides>>>[number];

function Slide({ slide, onClick }: { slide: DeckSlide; onClick?: React.MouseEventHandler<HTMLElement> }) {
  const style = { position: 'relative', width: 1280, height: 720, overflow: 'hidden', background: '#fff' } as const;
  // The rotating photo grid needs a live React component. Other slides are
  // static markup from the authenticated server renderer.
  if (slide.html === null) return <article style={style}><Problem /></article>;
  return <article onClick={onClick} key={slide.num} style={style} dangerouslySetInnerHTML={{ __html: slide.html }} />;
}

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

type Currency = 'USD' | 'INR';
const fallbackFx = { rate: 92.31, date: Date.UTC(2026, 11, 18) };

function useFinancialSlides(input: DeckSlide[]) {
  const [currency, setCurrency] = useState<Currency>('USD');
  const [fx, setFx] = useState(fallbackFx);
  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR', { signal: controller.signal, referrerPolicy: 'no-referrer' })
      .then(response => response.json())
      .then(data => {
        const rate = data.rates?.INR;
        const date = Date.parse(data.date);
        if (Number.isFinite(rate) && rate > 0 && date >= fallbackFx.date) setFx({rate, date});
      })
      .catch(() => { /* Keep the dated reference rate visible when offline. */ });
    return () => controller.abort();
  }, []);
  const slides = useMemo(() => input.map(slide => {
    if (!slide.html?.includes('data-rupees') || typeof document === 'undefined') return slide;
    const template = document.createElement('template');
    template.innerHTML = slide.html;
    const root = template.content;
    const usd = currency === 'USD';
    const money = new Intl.NumberFormat(usd ? 'en-US' : 'en-IN', {
      style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: usd ? 0 : 2,
    });
    root.querySelectorAll<HTMLElement>('[data-rupees]').forEach(node => {
      const value = node.dataset['dollars']
        ? Number(node.dataset['dollars']) * (usd ? 1 : fx.rate)
        : Number(node.dataset['rupees']) / (usd ? fx.rate : 1);
      if (node.hasAttribute('data-round')) {
        const unit = usd ? (value >= 1e6 ? 1e6 : 1e3) : (value >= 1e7 ? 1e7 : 1e5);
        const suffix = usd ? (unit === 1e6 ? 'M' : 'K') : (unit === 1e7 ? ' Cr' : ' L');
        node.textContent = (usd ? '$' : '\u20b9') + (value / unit).toLocaleString('en-US', {maximumFractionDigits: 2}) + suffix;
      } else if (usd && node.hasAttribute('data-unit-price')) {
        node.textContent = value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
      } else if (!node.hasAttribute('data-market')) {
        node.textContent = money.format(value);
      } else if (!usd) {
        node.textContent = value < 1e7 ? money.format(value / 1e5) + ' L' : money.format(value >= 1e10 ? Math.round(value / 1e7) : value / 1e7) + ' Cr';
      } else {
        node.textContent = '$' + (value >= 1e9 ? (value/1e9).toFixed(2)+'B' : value >= 1e6 ? (value/1e6).toFixed(2)+'M' : (value/1e3).toFixed(value < 10000 ? 2 : 0)+'K');
      }
    });
    root.querySelectorAll<HTMLButtonElement>('[data-currency]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset['currency'] === currency));
    });
    const label = root.querySelector('[data-fx-label]');
    const day = new Date(fx.date).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    if (label) label.textContent = usd ? '$1 = \u20b9' + fx.rate.toFixed(4) + '  /  ' + day : 'Indian rupees';
    return { ...slide, html: template.innerHTML };
  }), [input, currency, fx]);
  return {slides, setCurrency};
}

export function PitchDeck({ slides: originals }: { slides: DeckSlide[] }) {
  const { slides: edited, session, save, reset } = useDeckEdits(originals);
  const { slides, setCurrency } = useFinancialSlides(edited);
  function selectCurrency(e: React.MouseEvent) {
    const value = (e.target as Element).closest<HTMLElement>('[data-currency]')?.dataset['currency'];
    if (value === 'USD' || value === 'INR') setCurrency(value);
  }
  const [editing,setEditing] = useState(false);
  const leave = useRef<HTMLDialogElement>(null);
  const exit = async () => {
    await lockInvestor();
    reset();
    window.removeEventListener('pagehide', rememberSlide);
    try { sessionStorage.removeItem(slideKey); } catch { /* Storage disabled. */ }
    window.location.replace('/');
  };
  const total = slides.length;
  const [i, setI] = useState(0);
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

  const [grid, setGrid] = useState(false);
  const [full, setFull] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const rotated = useMobilePortrait();
  const go = useCallback((n: number) => setI(Math.max(0, Math.min(total - 1, n))), [total]);

  useEffect(() => {
    if (exportOpen || editing) return;
    const h = (e: KeyboardEvent) => {
      if (leave.current?.open) return;
      if (e.key === 'Escape') { setFull(false); setGrid(false); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [i, go, exportOpen, editing]);
  useEffect(() => { strip.current?.querySelector<HTMLElement>('.active')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [i]);

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { const t = e.touches[0]; touch.current = t ? { x: t.clientX, y: t.clientY } : null; },
    onTouchEnd: (e: React.TouchEvent) => {
      const t = e.changedTouches[0]; const st = touch.current; touch.current = null;
      if (!t || !st) return;
      const dx = t.clientX - st.x, dy = t.clientY - st.y;
      const d = rotated && Math.abs(dy) > Math.abs(dx) ? (MOBILE_ROTATE === 90 ? dy : -dy) : dx;
      if (Math.abs(d) > 45) go(i + (d < 0 ? 1 : -1));
    },
  };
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
    <div className="pd-root">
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
          <div className="pd-notch"><strong>Pinetastic Pitch Deck</strong><span>Elevator Pitch</span><span className="pd-round">Seed Round</span></div>
          <div className="pd-topbar-right">
            <div className="pd-zoom">
              <button className="pd-icon" aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(z => z - 10)}><ZoomOut size={13} /></button>
              <span>{zoom}%</span>
              <button className="pd-icon" aria-label="Zoom in" disabled={zoom >= 100} onClick={() => setZoom(z => z + 10)}><ZoomIn size={13} /></button>
            </div>
            <button className="pd-icon pd-grid-btn" title="Grid view" aria-label="All slides" onClick={() => setGrid(true)}><LayoutGrid size={14} /></button>
            <button className="pd-icon pd-edit" title="Edit slides" aria-label="Edit slides" onClick={()=>setEditing(true)}><Settings size={14} strokeWidth={1.7}/></button>
            <button className="pd-icon" title="Export slides" aria-label="Export slides" aria-haspopup="dialog" onClick={() => setExportOpen(true)}><Download size={14} /></button>
            <button className="pd-primary" onClick={() => setFull(true)}><Maximize2 size={13} /><span>Present</span></button>
            <button className="ir-btn ir-exit" onClick={()=>leave.current?.showModal()} aria-label="Exit"><LogOut size={15}/><span>Exit</span></button>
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
          <Scaled zoom={zoom / 100}><Slide slide={slide} onClick={selectCurrency} /></Scaled>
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
                <Thumb><Slide slide={s} /></Thumb>
                <span><b>{pad(n + 1)}</b>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {full && (
        <div className="pd-fs" {...swipe}>
          <header><span>{pad(i + 1)} / {pad(total)} — {slide.label}</span><button className="pd-close solid" onClick={() => setFull(false)}><X size={14} /> Exit</button></header>
          <div className="pd-fs-body"><Scaled pad={16}><Slide slide={slide} onClick={selectCurrency} /></Scaled></div>
          <footer>
            <button className="pd-arrow" aria-label="Previous slide" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={16} /></button>
            <span className="pd-count">{i + 1} / {total}</span>
            <button className="pd-arrow" aria-label="Next slide" disabled={i === total - 1} onClick={() => go(i + 1)}><ChevronRight size={16} /></button>
          </footer>
        </div>
      )}

      <dialog ref={leave} className="pe pd-confirm" aria-labelledby="exit-title">
        <div className="pe-gate">
          <div className="pe-mark"><LogOut size={22}/></div>
          <h2 id="exit-title">Exit Presentation?</h2>
          <p>Do you want to leave the presentation?{session?' Your local edits will be cleared.':''}</p>
          <div className="pd-choices">
            <button autoFocus onClick={()=>leave.current?.close()}>No, stay</button>
            <button className="pe-save" onClick={exit}>Yes, exit</button>
          </div>
        </div>
      </dialog>
      {editing && <DeckEditor slides={originals} initial={i} session={session} save={save} reset={reset} go={go} close={()=>setEditing(false)}/>}
      {exportOpen && <DeckExport slides={slides} source={exportSource} close={() => setExportOpen(false)} />}
      <div ref={exportSource} className="pd-print-all" aria-hidden="true">
        {slides.map((s, n) => <div className="pd-print-page" data-page={s.num} key={s.num}><Slide slide={s} /></div>)}
      </div>
    </div>
  );
}