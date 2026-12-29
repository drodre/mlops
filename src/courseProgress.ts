import { baseResources, modules, type Module } from './data';
import { resourceModuleId } from './resourcePlacement';

const progressKey = 'nexo-course-modules';
const completedKey = 'nexo-completed-lessons';
// Older versions saved this preset on first load, before any study activity.
const demoProgress: Record<string, number> = { fundamentos: 100, inferencia: 75, kubernetes: 50, plataforma: 25, llmops: 0, agentes: 0 };

function courseStorage(): Storage | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

function readList(storage: Storage | undefined, key: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(key) ?? 'null');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

/**
 * The route uses its base lessons as stable units of progress. Imported and
 * generated resources can be completed, but do not inflate the denominator.
 */
export function deriveCourseProgress(completed: string[]): Module[] {
  const completedIds = new Set(completed);
  return modules.map((module) => {
    const lessons = baseResources.filter((resource) => resourceModuleId(resource) === module.id);
    const done = lessons.filter((resource) => completedIds.has(resource.id)).length;
    const progress = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
    return { ...module, progress, status: progress === 100 ? 'Completado' : progress > 0 ? 'En curso' : 'Pendiente' };
  });
}

export function overallCourseProgress(completed: string[]): number {
  const completedIds = new Set(completed);
  const done = baseResources.filter((resource) => completedIds.has(resource.id)).length;
  return Math.round((done / baseResources.length) * 100);
}

export function loadCompletedLessons(storage = courseStorage()): string[] {
  const stored = readList(storage, completedKey).filter((item): item is string => typeof item === 'string');
  const storedModules = readList(storage, progressKey).filter((item): item is { id: string; progress: number } => {
    if (!item || typeof item !== 'object') return false;
    const entry = item as Partial<Module>;
    return typeof entry.id === 'string' && typeof entry.progress === 'number' && Number.isFinite(entry.progress);
  });
  const values = new Map(storedModules.map(({ id, progress }) => [id, progress]));
  const isLegacyDemo = modules.every(({ id }) => values.get(id) === demoProgress[id]);
  return [...new Set(stored.filter((id) => !isLegacyDemo || id !== 'base-1'))];
}

export function saveCompletedLessons(completed: string[], storage = courseStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(completedKey, JSON.stringify([...new Set(completed)]));
    // Progress is derived from completed lessons; discard the old stored values.
    storage.removeItem(progressKey);
    return true;
  } catch { return false; }
}
