import type { Resource } from '../src/data';

export function createStorage(initial: Record<string, string> = {}): Storage {
  const values = new Map<string, string>(Object.entries(initial));
  return {
    get length() { return values.size; },
    clear() { values.clear(); },
    getItem(key) { return values.has(key) ? values.get(key)! : null; },
    key(index) { return [...values.keys()][index] ?? null; },
    removeItem(key) { values.delete(key); },
    setItem(key, value) { values.set(key, String(value)); },
  };
}

export function makeResource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: 'resource',
    title: 'Recurso de prueba',
    description: 'Descripción de prueba',
    category: 'Fundamentos',
    source: 'test',
    kind: 'Lección',
    ...overrides,
  };
}
