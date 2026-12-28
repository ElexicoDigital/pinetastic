import type { MouseEventHandler } from 'react';
import Problem from './slides/Slide2';
import { withSheet } from './pages';
import { TextEdits } from './TextEdits';
import type { DeckSlide } from './useDrawn';
import type { Values } from './editModel';

type Props = {
  slide: DeckSlide; texts: Values['texts'];
  /** Draws the slide with this sheet open. */
  view?: number | null;
  onClick?: MouseEventHandler<HTMLElement>; onPoint?: MouseEventHandler<HTMLElement>;
};
const fill = { position: 'absolute', inset: 0 } as const;

export function Slide({ slide, texts, view = null, onClick, onPoint }: Props) {
  const html = slide.html !== null && view !== null ? withSheet(slide.html, slide.num, view) : slide.html;
  return (
    <article key={slide.num} onClick={onClick} onMouseMove={onPoint} onMouseLeave={onPoint}
      style={{ position: 'relative', width: 1280, height: 720, overflow: 'hidden', background: '#fff' }}>
      <TextEdits num={slide.num} texts={texts}>
        {/* The rotating photo grid needs a live React component. Other slides are
            static markup from the authenticated server renderer. */}
        {html === null ? <Problem /> : <div style={fill} dangerouslySetInnerHTML={{ __html: html }} />}
      </TextEdits>
    </article>
  );
}
