import { describe, expect, it } from 'vitest';
import { buildBackup, mergeBackupState, parseBackup, type Backup } from '../src/backup';
import type { SrsState } from '../src/srs';
import { makeResource } from './helpers';

describe('backup', () => {
  it('captures completed lessons, saved ids, only imported resources and srs cards', () => {
    const imported = makeResource({ id: 'generated-1', source: 'Generado con Nexo', imported: true });
    const base = makeResource({ id: 'base-1', imported: false });
    const cards: SrsState = {
      'q-1': { box: 2, due: 1_700_000_000_000 },
      'q-2': { box: 5, due: 1_800_000_000_000 },
    };

    const backup = buildBackup(['base-1', 'base-1', 'base-2'], ['base-3', 'base-3'], [imported, base], cards, '2025-01-01T00:00:00.000Z');

    expect(backup).toEqual({
      app: 'nexo',
      version: 2,
      exportedAt: '2025-01-01T00:00:00.000Z',
      completed: ['base-1', 'base-2'],
      saved: ['base-3'],
      resources: [imported],
      srsCards: cards,
    });
  });

  it('round-trips a built v2 backup through parseBackup', () => {
    const imported = makeResource({ id: 'generated-1', imported: true });
    const cards: SrsState = { 'q-1': { box: 3, due: 1_700_000_000_000 } };
    const backup = buildBackup(['base-1'], ['base-3'], [imported], cards, '2025-01-01T00:00:00.000Z');

    expect(parseBackup(JSON.stringify(backup))).toEqual(backup);
  });

  it('accepts a legacy version 1 backup with an empty cards record', () => {
    const legacy = {
      app: 'nexo',
      version: 1,
      exportedAt: '2025-01-01T00:00:00.000Z',
      completed: ['base-1'],
      saved: ['base-3'],
      resources: [],
    };

    const parsed = parseBackup(JSON.stringify(legacy));

    expect(parsed).toEqual({ ...legacy, srsCards: {} });
  });

  it('rejects invalid JSON, non-objects, wrong app and unknown versions', () => {
    expect(parseBackup('{invalid')).toBeNull();
    expect(parseBackup('null')).toBeNull();
    expect(parseBackup('42')).toBeNull();
    expect(parseBackup(JSON.stringify({ app: 'otro', version: 1 }))).toBeNull();
    expect(parseBackup(JSON.stringify({ app: 'nexo', version: 3 }))).toBeNull();
  });

  it('rejects malformed fields and entries', () => {
    const base = { app: 'nexo', version: 2, exportedAt: '2025-01-01T00:00:00.000Z', completed: [], saved: [], resources: [], srsCards: {} };
    expect(parseBackup(JSON.stringify({ ...base, completed: 'no-array' }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, completed: [1] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, saved: [null] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, resources: [{ id: 'incomplete' }] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, exportedAt: 42 }))).toBeNull();
  });

  it('rejects malformed srsCards in a version 2 backup', () => {
    const base = { app: 'nexo', version: 2, exportedAt: '2025-01-01T00:00:00.000Z', completed: [], saved: [], resources: [] };
    expect(parseBackup(JSON.stringify(base))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: [] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: null }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: 'no' }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: { q1: { box: 9, due: 123 } } }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: { q1: { box: 2.5, due: 123 } } }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: { q1: { box: 1, due: 'x' } } }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: { q1: { box: 1 } } }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, srsCards: { q1: { box: 1, due: 123 }, q2: { box: 0, due: 123 } } }))).toBeNull();
  });

  it('merges a backup into current state without removing current data', () => {
    const currentResource = makeResource({ id: 'cur-1', title: 'Recurso actual', imported: true });
    const backupResource = makeResource({ id: 'bk-1', title: 'Recurso del backup', imported: true });
    const backup: Backup = {
      app: 'nexo',
      version: 2,
      exportedAt: '2025-01-01T00:00:00.000Z',
      completed: ['base-1', 'base-2'],
      saved: [],
      resources: [backupResource],
      srsCards: {},
    };

    const merged = mergeBackupState({ completed: ['base-1'], saved: ['base-3'], resources: [currentResource], srsCards: {} }, backup);

    expect(merged.completed).toEqual(['base-1', 'base-2']);
    expect(merged.saved).toEqual(['base-3']);
    expect(merged.resources.map((resource) => resource.id)).toEqual(['cur-1', 'bk-1']);
  });

  it('merges srs cards by question id keeping the most advanced one', () => {
    const currentCards: SrsState = {
      'q-current-only': { box: 1, due: 100 },
      'q-higher-current': { box: 4, due: 500 },
      'q-higher-backup': { box: 1, due: 100 },
      'q-tie-earlier-backup': { box: 3, due: 500 },
      'q-tie-earlier-current': { box: 3, due: 100 },
    };
    const backupCards: SrsState = {
      'q-higher-current': { box: 2, due: 50 },
      'q-higher-backup': { box: 4, due: 900 },
      'q-tie-earlier-backup': { box: 3, due: 200 },
      'q-tie-earlier-current': { box: 3, due: 400 },
      'q-backup-only': { box: 2, due: 200 },
    };
    const backup: Backup = {
      app: 'nexo',
      version: 2,
      exportedAt: '2025-01-01T00:00:00.000Z',
      completed: [],
      saved: [],
      resources: [],
      srsCards: backupCards,
    };

    const merged = mergeBackupState({ completed: [], saved: [], resources: [], srsCards: currentCards }, backup);

    expect(merged.srsCards).toEqual({
      'q-current-only': { box: 1, due: 100 },
      'q-higher-current': { box: 4, due: 500 },
      'q-higher-backup': { box: 4, due: 900 },
      'q-tie-earlier-backup': { box: 3, due: 200 },
      'q-tie-earlier-current': { box: 3, due: 100 },
      'q-backup-only': { box: 2, due: 200 },
    });
  });
});
