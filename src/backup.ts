import type { Resource } from './data';
import { isResource } from './libraryStorage';
import { mergeResources } from './resourcePlacement';
import { isCard, type SrsState } from './srs';

export const backupApp = 'nexo';
export const backupVersion = 2;
export const backupMediaType = 'application/json';

export interface Backup {
  app: 'nexo';
  version: number;
  exportedAt: string;
  completed: string[];
  saved: string[];
  resources: Resource[];
  srsCards: SrsState;
}

export interface BackupState {
  completed: string[];
  saved: string[];
  resources: Resource[];
  srsCards: SrsState;
}

/**
 * Captures every persisted user key (completed lessons, saved ids, the
 * personal library and the SRS review cards) into one serializable backup
 * object. Base resources are already part of the app catalog and are not
 * exported.
 */
export function buildBackup(
  completed: string[],
  saved: string[],
  resources: Resource[],
  srsCards: SrsState,
  exportedAt = new Date().toISOString(),
): Backup {
  return {
    app: backupApp,
    version: backupVersion,
    exportedAt,
    completed: [...new Set(completed)],
    saved: [...new Set(saved)],
    resources: resources.filter((resource) => resource.imported),
    srsCards: { ...srsCards },
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Strict backup validation: a file with the wrong app, an unknown version or
 * any malformed field is rejected whole instead of silently dropping entries.
 * Version 1 backups are accepted as legacy files and parse to no SRS cards.
 */
export function parseBackup(raw: string): Backup | null {
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return null; }
  if (!isPlainObject(parsed)) return null;
  const value = parsed;
  if (value.app !== backupApp) return null;
  if (typeof value.version !== 'number' || (value.version !== 1 && value.version !== backupVersion)) return null;
  const version = value.version;
  if (typeof value.exportedAt !== 'string' || !value.exportedAt.trim()) return null;
  if (!isStringArray(value.completed) || !isStringArray(value.saved)) return null;
  if (!Array.isArray(value.resources) || !value.resources.every(isResource)) return null;
  const srsCards: SrsState = {};
  if (version === backupVersion) {
    if (!isPlainObject(value.srsCards)) return null;
    for (const [id, card] of Object.entries(value.srsCards)) {
      if (!id || !isCard(card)) return null;
      srsCards[id] = { box: card.box, due: card.due };
    }
  }
  return {
    app: backupApp,
    version,
    exportedAt: value.exportedAt,
    completed: [...new Set(value.completed)],
    saved: [...new Set(value.saved)],
    resources: value.resources,
    srsCards,
  };
}

/**
 * Non-destructive import: ids merge as a union, resources dedupe by
 * source and title (the library merge rule) and SRS cards merge by question
 * id keeping the most advanced one (higher box, then earlier due). Current
 * data is never removed.
 */
export function mergeBackupState(current: BackupState, backup: Backup): BackupState {
  const srsCards: SrsState = { ...current.srsCards };
  for (const [id, incoming] of Object.entries(backup.srsCards)) {
    const existing = srsCards[id];
    if (!existing || incoming.box > existing.box || (incoming.box === existing.box && incoming.due < existing.due)) {
      srsCards[id] = { box: incoming.box, due: incoming.due };
    }
  }
  return {
    completed: [...new Set([...current.completed, ...backup.completed])],
    saved: [...new Set([...current.saved, ...backup.saved])],
    resources: mergeResources(current.resources, backup.resources),
    srsCards,
  };
}
