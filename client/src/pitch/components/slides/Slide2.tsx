import { useEffect, useRef, useState } from 'react';
import slope from '@/pitch/assets/Background/needle-slope.jpg';
import front from '@/pitch/assets/Background/fire-front.jpg';
import { ArrowUpRight } from 'lucide-react';
import needles from '@/pitch/assets/Background/dry-needles.jpg';
import flames from '@/pitch/assets/Background/pine-surface-fire.jpg';
import hills from '@/pitch/assets/Background/pine-hills.jpg';

const sources = [
  ['USDA Forest Service', 'https://research.fs.usda.gov/feis/species-reviews/pinpons'],
  ['Fire Safety Journal', 'https://www.sciencedirect.com/science/article/abs/pii/S0379711209000290'],
  ['Forests (2022)', 'https://www.mdpi.com/1999-4907/13/5/644'],
  ['The Indian Forester', 'https://indianforester.co.in/index.php/indianforester/article/view/1178'],
];

const scenes = [
  [needles, slope, 'Dry pine needles on a hillside'],
  [hills, needles, 'Pine forest and fallen needles'],
  [slope, hills, 'Pine-covered slopes'],
  [flames, front, 'Fire in dry pine needles'],
];

function ForestGrid() {
  const grid = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    // The deck also mounts copies for print, export and thumbnails.
    if (!grid.current?.closest('.pd-frame')) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number;
    let last = -1;
    const remaining: number[] = [];

    function schedule() {
      window.clearTimeout(timer);
      if (reduced.matches || document.hidden) return;
      timer = window.setTimeout(() => {
        if (!remaining.length) remaining.push(...scenes.map((_, i) => i));
        const choices = remaining.filter(i => i !== last);
        const next = choices[Math.floor(Math.random() * choices.length)];
        if (next === undefined) return;
        remaining.splice(remaining.indexOf(next), 1);
        last = next;
        setVisible(mask => mask ^ (1 << next));
        schedule();
      }, 3000 + Math.random() * 1600);
    }

    schedule();
    reduced.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      reduced.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, []);

  return (
    <div className="pn-grid" ref={grid}>
      {scenes.map(([first, second, alt], i) => (
        <div key={first}>
          <img src={first} alt={alt} />
          <img src={second} alt="" className={visible & (1 << i) ? 'pn-shown' : ''} />
        </div>
      ))}
    </div>
  );
}

export default function Slide2() {
  return (
    <section className="pine-news">
      <style>{styles}</style>
      <header>The Problem</header>
      <h2>Forest Biomass <span>Goes Unused</span></h2>
      <div className="pn-story">
        <figure>
          <ForestGrid />
        </figure>
        <aside>
          <h3>The cost of unused needles</h3>
          <ul>
            <li>Fallen pine needles accumulate each season on Himalayan forest floors.</li>
            <li>Without regular buyers, local collectors have little reason to gather them.</li>
            <li>Dry needles left on slopes can also fuel forest fires.</li>
          </ul>
        </aside>
      </div>
      <footer>
        <span>
          Sources
          <svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true" fill="currentColor">
            <path d="M1 1l10 6-10 6z" />
          </svg>
        </span>
        {sources.map(([name,url])=>(
          <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}<ArrowUpRight size={15}/></a>
        ))}
      </footer>
    </section>
  );
}

