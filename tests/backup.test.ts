import { describe, expect, it } from 'vitest';
import { buildBackup, mergeBackupState, parseBackup, type Backup } from '../src/backup';
import { makeResource } from './helpers';

describe('backup', () => {
  it('captures completed lessons, saved ids and only imported resources', () => {
    const imported = makeResource({ id: 'generated-1', source: 'Generado con Nexo', imported: true });
    const base = makeResource({ id: 'base-1', imported: false });

    const backup = buildBackup(['base-1', 'base-1', 'base-2'], ['base-3', 'base-3'], [imported, base], '2025-01-01T00:00:00.000Z');

    expect(backup).toEqual({
      app: 'nexo',
      version: 1,
      exportedAt: '2025-01-01T00:00:00.000Z',
      completed: ['base-1', 'base-2'],
      saved: ['base-3'],
      resources: [imported],
    });
  });

  it('round-trips a built backup through parseBackup', () => {
    const imported = makeResource({ id: 'generated-1', imported: true });
    const backup = buildBackup(['base-1'], ['base-3'], [imported], '2025-01-01T00:00:00.000Z');

    expect(parseBackup(JSON.stringify(backup))).toEqual(backup);
  });

  it('rejects invalid JSON, non-objects, wrong app and unknown versions', () => {
    expect(parseBackup('{invalid')).toBeNull();
    expect(parseBackup('null')).toBeNull();
    expect(parseBackup('42')).toBeNull();
    expect(parseBackup(JSON.stringify({ app: 'otro', version: 1 }))).toBeNull();
    expect(parseBackup(JSON.stringify({ app: 'nexo', version: 2 }))).toBeNull();
  });

  it('rejects malformed fields and entries', () => {
    const base = { app: 'nexo', version: 1, exportedAt: '2025-01-01T00:00:00.000Z', completed: [], saved: [], resources: [] };
    expect(parseBackup(JSON.stringify({ ...base, completed: 'no-array' }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, completed: [1] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, saved: [null] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, resources: [{ id: 'incomplete' }] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...base, exportedAt: 42 }))).toBeNull();
  });

  it('merges a backup into current state without removing current data', () => {
    const currentResource = makeResource({ id: 'cur-1', title: 'Recurso actual', imported: true });
    const backupResource = makeResource({ id: 'bk-1', title: 'Recurso del backup', imported: true });
    const backup: Backup = {
      app: 'nexo',
      version: 1,
      exportedAt: '2025-01-01T00:00:00.000Z',
      completed: ['base-1', 'base-2'],
      saved: [],
      resources: [backupResource],
    };

    const merged = mergeBackupState({ completed: ['base-1'], saved: ['base-3'], resources: [currentResource] }, backup);

    expect(merged.completed).toEqual(['base-1', 'base-2']);
    expect(merged.saved).toEqual(['base-3']);
    expect(merged.resources.map((resource) => resource.id)).toEqual(['cur-1', 'bk-1']);
  });
});
