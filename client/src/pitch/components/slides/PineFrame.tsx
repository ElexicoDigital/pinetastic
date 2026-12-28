import pitchMark from '@/assets/Generated/pinetastic-mark.png';
import forest from '@/pitch/assets/Background/pine-forest.jpg';

export function PineFrame({ closing = false, words }: { closing?: boolean; words?: { lead: string; tagline: string; bold: string } }) {
  return (
    <section className="pine-frame" aria-label={closing ? 'Pinetastic closing slide' : 'Pinetastic natural fibers'}>
      <style>{styles}</style>
      <img className="pf-forest" src={closing ? '/pine/textile-board.jpg' : forest} alt="" />
      <div className="pf-paper" />
      <div className={closing ? "pf-center pf-close" : "pf-center pf-cover"}>
        <img className="pf-mark" src={pitchMark} alt="" />
        <div className="pf-kicker">{closing ? 'PINETASTIC' : words?.lead}</div>
        {closing ? <h1>Thank you</h1> : (
          <h1>
            {/* Drawn as SVG: a gradient clipped to text leaves a thin box around it in the PDF. */}
            <svg width="760" height="110" role="img" aria-label="PINETASTIC">
              <linearGradient id="pf-bronze" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="110">
                <stop offset=".12" stopColor="#6f431f" /><stop offset=".5" stopColor="#3b2213" /><stop offset=".88" stopColor="#7d5128" />
              </linearGradient>
              <text x="384.9" y="84.6" textAnchor="middle" fill="url(#pf-bronze)">PINETASTIC</text>
            </svg>
          </h1>
        )}
        {closing ? (
          <a href="https://www.pinetastic.in/" target="_blank" rel="noopener noreferrer">www.pinetastic.in</a>
        ) : (
          <p>{words?.tagline} <strong>{words?.bold}</strong></p>
        )}
      </div>
      <footer className={closing ? 'pf-closing-footer' : undefined}>
        <span>Eco Thrive Innovations Private Limited</span>
        {closing && <span><abbr title="Headquarters">HQ</abbr> &middot; Mandi, Himachal Pradesh, India</span>}
      </footer>
    </section>
  );
}

const styles = `
.pine-frame {
  position:absolute; inset:0; width:1280px; height:720px; overflow:hidden;
  background:#f8efde; color:#432917; text-align:center;
  font-family:Inter,Arial,sans-serif; print-color-adjust:exact;
}
.pine-frame .pf-forest,.pine-frame .pf-paper {
  position:absolute; inset:0; width:100%; height:100%; object-fit:cover;
}
.pine-frame .pf-forest { filter:grayscale(1) sepia(.95); opacity:.43 }
.pine-frame .pf-paper {
  background:radial-gradient(ellipse 57% 80% at 50% 42%,#fffaf0 15%,#faf1e1ed 54%,#f7e8ce55 100%),
             linear-gradient(0deg,#f4e4c9ef,transparent 28%);
}
.pine-frame .pf-center {
  position:absolute; inset:0 0 64px; display:flex; flex-direction:column; align-items:center; justify-content:center;
}
.pine-frame .pf-mark { width:150px; height:113px; object-fit:contain; margin:0 0 24px 8px }
.pine-frame .pf-kicker {
  display:flex; align-items:center; gap:22px; font:600 17px/24px Inter,Arial,sans-serif;
  letter-spacing:.24em; color:#805126;
}
.pine-frame .pf-kicker::before,.pine-frame .pf-kicker::after {
  content:''; width:74px; height:1px; background:#bb9253;
}
.pine-frame h1 {
  margin:18px 0 22px; font:500 102px/1.12 'Source Serif 4',Georgia,serif;
  letter-spacing:.045em; padding-left:.045em; color:#422919;
}
.pine-frame p,.pine-frame a {
  margin:0; font:400 26px/1.55 Inter,Arial,sans-serif; color:#60442f;
}
.pine-frame .pf-cover h1 {
  margin:18px 0 22px; font:500 98px/1.12 Cinzel,'Source Serif 4',Georgia,serif; letter-spacing:.1em; padding:0;
}
.pine-frame h1 svg { display:block; max-width:none; overflow:visible }
.pine-frame p { font:500 35px/1.3 'Cormorant Garamond','Source Serif 4',Georgia,serif; letter-spacing:.02em; color:#432917 }
.pine-frame p strong { color:#8a5a2b; font-weight:600 }
.pine-frame a { border-bottom:1px solid #ba8b50; text-decoration:none }
.pine-frame a:hover { color:#8c541f }
.pine-frame footer {
  position:absolute; bottom:40px; width:100%; font:500 16px/24px Inter,Arial,sans-serif;
  color:#604027; letter-spacing:.12em; text-transform:uppercase;
}
.pine-frame .pf-closing-footer {
  display:flex; justify-content:space-between; padding:0 56px; box-sizing:border-box;
}
.pf-closing-footer abbr { text-decoration:none; font-weight:700 }
/* Only the live viewer and fullscreen canvas animate. */
@media screen and (prefers-reduced-motion:no-preference) {
  .pd-frame .pine-frame {
    --pf-ease:cubic-bezier(.22,.68,.22,1);
  }
  .pd-frame .pf-forest {
    animation:pf-settle 2.2s var(--pf-ease) backwards;
  }
  .pd-frame .pf-center {
    --pf-mark-at:0ms;
    --pf-label-at:160ms;
    --pf-title-at:290ms;
  }
  /* Lead the closing slide with the thank-you message. */
  .pd-frame .pf-close {
    --pf-mark-at:180ms;
    --pf-label-at:260ms;
    --pf-title-at:0ms;
  }
  .pd-frame .pf-mark {
    animation:pf-develop .82s var(--pf-ease) var(--pf-mark-at) backwards;
  }
  .pd-frame .pf-kicker {
    animation:pf-ink .62s ease-out var(--pf-label-at) backwards;
  }
  .pd-frame .pf-kicker::before,
  .pd-frame .pf-kicker::after {
    transform-origin:right center;
    animation:pf-rule .78s var(--pf-ease) calc(var(--pf-label-at) + 90ms) backwards;
  }
  .pd-frame .pf-kicker::after { transform-origin:left center }
  .pd-frame .pf-center h1 {
    animation:pf-title .94s var(--pf-ease) var(--pf-title-at) backwards;
  }
  .pd-frame .pf-center p,
  .pd-frame .pf-center a {
    animation:pf-ink .72s ease-out .58s backwards;
  }
  .pd-frame .pf-center a:focus { animation:none }
  .pd-frame .pine-frame footer {
    animation:pf-ink .6s ease-out .78s backwards;
  }
}
@keyframes pf-settle {
  from { transform:scale(1.025); opacity:.24 }
  to { transform:scale(1); opacity:.43 }
}
@keyframes pf-develop {
  from { opacity:0; transform:scale(.96) }
  to { opacity:1; transform:scale(1) }
}
@keyframes pf-title {
  from { opacity:0; transform:translateY(7px); clip-path:inset(-10% 0 75%) }
  to { opacity:1; transform:translateY(0); clip-path:inset(-10% 0 -10%) }
}
@keyframes pf-rule { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@keyframes pf-ink { from { opacity:0 } to { opacity:1 } }
`;
