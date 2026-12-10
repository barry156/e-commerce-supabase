import type { Product } from '../types';
import { formatPrice } from '../pricing';

/**
 * Rule-based fallback for the shopping assistant, used when no OpenAI key is
 * configured (e.g. the public demo). Understands keywords and a price limit
 * such as "unter 100 €".
 */

const STOP_WORDS = new Set(
  'ich du sie wir ein eine einen einem der die das den dem und oder für fur mit ohne bis unter über ueber max maximal euro eur suche brauche möchte moechte will hätte haette gern gerne etwas was gibt es habt ihr zeig zeige mir bitte ein paar mal nach von zu im in am an auf'.split(' '),
);

const normalize = (s: string) => s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function parseBudget(message: string): number | undefined {
  const match = normalize(message).match(/(?:unter|bis|max(?:imal)?|weniger als|<)\s*(\d+(?:[.,]\d+)?)/);
  return match ? Number(match[1].replace(',', '.')) : undefined;
}

export function recommend(message: string, products: Product[], limit = 3): Product[] {
  const budget = parseBudget(message);
  const words = normalize(message)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const scored = products
    .filter((p) => (budget === undefined ? true : p.price <= budget))
    .map((p) => {
      const haystack = normalize(`${p.name} ${p.description ?? ''}`);
      const score = words.reduce((s, w) => s + (haystack.includes(w) ? 1 : haystack.includes(w.slice(0, 5)) ? 0.5 : 0), 0);
      return { p, score };
    });

  const matches = scored.filter((s) => s.score > 0);
  const pool = matches.length ? matches : words.length ? [] : scored;
  return pool
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    .slice(0, limit)
    .map((s) => s.p);
}

export function fallbackReply(message: string, products: Product[]): { reply: string; products: Product[] } {
  const found = recommend(message, products);
  const budget = parseBudget(message);
  if (!found.length) {
    return {
      reply: `Dazu habe ich leider nichts gefunden${budget ? ` unter ${formatPrice(budget)}` : ''}. Versuchen Sie es z. B. mit „Kopfhörer“, „Sport“ oder „Geschenk unter 100 €“.`,
      products: [],
    };
  }
  return {
    reply: `Das könnte passen${budget ? ` (bis ${formatPrice(budget)})` : ''}:`,
    products: found,
  };
}
