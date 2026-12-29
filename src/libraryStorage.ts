import type { Resource } from './data';

export const libraryStorageKey = 'nexo-imported-resources';
export const savedStorageKey = 'nexo-saved-resources';

function getStorage(): Storage | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

function readJson(storage: Storage | undefined, key: string): unknown {
  try { return JSON.parse(storage?.getItem(key) ?? 'null'); } catch { return null; }
}

export function isResource(value: unknown): value is Resource {
  if (!value || typeof value !== 'object') return false;
  const resource = value as Partial<Resource>;
  return ['id', 'title', 'description', 'category', 'source', 'kind']
    .every((field) => typeof resource[field as keyof Resource] === 'string');
}

export function loadLibraryResources(storage = getStorage()): Resource[] {
  const stored = readJson(storage, libraryStorageKey);
  return Array.isArray(stored) ? stored.filter(isResource) : [];
}

export function saveLibraryResources(resources: Resource[], storage = getStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(libraryStorageKey, JSON.stringify(resources.filter((resource) => resource.imported)));
    return true;
  } catch { return false; }
}

export function loadSavedResourceIds(storage = getStorage()): string[] {
  try {
    const raw = storage?.getItem(savedStorageKey);
    // Keep the original demo bookmark, but respect an explicitly empty saved list.
    if (raw === null) return ['base-3'];
    if (raw === undefined) return [];
    const stored: unknown = JSON.parse(raw);
    if (!Array.isArray(stored)) return [];
    return [...new Set(stored.filter((id): id is string => typeof id === 'string'))];
  } catch { return []; }
}

export function saveSavedResourceIds(ids: string[], storage = getStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(savedStorageKey, JSON.stringify([...new Set(ids)]));
    return true;
  } catch { return false; }
}
