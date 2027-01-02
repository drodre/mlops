import type { Question } from './data';

export const examQuestionCount = 10;
export const examDurationSeconds = 600;
export const examPassPercentage = 60;

/** Random exam draw: Fisher-Yates over the whole bank, no repeats. */
export function buildExamSession(bank: Question[], count = examQuestionCount, rng: () => number = Math.random): Question[] {
  const pool = [...bank];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
