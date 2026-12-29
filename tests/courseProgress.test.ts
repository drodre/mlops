import { describe, expect, it } from 'vitest';
import { baseResources, modules } from '../src/data';
import { deriveCourseProgress, loadCompletedLessons, overallCourseProgress, saveCompletedLessons } from '../src/courseProgress';
import { createStorage } from './helpers';

const progressFor = (completed: string[], moduleId: string) =>
  deriveCourseProgress(completed).find((module) => module.id === moduleId)?.progress;

describe('course progress', () => {
  it('starts at zero and reaches 100 with all base lessons', () => {
    expect(overallCourseProgress([])).toBe(0);
    expect(deriveCourseProgress([]).every((module) => module.progress === 0)).toBe(true);

    const completed = baseResources.map((resource) => resource.id);
    expect(overallCourseProgress(completed)).toBe(100);
    expect(deriveCourseProgress(completed).every((module) => module.progress === 100)).toBe(true);
  });

  it('updates the module that owns each base lesson', () => {
    expect(progressFor(['base-1'], 'fundamentos')).toBe(50);
    expect(overallCourseProgress(['base-1'])).toBe(10);

    // The imported expansion must not move this lesson to Fundamentos.
    expect(progressFor(['base-3'], 'inferencia')).toBe(50);
    expect(progressFor(['base-3'], 'fundamentos')).toBe(0);
  });

  it('counts complementary base lessons in the overall route', () => {
    expect(overallCourseProgress(['base-8'])).toBe(10);
    expect(deriveCourseProgress(['base-8']).every((module) => module.progress === 0)).toBe(true);
  });

  it('persists unique completed lessons and removes legacy module progress', () => {
    const storage = createStorage({ 'nexo-course-modules': JSON.stringify([{ id: 'fundamentos', progress: 100 }]) });
    expect(saveCompletedLessons(['base-1', 'base-1'], storage)).toBe(true);
    expect(loadCompletedLessons(storage)).toEqual(['base-1']);
    expect(storage.getItem('nexo-course-modules')).toBeNull();
  });

  it('migrates the old demo progress without keeping its demo completion', () => {
    const demo: Record<string, number> = { fundamentos: 100, inferencia: 75, kubernetes: 50, plataforma: 25, llmops: 0, agentes: 0 };
    const storage = createStorage({
      'nexo-course-modules': JSON.stringify(modules.map((module) => ({ id: module.id, progress: demo[module.id] }))),
      'nexo-completed-lessons': JSON.stringify(['base-1', 'base-2']),
    });
    expect(loadCompletedLessons(storage)).toEqual(['base-2']);
  });
});
