import { createFileRoute, useRouter } from '@tanstack/react-router';
import { getPitchSlides } from '@/pitch/lib/gate.functions';
import { LANDSCAPE_CSS } from '@/pitch/lib/landscape';
import { DeckLoading } from '@/pitch/DeckLoading';
import { Unlock } from '@/pitch/routes/unlock';
import { PitchDeck } from '@/pitch/routes/Viewer';
import sheet from '@/pitch/pitch.css?url';

export const Route = createFileRoute('/pitch')({
  head: () => ({ meta: [{ title: 'Pitch Deck | Pinetastic' }, { name: 'robots', content: 'noindex, nofollow' }], links: [{rel:'stylesheet', href:sheet}, /* Exported slides can only take their fonts from a sheet loaded this way. */ {rel:'stylesheet', crossOrigin:'anonymous', href:'https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,800&family=IBM+Plex+Mono:wght@400;500;600&family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&family=Outfit:wght@500;600;700&family=Source+Serif+4:wght@400;500;600&family=Cinzel:wght@500&display=swap'}] }),
  gcTime: 0,
  loader: () => getPitchSlides(),
  component: InvestorLayout,
  errorComponent: Interrupted,
});

function InvestorLayout() {
  const deck = Route.useLoaderData();
  if (!deck) return <Unlock />;
  return (
    <div className="ir-landscape">
      <style>{LANDSCAPE_CSS}</style>
      <div className="ir-shell">
        <main className="ir-main"><PitchDeck {...deck} /></main>
      </div>
    </div>
  );
}

function Interrupted() {
  const router = useRouter();
  return <DeckLoading failed retry={() => void router.invalidate()} />;
}
