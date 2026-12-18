import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, Maximize2, Download, X, ZoomIn, ZoomOut } from 'lucide-react';
import { getPitchSlides } from '@/pitch/lib/gate.functions';
import Problem from '@/pitch/components/slides/Slide2';
import { DeckExport } from '@/pitch/components/DeckExport';
import { MOBILE_ROTATE, useMobilePortrait } from '@/pitch/lib/landscape';

// Include the photos used by the server-rendered pages in Vite's client build.
const photos = Object.values(import.meta.glob<string>([
  '../assets/Field/*.{jpg,png,svg}',
  '../assets/Product/*.{jpg,png}',
  '!../assets/Product/*-green.jpg',
  '../assets/Team/{Dr.Kritika.jpg,Krishna.jpg,Sapna.png}',
], { eager: true, import: 'default', query: '?url' }));

const pad = (n: number) => String(n).padStart(2, '0');

type DeckSlide = NonNullable<Awaited<ReturnType<typeof getPitchSlides>>>[number];

function Slide({ slide }: { slide: DeckSlide }) {
  const style = { position: 'relative', width: 1280, height: 720, overflow: 'hidden', background: '#fff' } as const;
  // The rotating photo grid needs a live React component. Other slides are
  // static markup from the authenticated server renderer.
  if (slide.html === null) return <article style={style}><Problem /></article>;
  return <article key={slide.num} style={style} dangerouslySetInnerHTML={{ __html: slide.html }} />;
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

export function PitchDeck({ slides }: { slides: DeckSlide[] }) {
  const total = slides.length;
  const [i, setI] = useState(0);
  // Preserve position on a browser refresh without changing new visits or shared links.
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type !== 'reload') return;
    const index = window.history.state?.pineSlideIndex;
    if (Number.isInteger(index) && index >= 0 && index < total) setI(index);
  }, [total]);

  useEffect(() => {
    const remember = () => {
      window.history.replaceState({ ...window.history.state, pineSlideIndex: i }, '');
    };
    window.addEventListener('pagehide', remember);
    return () => window.removeEventListener('pagehide', remember);
  }, [i]);

  const [zoom, setZoom] = useState(100);
  const [exportOpen, setExportOpen] = useState(false);
  const exportSource = useRef<HTMLDivElement>(null);

  const [grid, setGrid] = useState(false);
  const [full, setFull] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const rotated = useMobilePortrait();
  const go = useCallback((n: number) => setI(Math.max(0, Math.min(total - 1, n))), [total]);

  useEffect(() => {
    if (exportOpen) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setFull(false); setGrid(false); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [i, go, exportOpen]);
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
      <aside className="pd-sidebar">
        <header><span>Pitch Deck</span></header>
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
        <header className="pd-topbar">
          <div className="pd-topbar-left">
            <span className="pd-index">{pad(i + 1)} / {pad(total)}</span>
            <span className="pd-sep" />
            <span className="pd-title">{slide.label}</span>
          </div>
          <div className="pd-topbar-right">
            <div className="pd-zoom">
              <button className="pd-icon" aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(z => z - 10)}><ZoomOut size={13} /></button>
              <span>{zoom}%</span>
              <button className="pd-icon" aria-label="Zoom in" disabled={zoom >= 100} onClick={() => setZoom(z => z + 10)}><ZoomIn size={13} /></button>
            </div>
            <button className="pd-icon pd-grid-btn" aria-label="All slides" onClick={() => setGrid(true)}><LayoutGrid size={14} /></button>
            <button className="pd-icon" title="Export slides" aria-label="Export slides" aria-haspopup="dialog" onClick={() => setExportOpen(true)}><Download size={14} /></button>
            <button className="pd-primary" onClick={() => setFull(true)}><Maximize2 size={13} /><span>Present</span></button>
          </div>
        </header>

        <div className="pd-strip" ref={strip}>
          {slides.map((s, n) => <button key={s.num} className={n === i ? 'active' : ''} onClick={() => go(n)}><b>{pad(n + 1)}</b>{s.label}</button>)}
        </div>

        <div className="pd-stage" {...swipe}>
          <Scaled zoom={zoom / 100}><Slide slide={slide} /></Scaled>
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
          <div className="pd-fs-body"><Scaled pad={16}><Slide slide={slide} /></Scaled></div>
          <footer>
            <button className="pd-arrow" aria-label="Previous slide" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={16} /></button>
            <span className="pd-count">{i + 1} / {total}</span>
            <button className="pd-arrow" aria-label="Next slide" disabled={i === total - 1} onClick={() => go(i + 1)}><ChevronRight size={16} /></button>
          </footer>
        </div>
      )}

      {exportOpen && <DeckExport slides={slides} source={exportSource} close={() => setExportOpen(false)} />}
      <div ref={exportSource} className="pd-print-all" aria-hidden="true">
        {slides.map((s, n) => <div className="pd-print-page" data-page={s.num} key={s.num}><Slide slide={s} /></div>)}
      </div>
    </div>
  );
}