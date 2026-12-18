import type { CSSProperties } from 'react';
import kritika from '@/pitch/assets/Team/Dr.Kritika.jpg';
import krishna from '@/pitch/assets/Team/Krishna.jpg';
import sapna from '@/pitch/assets/Team/Sapna.png';

const founders = [
  {
    name: 'Dr. Kritika Sharma',
    role: 'Founder',
    portrait: kritika,
    focus: 'Leads research on bioorganic fibers and develops new materials from fallen needles.',
  },
  {
    name: 'Krishna Sharma',
    role: 'Co-Founder',
    portrait: krishna,
    focus: 'Coordinates pine needle collection and production with local artisans.',
  },
  {
    name: 'Sapna',
    role: 'Associate Founder',
    portrait: sapna,
    focus: 'Builds partnerships with buyers and manages orders for bags and conference kits.',
  },
];

const vars = (v: Record<string, string>) => v as CSSProperties;

export default function Team() {
  return (
    <div className="tm" aria-label="The founding team of Pinetastic">
      <style>{css}</style>

      <header className="tm-head">
        <div>
          <p className="tm-kicker">The Team</p>
          <h1 className="tm-title">The Founders</h1>
        </div>
        <p className="tm-note">Research, production and sales</p>
      </header>

      <div className="tm-row">
        {founders.map((f, i) => (
          <article key={f.name} className="tm-card" style={vars({ '--d': `${0.4 + i * 0.25}s` })}>
            <img src={f.portrait} alt={f.name} style={{width:360, height:342, objectFit:"cover",objectPosition:"50% 18%"}} />
            <div className="tm-shade" />
            <div className="tm-sheen" />
            <div className="tm-frame" />
            <div className="tm-info">
              <p className="tm-role">{f.role}</p>
              <h2 className="tm-name">{f.name}</h2>
              <p className="tm-cred">{['Materials research', 'Production', 'Client partnerships'][i]}</p>
              <div className="tm-mini" />
              <p className="tm-bio">{f.focus}</p>
            </div>
          </article>
        ))}
      </div>

      <footer className="tm-footer">
        <b>Pinetastic</b>
        <span>Mandi, H.P. INDIA</span>
      </footer>
    </div>
  );
}

const css = `

.tm {
  --ink: #321f12; --sub: #745238; --accent: #97451e; --accent-lt: #f3cd95;
  --ease: cubic-bezier(.16,1,.3,1);
  position: absolute; inset: 0; width: 1280px; height: 720px; overflow: hidden;
  background: linear-gradient(135deg, #fcf8ef 0%, #fcf8ef 45%, #fcf8ef 100%);
  font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: var(--ink);
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.tm * { box-sizing: border-box; margin: 0; padding: 0; }

.tm-head { position: absolute; left: 72px; right: 72px; top: 36px; display: flex; justify-content: space-between; align-items: flex-end; opacity: 0; animation: tm-rise 1.2s var(--ease) .1s forwards; }
.tm-kicker { font-size: 16px; line-height: 24px; font-weight: 600; letter-spacing: .26em; text-transform: uppercase; color: var(--accent); }
.tm-title { margin-top: 4px !important; font-size: 46px; line-height: 56px; font-weight: 300; letter-spacing: .04em; }
.tm-note { padding-bottom: 12px !important; font-size: 18px; line-height: 26px; font-weight: 300; letter-spacing: .06em; color: var(--sub); }

.tm-row { position: absolute; left: 72px; top: 148px; width: 1136px; display: flex; gap: 28px; }
.tm-card { position: relative; width: 360px; height: 492px; overflow: hidden; border-radius: 4px; background: #321f12; box-shadow: 0 30px 60px -18px rgba(45,26,13,.38); clip-path: inset(100% 0 0 0); animation: tm-reveal 1.5s cubic-bezier(.76,0,.18,1) var(--d) forwards; }
.tm-card img { position: absolute; max-width: none; height: auto; display: block; filter: grayscale(1) contrast(1.06) brightness(1.02); transform: scale(1.14); animation: tm-zoom 2.8s var(--ease) var(--d) forwards; transition: filter .8s ease; }
.tm-card:hover img { filter: grayscale(0) contrast(1.02); }
.tm-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(69,40,18,.10) 0%, rgba(69,40,18,.04) 40%, rgba(45,26,13,.88) 56%, #321f12 78%); }
.tm-sheen { position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(220,234,255,.20), rgba(255,255,255,0)); transform: skewX(-14deg); animation: tm-sheen 1.6s ease-in-out calc(var(--d) + 1.5s) forwards; }
.tm-frame { position: absolute; inset: 14px; border: 1px solid rgba(214,229,255,.34); opacity: 0; animation: tm-fade 1.4s ease-out calc(var(--d) + 1s) forwards; }

.tm-info { position: absolute; left: 28px; right: 28px; bottom: 25px; color: #fff; opacity: 0; transform: translateY(16px); animation: tm-rise 1.2s var(--ease) calc(var(--d) + .8s) forwards; }
.tm-role { font-size: 15px; line-height: 22px; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: var(--accent-lt); }
.tm-name { margin-top: 3px !important; font-size: 28px; line-height: 36px; font-weight: 500; white-space: nowrap; }
.tm-mini { width: 48px; height: 1px; margin: 7px 0 !important; background: var(--accent-lt); transform-origin: left; transform: scaleX(0); animation: tm-draw 1.2s var(--ease) calc(var(--d) + 1.3s) forwards; }
.tm-bio { font-size: 15px; line-height: 20px; min-height: 80px; color: #f1f5fd; }
.tm-cred { margin-top: 2px !important; font-size: 16px; line-height: 24px; font-weight: 300; letter-spacing: .02em; color: #f3cd95; }

.tm-footer { position: absolute; left: 72px; right: 72px; bottom: 28px; display: flex; justify-content: space-between; align-items: baseline; line-height: 26px; opacity: 0; animation: tm-fade 1.4s ease-out 2.2s forwards; }
.tm-footer b { font-size: 17px; font-weight: 500; letter-spacing: .22em; text-transform: uppercase; }
.tm-footer span { font-size: 16px; letter-spacing: .06em; color: var(--sub); }

@keyframes tm-fade { to { opacity: 1; } }
@keyframes tm-rise { to { opacity: 1; transform: translateY(0); } }
@keyframes tm-reveal { to { clip-path: inset(0 0 0 0); } }
@keyframes tm-zoom { to { transform: scale(1); } }
@keyframes tm-draw { to { transform: scaleX(1); } }
@keyframes tm-sheen { to { left: 130%; } }

@media print, (prefers-reduced-motion: reduce) {
  .tm * { animation: none !important; }
  .tm-head, .tm-info, .tm-frame, .tm-footer { opacity: 1; transform: none; }
  .tm-card { clip-path: none; }
  .tm-card img, .tm-mini { transform: none; }
  .tm-sheen { display: none; }
}
`;
