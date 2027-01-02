# Repetición espaciada (SRS) para los tests de Nexo

Leitner-style review queue for the question bank: failed questions reappear sooner, well-answered ones wait longer. Second feature of the approved plan, after export/import progress.

## Specs
- S1: "**Repetición espaciada (SRS)** — cola de repaso tipo Leitner/Anki para las preguntas del banco: las que fallas reaparecen antes. Ahora los tests son de una sola pasada." Approved by the user with: "Perfecto sigamos el orden que me has propuesto".
- S2: Cards are keyed by the stable question `id`; answers in any quiz (topic test or review session) update the card. Correct: box +1 (max 5). Wrong: box 1. Intervals by box: 10 min, 1 día, 3 días, 7 días, 21 días.
- S3: The review session serves due cards first (most overdue first), then never-seen questions, then future cards (closest due first), capped at 5; it never returns an empty session while the bank has questions.
- S4: Cards persist in `localStorage` under `nexo-srs-cards`; malformed stored data is ignored, not thrown.

## Tasks
- T1 | S2, S3, S4 | inline TDD: `src/srs.ts` (`reviewQuestion`, `isDue`, `dueCount`, `buildReviewSession`, load/save) + `tests/srs.test.ts` | commit: 32ac420
- T2 | S1, S2 | inline: App wiring (card state, persistence, `checkAnswer` update, review mode) + `src/practice.tsx` "Repaso inteligente" entry + `tests/srsUi.test.tsx` | commit: 32ac420
- T3 | S1 | inline: README section + full suite + build | commit: 32ac420

Slice boundary: one work unit (~300 authored lines) in commit 32ac420, separate from the backup feature unit 1a188cf.

## Log
- L1: "Perfecto sigamos el orden que me has propuesto" — user approves the 3-feature plan (export/import progress, SRS, exam mode) in that order.
- L2: Verification — 12 new tests pass (8 module + 4 UI). Full suite shows the same 5 pre-existing flaky failures as the unmodified baseline (documented in odd/tasks/export-import-progress.md); all affected tests pass in isolation with these changes. `npm run build` passes.
- L3: Reset now also clears SRS cards (`nexo-srs-cards`); pinned by the 'clears review cards' UI test.
- L-final: Feature delivered — merged to main (fast-forward) and pushed to origin/main as part of 400a79f..e506dab, per the user's instruction "fusionamos y pusheamos rama".
