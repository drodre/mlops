# Modo examen cronometrado para Nexo

Timed mock exam: 10 random questions from the whole bank, 10-minute countdown, final grade. Third feature of the approved plan, after export/import progress and SRS.

## Specs
- S1: "**Modo examen simulado** — test cronometrado con N preguntas aleatorias de varios módulos y nota final, para autoevaluarte antes de \"cerrar\" un módulo." Approved by the user with: "Perfecto sigamos el orden que me has propuesto".
- S2: N = 10 questions drawn randomly from the whole question bank without repeats; a new exam draws a fresh random set.
- S3: The exam runs with a 10-minute countdown shown during the quiz; when it reaches zero the exam ends with the score accumulated so far.
- S4: The results screen marks the exam as passed at 60% or more ("Apto") and failed below it. Exam answers update SRS cards like any other quiz.

## Tasks
- T1 | S2 | inline TDD: `src/exam.ts` (`buildExamSession`, constants) + `tests/exam.test.ts` | commit: 30647ea
- T2 | S3, S4 | inline: App timer state + exam mode + `src/practice.tsx` (entry button, countdown, exam results) + `tests/examUi.test.tsx` | commit: 30647ea
- T3 | S1 | inline: README section + full suite + build | commit: 30647ea

Slice boundary: one work unit (~250 authored lines) in commit 30647ea, after the backup (1a188cf) and SRS (20411de) units.

## Log
- L1: "Perfecto sigamos el orden que me has propuesto" — user approves the 3-feature plan (export/import progress, SRS, exam mode) in that order.
- L2: Verification — 6 new tests pass (3 module + 3 UI, including timer expiry under fake timers and a full 10-answer exam). Full suite shows the same 5 pre-existing flaky failures as the unmodified baseline; `npm run build` passes.
- L-final: Feature delivered — merged to main (fast-forward) and pushed to origin/main as part of 400a79f..e506dab, per the user's instruction "fusionamos y pusheamos rama".
