import type { Resource } from './data';
import { isResource } from './libraryStorage';
import { mergeResources } from './resourcePlacement';

export const backupApp = 'nexo';
export const backupVersion = 1;
export const backupMediaType = 'application/json';

export interface Backup {
  app: 'nexo';
  version: number;
  exportedAt: string;
  completed: string[];
  saved: string[];
  resources: Resource[];
}

export interface BackupState {
  completed: string[];
  saved: string[];
  resources: Resource[];
}

/**
 * Captures every persisted user key (completed lessons, saved ids and the
 * personal library) into one serializable backup object. Base resources are
 * already part of the app catalog and are not exported.
 */
export function buildBackup(completed: string[], saved: string[], resources: Resource[], exportedAt = new Date().toISOString()): Backup {
  return {
    app: backupApp,
    version: backupVersion,
    exportedAt,
    completed: [...new Set(completed)],
    saved: [...new Set(saved)],
    resources: resources.filter((resource) => resource.imported),
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

/**
 * Strict backup validation: a file with the wrong app, an unknown version or
 * any malformed field is rejected whole instead of silently dropping entries.
 */
export function parseBackup(raw: string): Backup | null {
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return null; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const value = parsed as Record<string, unknown>;
  if (value.app !== backupApp || value.version !== backupVersion) return null;
  if (typeof value.exportedAt !== 'string' || !value.exportedAt.trim()) return null;
  if (!isStringArray(value.completed) || !isStringArray(value.saved)) return null;
  if (!Array.isArray(value.resources) || !value.resources.every(isResource)) return null;
  return {
    app: backupApp,
    version: backupVersion,
    exportedAt: value.exportedAt,
    completed: [...new Set(value.completed)],
    saved: [...new Set(value.saved)],
    resources: value.resources,
  };
}

/**
 * Non-destructive import: ids merge as a union and resources dedupe by
 * source and title (the library merge rule); current data is never removed.
 */
export function mergeBackupState(current: BackupState, backup: Backup): BackupState {
  return {
    completed: [...new Set([...current.completed, ...backup.completed])],
    saved: [...new Set([...current.saved, ...backup.saved])],
    resources: mergeResources(current.resources, backup.resources),
  };
}
