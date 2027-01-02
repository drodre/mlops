import { describe, expect, it } from 'vitest';
import {
  buildReviewSession,
  dueCount,
  isDue,
  loadSrsCards,
  reviewQuestion,
  saveSrsCards,
  srsIntervals,
  srsStorageKey,
  type SrsCard,
} from '../src/srs';
import { questionBank, type Question } from '../src/data';
import { createStorage } from './helpers';

const MINUTE = 60_000;
const now = 1_700_000_000_000;
const question = (id: string): Question => {
  const found = questionBank.find((item) => item.id === id) ?? questionBank[0];
  return { ...found, id };
};

describe('srs review', () => {
  it('promotes a correct answer one box and schedules the next interval', () => {
    const card: SrsCard = { box: 1, due: now - MINUTE };
    expect(reviewQuestion(card, true, now)).toEqual({ box: 2, due: now + srsIntervals[1] * MINUTE });
  });

  it('keeps the top box on a correct answer and resets to box 1 on a wrong one', () => {
    expect(reviewQuestion({ box: 5, due: now }, true, now).box).toBe(5);
    const failed = reviewQuestion({ box: 4, due: now }, false, now);
    expect(failed.box).toBe(1);
    expect(failed.due).toBe(now + srsIntervals[0] * MINUTE);
  });

  it('treats a first answer as box 1', () => {
    expect(reviewQuestion(undefined, true, now)).toEqual({ box: 1, due: now + srsIntervals[0] * MINUTE });
  });

  it('knows which cards are due', () => {
    expect(isDue(undefined, now)).toBe(true);
    expect(isDue({ box: 1, due: now }, now)).toBe(true);
    expect(isDue({ box: 1, due: now + 1 }, now)).toBe(false);
  });

  it('counts only due cards', () => {
    const cards: Record<string, SrsCard> = {
      q1: { box: 1, due: now - 1 },
      q2: { box: 3, due: now + MINUTE },
    };
    expect(dueCount(cards, now)).toBe(1);
  });

  it('serves due cards first, then unseen, then future cards', () => {
    const dueOld: SrsCard = { box: 1, due: now - 2 * MINUTE };
    const dueNew: SrsCard = { box: 2, due: now - MINUTE };
    const futureClose: SrsCard = { box: 3, due: now + MINUTE };
    const futureFar: SrsCard = { box: 4, due: now + 2 * MINUTE };
    const cards: Record<string, SrsCard> = {
      'q-due-old': dueOld,
      'q-due-new': dueNew,
      'q-future-close': futureClose,
      'q-future-far': futureFar,
    };
    const pool = ['q-unseen-1', 'q-unseen-2', 'q-future-close', 'q-due-new', 'q-due-old', 'q-future-far'].map(question);

    expect(buildReviewSession(pool, cards, now, 5).map((item) => item.id))
      .toEqual(['q-due-old', 'q-due-new', 'q-unseen-1', 'q-unseen-2', 'q-future-close']);
    expect(buildReviewSession(pool, cards, now, 2).map((item) => item.id)).toEqual(['q-due-old', 'q-due-new']);
  });

  it('returns an empty session when there are no questions', () => {
    expect(buildReviewSession([], {}, now, 5)).toEqual([]);
  });

  it('persists cards and ignores malformed stored data', () => {
    const storage = createStorage();
    const cards: Record<string, SrsCard> = { q1: { box: 2, due: 123 } };
    expect(saveSrsCards(cards, storage)).toBe(true);
    expect(loadSrsCards(storage)).toEqual(cards);

    const broken = createStorage({ [srsStorageKey]: '{invalid' });
    expect(loadSrsCards(broken)).toEqual({});

    const malformed = createStorage({ [srsStorageKey]: JSON.stringify({ q1: { box: 9, due: 'x' }, q2: { box: 1 } }) });
    expect(loadSrsCards(malformed)).toEqual({});
  });
});
