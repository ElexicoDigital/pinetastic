import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Values } from './editModel';

// Lets the editor change any words on a slide without a field for each of them in code.
// One "run" is the text between two tags. A change is stored under the run's original words, so
// it follows those words wherever the slide shows them, and it steps aside when a calculation
// produces a new figure.
type Run = { nodes: Text[]; parent: HTMLElement | SVGElement };
const originals = new WeakMap<Text, { was: string; now: string }>();
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

const SHEET = 'details[open] > [role=dialog], details[open] > .nf-report';
// Words that belong to the controls, not to the slide.
const CONTROLS = 'style, script, title, .rev-switch, .ue-nav, .nf-zoom, [data-fx-label]';
function runsIn(from: Element, wanted: (parent: Element) => boolean): Run[] {
  const runs: Run[] = [];
  const walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT, node =>
    node.parentElement && !node.parentElement.closest(CONTROLS) && wanted(node.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT);
  let node: Text | null;
  while ((node = walk.nextNode() as Text | null)) {
    const last = runs.at(-1);
    if (last && node.previousSibling === last.nodes.at(-1)) last.nodes.push(node);
    else runs.push({ nodes: [node], parent: node.parentElement! });
  }
  return runs;
}
const inClosed = (el: Element) => !!el.closest('details:not([open]) > :not(summary)');
/** The words that can be read now. An open sheet covers the slide under it. */
export const textRuns = (root: Element): Run[] => runsIn(root.querySelector(SHEET) ?? root, el => !inClosed(el));
/** The words as they were drawn, before any change. */
export const originalText = ({ nodes }: Run) => clean(nodes.map(n => {
  const known = originals.get(n);
  return known && known.now === n.nodeValue ? known.was : n.nodeValue ?? '';
}).join(''));

export const changedText = (texts: Values['texts'], num: number, was: string) => texts[num]?.[was] ?? texts['all']?.[was];

const boxOf = ({ nodes }: Run) => {
  const range = document.createRange();
  range.setStartBefore(nodes[0]!); range.setEndAfter(nodes.at(-1)!);
  return range.getBoundingClientRect();
};
const meet = (a: DOMRect, b: DOMRect, slack: number) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > slack && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > slack;

function write(run: Run, text: string) {
  // A detail that was asked for in red is no longer missing.
  run.parent.closest('.rf-add')?.toggleAttribute('data-filled', true);
  run.nodes.forEach((n, i) => {
    const known = originals.get(n), was = known && known.now === n.nodeValue ? known.was : n.nodeValue ?? '';
    const now = i ? '' : text;
    originals.set(n, { was, now });
    if (n.nodeValue !== now) n.nodeValue = now;
  });
}
function putBack(run: Run) {
  run.parent.closest('.rf-add')?.removeAttribute('data-filled');
  for (const n of run.nodes) {
    const known = originals.get(n);
    if (!known) continue;
    originals.delete(n);
    if (known.now === n.nodeValue && known.was !== known.now) n.nodeValue = known.was;
  }
}

/** Room for longer words: the slide, or the card that would cut them off, with the margin they had on the left. */
function room(run: Run, root: Element, slide: DOMRect, before: DOMRect, scale: number) {
  let left = slide.left + 40 * scale, right = slide.right - 40 * scale;
  for (let el: Element | null = run.parent; el && el !== root; el = el.parentElement) {
    if (el instanceof SVGElement || getComputedStyle(el).overflowX === 'visible') continue;
    const box = el.getBoundingClientRect(), margin = Math.min(40 * scale, Math.max(0, before.left - box.left));
    left = Math.max(left, box.left + margin); right = Math.min(right, box.right - margin);
  }
  return { left: Math.min(before.left, left), right: Math.max(before.right, right) };
}

