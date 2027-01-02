import type { Question } from './data';

export const srsStorageKey = 'nexo-srs-cards';

/** Review interval per box, in minutes: box 1..5. */
export const srsIntervals = [10, 24 * 60, 3 * 24 * 60, 7 * 24 * 60, 21 * 24 * 60] as const;

export const srsSessionSize = 5;

export interface SrsCard {
  box: number;
  due: number;
}

export type SrsState = Record<string, SrsCard>;

function storage(): Storage | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

/**
 * Leitner step: a correct answer promotes the card one box (topping at 5)
 * and a wrong one resets it to box 1; the card becomes due after the
 * interval of its new box.
 */
export function reviewQuestion(card: SrsCard | undefined, correct: boolean, now = Date.now()): SrsCard {
  const box = card ? (correct ? Math.min(5, card.box + 1) : 1) : 1;
  return { box, due: now + srsIntervals[box - 1] * 60_000 };
}

export function isDue(card: SrsCard | undefined, now = Date.now()): boolean {
  return !card || card.due <= now;
}

export function dueCount(cards: SrsState, now = Date.now()): number {
  return Object.values(cards).filter((card) => card.due <= now).length;
}

/**
 * Due cards first (most overdue first), then never-seen questions, then
 * future cards (closest due first), so a session is never empty while the
 * pool has questions.
 */
export function buildReviewSession(pool: Question[], cards: SrsState, now = Date.now(), size = srsSessionSize): Question[] {
  const due: Question[] = [];
  const unseen: Question[] = [];
  const future: Question[] = [];
  for (const item of pool) {
    const card = cards[item.id];
    if (!card) unseen.push(item);
    else if (card.due <= now) due.push(item);
    else future.push(item);
  }
  due.sort((a, b) => cards[a.id].due - cards[b.id].due);
  future.sort((a, b) => cards[a.id].due - cards[b.id].due);
  return [...due, ...unseen, ...future].slice(0, size);
}

export function isCard(value: unknown): value is SrsCard {
  if (!value || typeof value !== 'object') return false;
  const card = value as Partial<SrsCard>;
  return typeof card.box === 'number' && Number.isInteger(card.box) && card.box >= 1 && card.box <= 5
    && typeof card.due === 'number' && Number.isFinite(card.due);
}

export function loadSrsCards(store = storage()): SrsState {
  try {
    const parsed: unknown = JSON.parse(store?.getItem(srsStorageKey) ?? 'null');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cards: SrsState = {};
    for (const [id, card] of Object.entries(parsed)) {
      if (id && isCard(card)) cards[id] = card;
    }
    return cards;
  } catch { return {}; }
}

export function saveSrsCards(cards: SrsState, store = storage()): boolean {
  if (!store) return false;
  try {
    store.setItem(srsStorageKey, JSON.stringify(cards));
    return true;
  } catch { return false; }
}
