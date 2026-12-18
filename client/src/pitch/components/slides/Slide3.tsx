import { ArrowRight, Spool, FlaskConical, Leaf } from 'lucide-react';
import collection from '@/pitch/assets/Product/needle-collection.jpg';
import fibre from '@/pitch/assets/Field/fiber.jpg';
import thread from '@/pitch/assets/Field/yarn.jpg';
import bag from '@/pitch/assets/Field/map.jpg';

const steps = [
  [collection, 'Collect fallen needles', 'A collector gathering pine needles on a hillside'],
  [fibre, 'Extract fibers', 'Loose fibre separated from pine needles'],
  [thread, 'Spin fibers into yarn', 'A spool of undyed yarn'],
  [bag, 'Brand each order', 'A Pinetastic bag made from woven fabric'],
];

export default function Slide3() {
  return (
    <section className="pine-solution">
      <style>{styles}</style>
      <header>
        <div>The Solution</div>
        <h2>From Fallen Pine Needles to <span>Bioorganic Fibers</span></h2>
        <p>Our patented process extracts bioorganic fibers from fallen needles. We spin the fibers into yarn and weave fabric for bulk orders.</p>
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
      <h3>Three materials produced &amp; validated</h3>
      <div className="ps-outputs">
        <div>
          <Spool size={48} />
          <div>
            <h4>Bioorganic fibers</h4>
            <p>Thread for clothing, bags and conference kits</p>
          </div>
        </div>
        <div>
          <FlaskConical size={48} />
          <div><h4>Lignin</h4><p>For pharmaceutical compounds</p></div>
        </div>
        <div>
          <Leaf size={48} />
          <div><h4>Cellulose</h4><p>For biofuels such as ethanol</p></div>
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
  gap:24px; margin:28px 0 37px; padding:0; list-style:none;
}
.pine-solution li { position:relative }
.pine-solution .ps-photo { overflow:hidden; border-radius:9px; height:192px }
.pine-solution .ps-photo img { width:100%; height:100%; object-fit:cover }
.pine-solution li > svg {
  position:absolute; top:79px; right:-29px; z-index:1; padding:7px;
  width:34px; height:34px; border-radius:50%; background:#fcf8ef; color:#83441e;
}
.ps-step { display:flex; align-items:center; gap:11px; margin-top:13px; font:600 18px/26px Inter,Arial,sans-serif }
.ps-step span { font:500 16px/24px Inter,Arial,sans-serif; color:#97512b }
.pine-solution h3 { display:flex; gap:18px; align-items:center; margin:0 0 20px }
.pine-solution h3::after { content:''; height:1px; background:#ccb89d; flex:1 }
.ps-outputs { display:grid; grid-template-columns:1.25fr 1fr 1fr }
.ps-outputs > div { display:flex; gap:16px; align-items:center; min-height:136px; padding-right:16px }
.ps-outputs > div + div { border-left:1px solid #d7c9b5; padding-left:20px }
.ps-outputs > div:last-child { padding-right:0 }
.ps-photo img[src*="yarn"] {object-position:center 60%}
.ps-outputs svg {color:#864420;flex:none}
.ps-outputs img {
  width:116px; height:116px; flex:none; object-fit:contain; padding:5px;
  background:radial-gradient(circle,#dfc7a7 0%,transparent 71%);
  filter:drop-shadow(0 5px 4px #502e161f);
}
.ps-outputs h4 { display:flex; gap:10px; align-items:center; margin:0 0 9px; font:600 28px/34px 'Source Serif 4',Georgia,serif }
.ps-outputs h4 span { padding:5px 8px; border-radius:4px; color:#fffaf1; background:#864420; font:600 11px/16px Inter,Arial,sans-serif; letter-spacing:.05em; text-transform:uppercase }
.ps-outputs p { font:400 17px/1.5 Inter,Arial,sans-serif }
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

