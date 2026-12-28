import { PineFrame } from './PineFrame';

export default function Slide1(words: { lead: string; tagline: string; bold: string }) {
  return <PineFrame words={words} />;
}
