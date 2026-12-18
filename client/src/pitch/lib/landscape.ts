import { useEffect, useState } from 'react';

// Phone (width 640px tak) ko sidha (portrait) pakda ho, tab investor layout ko 90 degree ghuma ke landscape banata hai.
// Tablet / desktop / phone landscape me kuch nahi badalta.
// 90 = layout ka upar wala hissa phone ke right side me; -90 = left side me. Jo phone ghumane me aasan lage wo rakho.
export const MOBILE_ROTATE: 90 | -90 = 90;

export const MOBILE_PORTRAIT_QUERY = '(max-width: 640px) and (orientation: portrait)';

export function useMobilePortrait() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_PORTRAIT_QUERY);
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return on;
}

// Ghumne ka transform. Ghumne ke baad box ki width = screen ki height, aur height = screen ki width.
const moveFallback = MOBILE_ROTATE === 90 ? 'translateX(100vw) rotate(90deg)' : 'translateY(100vh) rotate(-90deg)';
const moveModern = MOBILE_ROTATE === 90 ? 'translateX(100dvw) rotate(90deg)' : 'translateY(100dvh) rotate(-90deg)';

export const LANDSCAPE_CSS = `
.ir-landscape { display: contents; }
@media ${MOBILE_PORTRAIT_QUERY} {
  .ir-landscape {
    display: block; position: fixed; top: 0; left: 0; overflow: hidden;
    width: 100vh; height: 100vw;
    width: 100dvh; height: 100dvw;
    transform-origin: top left;
    transform: ${moveFallback};
    transform: ${moveModern};
  }
  /* .ir-shell ki height pehle screen ki height thi; ab ghumne wale dabbe ki height leti hai */
  .ir-landscape .ir-shell { height: 100%; }

  /* Landscape me height kam hoti hai, isliye upar-neeche ki patti chhoti */
  .ir-landscape .ir-top { padding: 6px 12px; }
  .ir-landscape .pd-topbar { padding: 4px 12px; min-height: 40px; flex-wrap: nowrap; }
  .ir-landscape .pd-title, .ir-landscape .pd-sep { display: block; }
  .ir-landscape .pd-strip { display: none; }
  .ir-landscape .pd-bottombar { padding: 4px 14px; }
  .ir-landscape .pd-arrow { height: 32px; }
  .ir-landscape .pd-fs>header, .ir-landscape .pd-grid>header { min-height: 36px; font-size: 14px; }
  .ir-landscape .pd-fs>footer { padding: 3px 14px; }
  .ir-landscape .pd-close { padding: 4px 12px; }

  /* Photo popup ki height screen ki jagah ghumne wale dabbe ke hisaab se */
  .ir-landscape img[style*="82vh"] { max-height: 82dvw !important; }
}
`;