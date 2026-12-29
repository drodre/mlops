import { describe, expect, it } from 'vitest';
import { baseResources, type Resource } from '../src/data';
import { mergeResources, moduleWeeks, resourceModuleId, suggestPlacement } from '../src/resourcePlacement';
import { makeResource } from './helpers';

const baseLesson = (id: string): Resource => {
  const resource = baseResources.find((item) => item.id === id);
  if (!resource) throw new Error(`Missing base lesson: ${id}`);
  return resource;
};

describe('resource placement', () => {
  it('uses explicit placement, reading module and category fallback in that order', () => {
    const lesson = baseLesson('base-3');
    expect(resourceModuleId(lesson)).toBe('inferencia');
    expect(resourceModuleId({ ...lesson, placement: { moduleId: 'kubernetes' } })).toBe('kubernetes');
    expect(resourceModuleId({ ...lesson, reading: { module: 'Fundamentos de IA', week: 1, language: 'es' } })).toBe('fundamentos');
    expect(resourceModuleId({ ...lesson, category: 'Edge AI' })).toBeUndefined();
  });

  it('suggests a module for unassigned resources', () => {
    const resource = makeResource({ title: 'Kubernetes y GPU', category: 'MLOps' });
    expect(suggestPlacement(resource).placement?.moduleId).toBe('kubernetes');
  });

  it('merges imported resources without losing the existing id', () => {
    const current = [makeResource({ id: 'base-1', title: 'Arquitectura', source: 'doc' })];
    const incoming = [{ ...current[0], description: 'Descripción actualizada' }];
    const merged = mergeResources(current, incoming);
    expect(merged).toHaveLength(1);
    expect(merged[0].id).toBe('base-1');
    expect(merged[0].description).toBe('Descripción actualizada');
    expect(merged[0].imported).toBe(true);
  });

  it('maps module ids to their four weeks', () => {
    expect(moduleWeeks('fundamentos')).toEqual([1, 2, 3, 4]);
    expect(moduleWeeks('unknown')).toEqual([]);
  });
});
