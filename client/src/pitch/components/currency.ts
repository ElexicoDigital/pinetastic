import { useEffect, useMemo, useState } from 'react';

export type Currency = 'USD' | 'INR';
type Rate = { rate: number; date: number };
/** Also the rate of the saved PDFs. */
export const fallbackRate: Rate = { rate: 92.31, date: Date.UTC(2026, 11, 18) };

/** What a slide opens in: rupees only when the round itself was entered in rupees. */
export const currencyOf = (html: string, chosen: Currency | null): Currency => chosen ?? (html.includes('data-own="INR"') ? 'INR' : 'USD');

/** Writes every amount of a slide in the chosen currency. */
export function inCurrency(html: string, chosen: Currency | null, fx: Rate): string {
  if (!html.includes('data-rupees') || typeof document === 'undefined') return html;
  const currency = currencyOf(html, chosen);
  const template = document.createElement('template');
  template.innerHTML = html;
  const root = template.content;
  const usd = currency === 'USD';
  const money = new Intl.NumberFormat(usd ? 'en-US' : 'en-IN', {
    style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: usd ? 0 : 2,
  });
  root.querySelectorAll<HTMLElement>('[data-rupees]').forEach(node => {
    // A figure with both amounts is fixed in each currency; with one, the rate gives the other.
    const { dollars, rupees } = node.dataset;
    const value = usd
      ? (dollars ? Number(dollars) : Number(rupees) / fx.rate)
      : (rupees ? Number(rupees) : Number(dollars) * fx.rate);
    if (node.hasAttribute('data-round')) {
      const unit = usd ? (value >= 1e6 ? 1e6 : 1e3) : (value >= 1e7 ? 1e7 : 1e5);
      const suffix = usd ? (unit === 1e6 ? 'M' : 'K') : (unit === 1e7 ? ' Cr' : ' L');
      node.textContent = (usd ? '$' : '\u20b9') + (value / unit).toLocaleString('en-US', {maximumFractionDigits: 2}) + suffix;
    } else if (usd && node.hasAttribute('data-unit-price')) {
      node.textContent = value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    } else if (!usd && node.hasAttribute('data-lakh')) {
      node.textContent = value >= 1e7 ? money.format(value / 1e7) + ' Cr' : value ? money.format(value / 1e5) + ' L' : money.format(0);
    } else if (!node.hasAttribute('data-market')) {
      node.textContent = money.format(value);
    } else if (!usd) {
      node.textContent = value < 1e7 ? money.format(value / 1e5) + ' L' : value >= 5e11 ? '\u20b9' + Number((value / 1e12).toPrecision(2)) + ' L Cr' : money.format(value >= 1e10 ? Math.round(value / 1e7) : value / 1e7) + ' Cr';
    } else {
      node.textContent = '$' + (value >= 1e9 ? (value/1e9).toFixed(1)+'B' : value >= 1e6 ? (value/1e6).toFixed(2)+'M' : (value/1e3).toFixed(value < 10000 ? 2 : 0)+'K');
    }
  });
  root.querySelectorAll<HTMLButtonElement>('[data-currency]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset['currency'] === currency));
  });
  const label = root.querySelector('[data-fx-label]');
  const day = new Date(fx.date).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  if (label) label.textContent = '$1 = \u20b9' + fx.rate.toFixed(2) + ' \u00b7 ' + day;
  return template.innerHTML;
}

/** The currency chosen on a slide and the latest rate. `convert` writes the slides in them. */
export function useCurrency() {
  const [currency, setCurrency] = useState<Currency | null>(null);
  const [fx, setFx] = useState(fallbackRate);
  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR', { signal: controller.signal, referrerPolicy: 'no-referrer' })
      .then(response => response.json())
      .then(data => {
        const rate = data.rates?.INR;
        const date = Date.parse(data.date);
        if (Number.isFinite(rate) && rate > 0 && date >= fallbackRate.date) setFx({rate, date});
      })
      .catch(() => { /* Keep the dated reference rate visible when offline. */ });
    return () => controller.abort();
  }, []);
  const convert = useMemo(() => {
    const done = new Map<string, string>();
    return <T extends { html: string | null }>(slides: T[]) => slides.map(slide => {
      if (slide.html === null) return slide;
      let html = done.get(slide.html);
      if (html === undefined) done.set(slide.html, html = inCurrency(slide.html, currency, fx));
      return html === slide.html ? slide : { ...slide, html };
    });
  }, [currency, fx]);
  return { currency, setCurrency, convert };
}
