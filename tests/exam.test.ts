import { describe, expect, it } from 'vitest';
import { buildExamSession, examQuestionCount } from '../src/exam';
import { questionBank } from '../src/data';

describe('exam session', () => {
  it('draws the exam size without repeating questions', () => {
    const session = buildExamSession(questionBank);
    expect(session).toHaveLength(examQuestionCount);
    expect(new Set(session.map((question) => question.id)).size).toBe(examQuestionCount);
    for (const question of session) {
      expect(questionBank).toContainEqual(question);
    }
  });

  it('is deterministic with an injected rng', () => {
    const first = buildExamSession(questionBank, 5, () => 0);
    const second = buildExamSession(questionBank, 5, () => 0);
    expect(first).toEqual(second);
  });

  it('returns the whole pool when it is smaller than the requested count', () => {
    const pool = questionBank.slice(0, 3);
    expect(buildExamSession(pool, 10)).toHaveLength(3);
  });
});
