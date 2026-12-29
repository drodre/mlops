import { describe, expect, it } from 'vitest';
import {
  libraryStorageKey,
  loadLibraryResources,
  loadSavedResourceIds,
  saveLibraryResources,
  saveSavedResourceIds,
  savedStorageKey,
} from '../src/libraryStorage';
import { createStorage, makeResource } from './helpers';

describe('library persistence', () => {
  it('stores only custom resources and reloads them', () => {
    const storage = createStorage();
    const generated = makeResource({ id: 'generated-1', source: 'Generado con Nexo', imported: true });
    const initial = makeResource({ id: 'initial-1', imported: false });

    expect(saveLibraryResources([generated, initial], storage)).toBe(true);
    expect(loadLibraryResources(storage)).toEqual([generated]);
  });

  it('ignores malformed stored resources', () => {
    const storage = createStorage();
    const valid = makeResource({ id: 'valid' });
    storage.setItem(libraryStorageKey, JSON.stringify([valid, { id: 'incomplete' }, null]));
    expect(loadLibraryResources(storage)).toEqual([valid]);
  });

  it('keeps an explicitly empty saved list and deduplicates ids', () => {
    const storage = createStorage();
    expect(loadSavedResourceIds(storage)).toEqual(['base-3']);

    expect(saveSavedResourceIds(['base-3', 'base-3'], storage)).toBe(true);
    expect(loadSavedResourceIds(storage)).toEqual(['base-3']);

    expect(saveSavedResourceIds([], storage)).toBe(true);
    expect(loadSavedResourceIds(storage)).toEqual([]);
  });

  it('handles invalid JSON without throwing', () => {
    const storage = createStorage({ [savedStorageKey]: '{invalid' });
    expect(loadSavedResourceIds(storage)).toEqual([]);
    expect(loadLibraryResources(storage)).toEqual([]);
  });
});
