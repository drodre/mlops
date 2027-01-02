# Exportar/Importar progreso de Nexo

Backup and restore of user progress as a downloadable JSON file. Non-destructive import (merge, never deletes current data). First feature of the approved 3-feature plan, followed by SRS and exam mode.

## Specs
- S1: "**Exportar/importar progreso** — JSON descargable con guardados, lecciones completadas y biblioteca." Approved by the user with: "Perfecto sigamos el orden que te he propuesto".
- S2: "Ahora todo vive en `localStorage` y se pierde al borrar el navegador: es el riesgo de datos más real del proyecto." Export must capture every persisted key: `nexo-completed-lessons`, `nexo-saved-resources`, `nexo-imported-resources` and — per L3 — the SRS review cards `nexo-srs-cards`.
- S3: Import is non-destructive: ids merge as a union, resources dedupe by id; current data is never removed. To restore a clean snapshot the user resets progress first (existing feature), then imports.
- S4: Invalid or unknown-version files are rejected with an error message and leave stored data and counters unchanged.

## Tasks
- T1 | S1, S2, S4 | inline TDD: `src/backup.ts` (`buildBackup`, `parseBackup`) + `tests/backup.test.ts` | commit: a51e7c6
- T2 | S1, S3 | inline: UI wiring — export button + import file input in `src/progress.tsx` / `src/App.tsx` + `tests/backupUi.test.tsx` | commit: a51e7c6
- T3 | S1 | inline: README section + full `npm test` run | commit: a51e7c6
- T4 | S2, S3, S4 | delegated TDD (gentle-ai-worker): backup v2 carries `srsCards`; parse accepts v1 (legacy, empty cards) and v2; import merges cards keeping the most advanced per question | commit: f20c72f

Slice boundary: this feature is one work unit (~350 authored lines) in commit a51e7c6. The branch diff vs origin/master also contains 4 earlier unpushed docs commits made before this feature; they are not part of it.

## Log
- L1: "Perfecto sigamos el orden que me has propuesto" — user approves the 3-feature plan (export/import progress, SRS, exam mode) in that order.
- L2: Verification — 8 new tests pass (5 module + 3 UI). Full `npm test` shows 4-5 failures that reproduce identically on the unmodified baseline (modal focus/reload tests fail under full-suite parallel load, pass in isolation); pre-existing flakiness, not caused by this feature. `npm run build` (tsc -b + vite) passes.
- L3: "vamos con las tarjetas SRS en el backup de JSON" — user requests that the SRS review cards join the backup file; S2 and T4 reopened accordingly.
- L-final: Feature delivered — merged to main (fast-forward) and pushed to origin/main as part of 400a79f..e506dab, per the user's instruction "fusionamos y pusheamos rama".
- L4: T4 verification — writer RED (7 failing) → GREEN (25/25 focused tests), parent independently re-ran the focused suite (25/25) and `npm run build`; native assess: risk medium, reviewDue false (under_budget), writer self-verification stands. Risk: none.
- L5: Native review for the post-T4 target (sha256:1549c3ad…, lineage review-eb3bc80e4558f59c) started and remains pending: the reviewer relay fails with the same deterministic provider defect (400 invalid_parameter_error, enable_thinking restricted to True, glm-5.3; new provider id chatcmpl-f612941e). No retry on identical bytes, per the review contract. The defect report is prepared but blocked on missing GitHub auth.
- L-entrega-t4: T4 delivered — merged to main (fast-forward) and pushed to origin/main as part of c6452ca..a51e4e4, per the user's instruction "fusiona y pushea a main".
