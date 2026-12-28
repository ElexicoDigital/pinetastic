import { useEffect, useRef } from 'react'
import mark from '@/assets/Generated/pinetastic-mark-small.webp'

type Props = { failed?: boolean; ready?: boolean; retry?: () => void; done?: () => void }

// A deck that opens within this time never shows the loading page.
const PATIENCE = 450
const FILL = 420, FADE = 320

// Signing in and opening the deck each draw this page. The second one carries on from the first.
let began: number | null = null

/** Covers the page until the slides are ready. It moves by CSS alone, so it already runs while the code is still on its way. */
export function DeckLoading({ failed, ready, retry, done }: Props) {
  const page = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (failed) { began = null; return }
    const running = page.current!.getAnimations({ subtree: true })
    if (began !== null) for (const animation of running) animation.startTime = began
    else began = Number(running[0]?.startTime ?? document.timeline.currentTime)
  }, [failed])

  useEffect(() => {
    if (!ready) return
    const el = page.current!, end = () => { began = null; done?.() }
    if (Number(document.timeline.currentTime) - (began ?? 0) < PATIENCE) { end(); return }
    // Fill up what is left, then let the slide through.
    const from = Number(getComputedStyle(el).getPropertyValue('--p')) || 0, start = performance.now()
    let frame = 0
    const draw = () => {
      const t = Math.min(1, (performance.now() - start) / FILL), p = from + (100 - from) * (1 - (1 - t) ** 3)
      el.style.setProperty('--p', String(p))
      el.style.setProperty('--n', String(Math.round(p)))
      if (t < 1) frame = requestAnimationFrame(draw)
    }
    el.classList.add('dl-full')
    draw()
    const timer = window.setTimeout(end, FILL + FADE + 60)
    return () => { cancelAnimationFrame(frame); clearTimeout(timer) }
  }, [ready, done])

  return (
    <div className={failed ? 'dl dl-failed' : 'dl'} ref={page} role="status" aria-label={failed ? 'The deck could not be opened' : 'Opening the deck'}>
      <style>{css}</style>
      <div className="dl-mark" aria-hidden="true" style={{ '--mark': `url("${mark}")` } as React.CSSProperties}><img src={mark} alt="" /><img src={mark} alt="" /><i /></div>
      <div className="dl-box">
      <b>PINETASTIC</b>
      {failed
        ? <><p>The connection was interrupted.</p><button type="button" onClick={retry}>Try Again</button></>
        : <div className="dl-load" aria-hidden="true"><span><i /></span><p><span>Loading Slides</span><em /></p></div>}
      </div>
    </div>
  )
}

// The gold emblem fills from the bottom, in step with the bar and the number.
const css = `
@property --p { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --n { syntax: '<integer>'; inherits: true; initial-value: 0; }
.dl { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(60% 70% at 50% 44%, #fffdf8, #fbf5ea); color: #3a2416; font: 450 14px/20px Inter, system-ui, sans-serif; animation: dl-fill 16s linear ${PATIENCE}ms both; }
.dl > :not(style) { animation: dl-in .4s ease-out ${PATIENCE}ms backwards; }
.dl-full { pointer-events: none; animation: dl-out ${FADE}ms ease-in-out ${FILL}ms both; }
.dl-failed, .dl-failed > :not(style) { animation: none; }
.dl .dl-mark { position: relative; width: 132px; height: 132px; }
.dl .dl-mark img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: contain; border-radius: 0; }
.dl .dl-mark img:first-child { filter: grayscale(1); opacity: .16; }
.dl .dl-mark img:nth-child(2) { clip-path: inset(calc((100 - var(--p)) * 1%) 0 0 0); }
.dl-mark > i { position: absolute; inset: 0; overflow: hidden; clip-path: inset(calc((100 - var(--p)) * 1%) 0 0 0); -webkit-mask: var(--mark) center / contain no-repeat; mask: var(--mark) center / contain no-repeat; }
.dl-mark > i::after { content: ''; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 38%, rgb(255 250 228 / .75) 50%, transparent 62%); transform: translateX(-100%); animation: dl-sheen 2.2s cubic-bezier(.45,0,.3,1) ${PATIENCE}ms infinite; }
/* The bar is exactly as wide as the name above it. The last letter's spacing is taken off. */
.dl-box { display: flex; flex-direction: column; align-items: center; width: max-content; }
.dl b { margin: 22px -.3em 0 0; font: 600 30px/38px 'Source Serif 4', Georgia, serif; letter-spacing: .3em; white-space: nowrap; }
.dl-load { width: 100%; margin-top: 26px; }
.dl-load > span { display: block; height: 10px; overflow: hidden; background: #ebdfcb; }
.dl-load > span i { position: relative; display: block; height: 100%; overflow: hidden; background: linear-gradient(90deg, #8a5a30, #c79a56); transform: scaleX(calc(var(--p) / 100)); transform-origin: 0 50%; }
.dl-load > span i::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgb(255 255 255 / .38), transparent); animation: dl-sweep 1.4s linear infinite; }
.dl p { margin: 12px 0 0; color: #806b59; white-space: nowrap; }
.dl-load p { display: flex; justify-content: space-between; align-items: baseline; }
.dl-load em { color: #3a2416; font-size: 18px; font-style: normal; font-weight: 650; font-variant-numeric: tabular-nums; }
.dl-load em::after { counter-reset: n var(--n); content: counter(n) '%'; }
.dl button { margin-top: 20px; padding: 12px 28px; border: 0; border-radius: 8px; background: #6b3f1f; color: #fff; font: 550 14px/20px Inter, system-ui, sans-serif; cursor: pointer; }
@keyframes dl-in { from { opacity: 0; } }
/* Quick at first, then slower, and never full before the slides are here. */
@keyframes dl-fill { 0% { --p: 0; --n: 0; } 4% { --p: 34; --n: 34; } 10% { --p: 58; --n: 58; } 22% { --p: 76; --n: 76; } 50% { --p: 89; --n: 89; } 100% { --p: 96; --n: 96; } }
@keyframes dl-sheen { 0% { transform: translateX(-100%); } 65%, 100% { transform: translateX(100%); } }
@keyframes dl-sweep { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@keyframes dl-out { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .dl-mark > i::after, .dl-load > span i::after { animation: none; } }
`
