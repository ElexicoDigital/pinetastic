import { createHash } from 'node:crypto';
import { pitchSlides, problemMarkup } from './investor/seedDeck.server';
import deck from '../styles/seed-deck.css?raw';
import base from '../pitch.css?raw';
import room from '../styles/investor-room.css?raw';
import problem from '../components/slides/Slide2.css?raw';

// Written by scripts/render-pitch.mjs together with the PDFs. Without it no page counts as saved.
const saved = Object.values(import.meta.glob<Record<string, string>>('../../../private/deck-stamp.json', { eager: true, import: 'default' }))[0] ?? {};
// Git may change line endings between computers.
const styles = [deck, base, room, problem].join('').replaceAll('\r', '');
const stampOf = (html: string) => createHash('sha256').update(styles)
  // File addresses differ between the local and the published site, and the local one notes the code line of each element.
  .update(html.replace(/ data-tsd-source="[^"]*"|(src|href)="[^"]*\.(png|jpe?g|webp|svg)[^"]*"|(src|href)="data:[^"]*"/g, ''))
  .digest('hex').slice(0, 16);

/** One fingerprint for each slide, made from its content and the styles. */
export const deckStamps = () => Object.fromEntries(pitchSlides().map(({ num, html }) => [num, stampOf(html ?? problemMarkup())]));

/** The deck as published. `saved` slides still look like the page kept in the PDFs. */
export function publishedSlides() {
  const now = deckStamps();
  return pitchSlides().map(slide => ({ ...slide, saved: saved[slide.num] === now[slide.num] }));
}