const styles = `
.pine-news {
  position:absolute; inset:0; padding:25px 48px; background:#fcf8ef; color:#292119;
  font:500 14px/1.4 Inter,Arial,sans-serif; print-color-adjust:exact;
  --news-serif:'Source Serif 4',Georgia,serif;
}
.pine-news header {
  margin-top:17px; text-align:left; color:#81502b; text-transform:uppercase;
  font:600 15px/22px Inter,Arial,sans-serif; letter-spacing:.16em;
}
.pine-news h2 span { color:#a24520 }
.pine-news h2 { color:#392418; font:600 44px/1.22 Inter,Arial,sans-serif; text-align:left; letter-spacing:-.02em; margin:10px 0 32px }
.pine-news .pn-story { display:grid; grid-template-columns:740px 1fr; gap:30px; align-items:start }
.pine-news figure { margin:0 }
.pine-news .pn-grid {
  display:grid; height:428px; grid-template-columns:repeat(12,minmax(0,1fr));
  grid-template-rows:repeat(2,minmax(0,1fr)); gap:6px;
  overflow:hidden; border-radius:12px; background:#fcf8ef;
  box-shadow:0 7px 20px #50331b12;
}
.pn-grid > div {
  position:relative; overflow:hidden; grid-column:span 5;
  isolation:isolate; background:#e8ddc9;
}
.pn-grid > div:nth-child(2), .pn-grid > div:nth-child(3) { grid-column:span 7 }
.pn-grid > div::after {
  content:''; position:absolute; inset:0; pointer-events:none;
  background:linear-gradient(160deg,#ffc9740a,transparent 56%,#36180320);
  box-shadow:inset 0 0 0 1px #49270f18;
}
.pn-grid img {
  position:absolute; inset:0; width:100%; height:100%; object-fit:cover;
  filter:saturate(.88) contrast(1.03);
}
.pn-grid > div:nth-child(2) img { object-position:50% 63% }
.pn-grid > div:nth-child(3) img { object-position:50% 44% }
.pn-grid img + img { opacity:0 }

/* Live canvas only. The grid stays in place throughout the reveal. */
@media screen and (prefers-reduced-motion:no-preference) {
  .pd-frame .pine-news { --pn-ease:cubic-bezier(.22,.72,.23,1) }
  .pd-frame .pine-news header { animation:pn-enter .55s var(--pn-ease) backwards }
  .pd-frame .pine-news h2 { animation:pn-enter .72s var(--pn-ease) 70ms backwards }
  .pd-frame .pine-news h2 span { animation:pn-ink .7s ease-out 220ms backwards }
  .pd-frame .pn-grid { animation:pn-light .85s ease-out backwards }
  .pd-frame .pn-grid img:first-child { animation:pn-focus 1.65s var(--pn-ease) backwards }
  .pd-frame .pn-grid img + img { transition:opacity 1.1s ease-in-out }
  .pd-frame .pn-grid img.pn-shown { opacity:1 }
  .pd-frame .pine-news h3 { animation:pn-enter .62s var(--pn-ease) .2s backwards }
  .pd-frame .pine-news h3::after {
    transform-origin:left; animation:pn-line .85s var(--pn-ease) .3s backwards;
  }
  .pd-frame .pine-news li { animation:pn-enter .62s var(--pn-ease) .32s backwards }
  .pd-frame .pine-news li:nth-child(2) { animation-delay:.45s }
  .pd-frame .pine-news li:nth-child(3) { animation-delay:.58s }
  .pd-frame .pine-news footer { animation:pn-ink .55s ease-out .68s backwards }
}
@keyframes pn-enter {
  from { opacity:0; transform:translateY(7px) }
  to { opacity:1; transform:translateY(0) }
}
@keyframes pn-focus { from { transform:scale(1.045) } to { transform:scale(1) } }
@keyframes pn-light { from { opacity:.58 } to { opacity:1 } }
@keyframes pn-line { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@keyframes pn-ink { from { opacity:0 } to { opacity:1 } }
.pine-news aside {
  display:flex; flex-direction:column; height:428px; padding-left:30px;
  border-left:1px solid #d7c9b5; text-align:left;
}
.pine-news h3 {
  display:flex; align-items:center; gap:18px; margin:0;
  font:600 28px/36px var(--news-serif); letter-spacing:-.015em; color:#60371f;
}
.pine-news h3::after { content:''; flex:1; height:1px; background:#c2996e }
.pine-news ul {
  display:grid; grid-template-rows:repeat(3,1fr); flex:1;
  margin:16px 0 0; padding:0; list-style:none;
}
.pine-news li {
  position:relative; display:flex; align-items:center; padding:14px 0 14px 24px;
  font:400 20px/1.5 Inter,Arial,sans-serif; letter-spacing:-.01em; color:#44372d;
}
.pine-news li + li { border-top:1px solid #e1d5c4 }
.pine-news li::before {
  position:absolute; left:0; width:7px; height:7px; border-radius:50%;
  content:''; background:#a24520;
}
.pine-news footer span { display:inline-flex; align-items:center; gap:12px; font:600 14px/20px Inter,Arial,sans-serif; text-transform:uppercase; letter-spacing:.14em; color:#81502b }
.pine-news footer { display:flex; align-items:center; position:absolute; bottom:26px; left:48px; right:48px; border-top:1px solid #c2b199; padding-top:12px; gap:32px }
.pine-news footer a { display:flex; align-items:center; gap:5px; color:#514032; font-size:15px }
.pine-news footer a:hover { text-decoration:underline }
`;