/** Longer words shrink until they take no more lines, stay in their card, touch no other words and move nothing around them. */
function fit(run: Run, root: Element, all: Run[], slide: DOMRect, before: DOMRect, wereTouching: Set<Run>, places: Map<Run, DOMRect>) {
  const { parent } = run, scale = slide.width / 1280, size = parseFloat(getComputedStyle(parent).fontSize);
  const others = all.filter(o => o !== run && !wereTouching.has(o)), edge = room(run, root, slide, before, scale);
  // Words in the same heading or label may move along.
  const family = parent.parentElement ?? parent;
  const fits = () => {
    const box = boxOf(run);
    return box.height <= before.height + 3 * scale && box.right <= edge.right + scale && box.left >= edge.left - scale && !others.some(o => {
      const now = boxOf(o), was = places.get(o)!;
      return meet(new DOMRect(box.x - 8 * scale, box.y, box.width + 16 * scale, box.height), now, 2 * scale)
        || (!family.contains(o.parent) && Math.abs(now.x - was.x) + Math.abs(now.y - was.y) > 3 * scale);
    });
  };
  let k = 1;
  for (; k > .6 && !fits(); k -= .04) parent.style.fontSize = `${(size * (k - .04)).toFixed(2)}px`;
  // The editor asks for shorter words when these are getting hard to read.
  if (k < .75) parent.setAttribute('data-tight', '');
}

function apply(root: HTMLElement, num: number, texts: Values['texts']) {
  const slide = root.getBoundingClientRect(), sheet = root.querySelector(SHEET);
  const sized = root.querySelectorAll<HTMLElement>('[data-fitted]');
  sized.forEach(el => { el.style.fontSize = el.dataset['fitted']!; delete el.dataset['fitted']; el.removeAttribute('data-tight'); });
  // Words can only touch others of the same layer: the open sheet, or the slide under it.
  applyTo(root, num, texts, slide, sheet ? runsIn(sheet, () => true) : []);
  applyTo(root, num, texts, slide, runsIn(root, el => !inClosed(el) && !sheet?.contains(el)));
  // A closed sheet has no size. Its words are fitted once it opens.
  applyTo(root, num, texts, new DOMRect(), runsIn(root, inClosed));
}
function applyTo(root: HTMLElement, num: number, texts: Values['texts'], slide: DOMRect, runs: Run[]) {
  runs.forEach(run => { if (run.nodes.some(n => originals.has(n)) && changedText(texts, num, originalText(run)) === undefined) putBack(run); });
  for (const run of runs) {
    const was = originalText(run), text = was ? changedText(texts, num, was) : undefined;
    if (text === undefined) continue;
    if (!slide.width) { write(run, text); continue; }
    putBack(run);
    const places = new Map(runs.map(o => [o, boxOf(o)])), before = places.get(run)!;
    const touching = new Set(runs.filter(o => o !== run && meet(before, places.get(o)!, 2)));
    // Keep the space beside a neighbouring tag, as in "The Solar <em>Efficiency Gap</em>".
    const raw = run.nodes.map(n => n.nodeValue ?? '').join('');
    write(run, (/^\s/.test(raw) ? ' ' : '') + text + (/\s$/.test(raw) ? ' ' : ''));
    const own = run.parent.style.fontSize;
    fit(run, root, runs, slide, before, touching, places);
    if (run.parent.style.fontSize !== own) run.parent.dataset['fitted'] = own;
  }
}

/** Wraps one slide and keeps its changed words in place while the slide is drawn again or a sheet opens. */
export function TextEdits({ num, texts, children }: { num: number; texts: Values['texts']; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const active = !!(texts[num] || texts['all']);
  const used = useRef(false);
  useLayoutEffect(() => {
    const el = root.current!;
    if (!active && !used.current) return;
    used.current = true;
    let live = true;
    const watch = new MutationObserver(() => run());
    const run = () => {
      // The fonts may be ready after this slide has moved on. Two sets of words would then undo each other for ever.
      if (!live) return;
      watch.disconnect();
      apply(el, num, texts);
      if (active) watch.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['open'] });
    };
    run();
    // The export copy has no size until it is shown.
    let width = el.clientWidth;
    const size = new ResizeObserver(() => { if (el.clientWidth !== width) { width = el.clientWidth; run(); } });
    if (active) { size.observe(el); void document.fonts.ready.then(() => { if (el.isConnected) run(); }); }
    return () => { live = false; watch.disconnect(); size.disconnect(); };
  }, [num, texts, active]);
  return <div ref={root} style={{ position: 'absolute', inset: 0 }}>{children}</div>;
}
