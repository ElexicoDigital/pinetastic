import pitchMark from '@/assets/Generated/pinetastic-mark.png';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { LogOut } from 'lucide-react';

import { getPitchSlides, lockInvestor } from '@/pitch/lib/gate.functions';
import { LANDSCAPE_CSS } from '@/pitch/lib/landscape';

const PITCH_TITLE = 'PINETASTIC PITCH DECK';
const PITCH_SUBTITLE = 'ELEVATOR PITCH';
const PITCH_FOR = 'Seed Round';
import { Unlock } from '@/pitch/routes/unlock';
import { PitchDeck } from '@/pitch/routes/Viewer';
import sheet from '@/pitch/pitch.css?url';

export const Route = createFileRoute('/pitch')({
  head: () => ({ meta: [{ title: 'Pitch Deck | Pinetastic' }, { name: 'robots', content: 'noindex, nofollow' }], links: [{rel:'stylesheet', href:sheet}, {rel:'stylesheet', href:'https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,800&family=IBM+Plex+Mono:wght@400;500;600&family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&family=Outfit:wght@500;600;700&family=Source+Serif+4:wght@400;500;600&display=swap'}] }),
  gcTime: 0,
  loader: () => getPitchSlides(),
  component: InvestorLayout,
});

const TITLE_CSS = `
.ir-pitch-title {
  position: absolute; left: 50%; top: 0; transform: translateX(-50%);
  height: calc(100% - 5px); padding-inline: 30px; box-sizing: border-box;
  border: 1px solid #e3d7c3; border-top: 0; border-radius: 0 0 8px 8px;
  background: linear-gradient(180deg, #fffdfa, #f9f6f0);
  box-shadow: 0 2px 5px rgba(60, 46, 26, .05);
  display: flex; align-items: center; gap: 16px; white-space: nowrap;
  font-family: 'Inter', system-ui, sans-serif; line-height: 1.2;
  color: #432c1c; pointer-events: none;
}
.ir-pitch-title strong { font-size: 14px; font-weight: 600; letter-spacing: .1em; }
.ir-pitch-sub {
  padding-left: 16px; border-left: 1px solid #d6dce4;
  font-size: 14px; font-weight: 400; color: #745b47;
}
.ir-pitch-stage {
  padding: 5px 10px; border-radius: 5px; background: #f1e5d1;
  font-size: 11px; font-weight: 600; letter-spacing: .08em;
  text-transform: uppercase; color: #744522;
}
@media (max-width: 900px) {
  .ir-brand span { display: none; }
  .ir-pitch-title { gap: 10px; padding-inline: 26px; }
  .ir-pitch-title strong, .ir-pitch-sub { font-size: 12px; }
  .ir-pitch-sub { padding-left: 10px; }
}
@media (max-width: 580px) {
  .ir-pitch-title { padding-inline: 16px; }
  .ir-pitch-sub { display: none; }
  .ir-pitch-title strong { font-size: 11px; letter-spacing: .05em; }
  .ir-pitch-stage { font-size: 10px; padding: 4px 6px; }
}
@media (max-width: 400px) {
  .ir-pitch-stage { display: none; }
}
`;

function InvestorLayout() {
  const slides = Route.useLoaderData();
  const navigate = useNavigate();
  const lock = useServerFn(lockInvestor);
  if (!slides) return <Unlock />;
  const exit = async () => { await lock(); await navigate({ to: '/' }); };

  return (
    <div className="ir-landscape">
    <style>{LANDSCAPE_CSS + TITLE_CSS}</style>
    <div className="ir-shell">
      <header className="ir-top">
        <Link to="/" className="ir-brand">
          <img src={pitchMark} alt="Pinetastic" width={30} height={30} />
          <span><strong>PINETASTIC</strong><small>INVESTOR SPACE</small></span>
        </Link>
        <div className="ir-pitch-title">
          <strong>{PITCH_TITLE}</strong>
          <span className="ir-pitch-sub">{PITCH_SUBTITLE}</span>
          <span className="ir-pitch-stage">{PITCH_FOR}</span>
        </div>
        <button className="ir-btn ir-exit" onClick={exit} title="Lock and exit"><LogOut size={14} /><span>Exit</span></button>
      </header>

      <main className="ir-main"><PitchDeck slides={slides} /></main>
    </div>
    </div>
  );
}
