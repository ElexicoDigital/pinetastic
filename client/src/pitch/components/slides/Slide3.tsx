import { ArrowRight } from 'lucide-react';
import thread from '@/pitch/assets/Field/yarn.jpg';
import fabric from '@/pitch/assets/Field/folder.jpg';
import fiber from '@/pitch/assets/Field/fiber.jpg';
import lignin from '@/pitch/assets/Product/lignin-sample.png';
import cellulose from '@/pitch/assets/Product/cellulose-sample.png';

const steps = [
  ['/pine/forest.jpg', 'Collect Pine Needles', 'A local collector gathering fallen pine needles in the forest'],
  [fiber, 'Extract Fiber', 'Freshly separated pine fiber'],
  [thread, 'Spin Fiber Into Thread', 'A spool of undyed thread'],
  [fabric, 'Weave Fabric', 'Close-up of woven fabric with a patterned border'],
];

export default function Slide3() {
  return (
    <section className="pine-solution">
      <style>{styles}</style>
      <header>
        <div>Proposed Solution</div>
        <h2>From Fallen Pine Needles To <span>Natural Fibers</span></h2>
        <p>We extract fibers from fallen pine needles, blend them with cotton and spin the blend into thread for weaving.</p>
      </header>
      <ol>
        {steps.map(([src, title, alt], index) => (
          <li key={title}>
            <div className="ps-photo"><img src={src} alt={alt} /></div>
            <div className="ps-step"><span>0{index + 1}</span>{title}</div>
            {index < steps.length - 1 && <ArrowRight aria-hidden="true" size={18} />}
          </li>
        ))}
      </ol>
      <h3>Material Outputs</h3>
      <div className="ps-outputs">
        <div>
          <div className="ps-fiber"><img src="/pine/soft.jpg" alt="Close-up of soft natural pine fibers" /></div>
          <div>
            <h4>Natural Fibers</h4>
            <p>Textile Applications</p>
          </div>
        </div>
        <div>
          <img src={lignin} alt="Lignin powder" />
          <div><h4>Lignin</h4><p>Potential Use in Pharmaceuticals</p></div>
        </div>
        <div>
          <img src={cellulose} alt="Cellulose fibers" />
          <div><h4>Cellulose</h4><p>Potential Use in Biofuels</p></div>
        </div>
      </div>
    </section>
  );
}

const styles = `
.pine-solution {
  position:absolute; inset:0; padding:42px 48px; background:#fcf8ef; color:#392418;
  font:400 19px/1.5 Inter,Arial,sans-serif; print-color-adjust:exact;
}
.pine-solution header div,.pine-solution h3 {
  font:600 15px/22px Inter,Arial,sans-serif; letter-spacing:.16em;
  text-transform:uppercase; color:#81502b;
}
.pine-solution h2 { font:600 44px/1.22 Inter,Arial,sans-serif; letter-spacing:-.02em; margin:10px 0 12px }
.pine-solution h2 span { color:#a24520 }
.pine-solution p { margin:0; color:#55463b }
.pine-solution ol {
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr));
  gap:24px; margin:30px 0 42px; padding:0; list-style:none;
}
.pine-solution li { position:relative }
.pine-solution .ps-photo { overflow:hidden; border-radius:5px; height:192px }
.pine-solution .ps-photo img { width:100%; height:100%; object-fit:cover }
.pine-solution li > svg {
  position:absolute; top:79px; right:-29px; z-index:1; padding:7px;
  width:34px; height:34px; border-radius:50%; background:#fcf8ef; color:#83441e;
}
.ps-step { display:flex; align-items:center; gap:11px; margin-top:13px; font:600 18px/26px Inter,Arial,sans-serif }
.ps-step span { font:500 16px/24px Inter,Arial,sans-serif; color:#97512b }
.pine-solution h3 { display:flex; align-items:center; gap:18px; margin:0 }
.pine-solution h3::after { content:''; flex:1; height:1px; background:#d5c6ae }
.ps-outputs { display:grid; grid-template-columns:1fr 1.14fr 1fr; margin-top:21px }
.ps-outputs > div { display:flex; gap:16px; align-items:center }
.ps-outputs > div + div { padding-left:18px }
.ps-photo img[src*="yarn"] {object-position:center 60%}
.pine-solution li:first-child img { object-position:50% 37% }
.pine-solution li:last-child .ps-photo { position:relative }
.pine-solution li:last-child .ps-photo img { position:absolute; width:166%; max-width:none; height:auto; left:-18%; top:0; transform:translateY(-37%) }
.ps-outputs .ps-fiber { width:100px; height:100px; flex:none; overflow:hidden; border-radius:10px }
.ps-outputs .ps-fiber img { object-fit:cover; object-position:50% 42%; transform:scale(1.55); padding:0; filter:none }
.ps-outputs img {
  width:100px; height:100px; flex:none; object-fit:contain; padding:5px;
  background:radial-gradient(circle,#dfc7a7 0%,transparent 71%);
  filter:drop-shadow(0 5px 4px #502e161f);
}
.ps-outputs h4 { display:flex; gap:10px; align-items:center; margin:0 0 4px; font:600 23px/28px 'Source Serif 4',Georgia,serif }
.ps-outputs h4 span { padding:5px 8px; border-radius:4px; color:#fffaf1; background:#864420; font:600 11px/16px Inter,Arial,sans-serif; letter-spacing:.05em; text-transform:uppercase }
.ps-outputs p { font:400 16px/1.4 Inter,Arial,sans-serif }
@media screen and (prefers-reduced-motion:no-preference) {
  .pd-frame .pine-solution li { animation:ps-arrive .7s cubic-bezier(.22,.72,.23,1) backwards }
  .pd-frame .pine-solution li:nth-child(2) { animation-delay:.12s }
  .pd-frame .pine-solution li:nth-child(3) { animation-delay:.24s }
  .pd-frame .pine-solution li:nth-child(4) { animation-delay:.36s }
  .pd-frame .ps-outputs > div { animation:ps-arrive .7s ease-out .52s backwards }
  .pd-frame .ps-outputs > div:nth-child(2) { animation-delay:.68s }
  .pd-frame .ps-outputs > div:nth-child(3) { animation-delay:.84s }
}
@keyframes ps-arrive { from { opacity:0; transform:translateY(7px) } to { opacity:1; transform:none } }
`;

