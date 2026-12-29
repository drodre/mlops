import { describe, expect, it } from 'vitest';
// @ts-expect-error JavaScript module without declarations
import { normalizeGeneratedContent } from '../strata-api.mjs';

const input = {
  topic: 'GPU y memoria',
  format: 'Lección',
  level: 'Intermedio',
  sources: [
    { index: 0, title: 'GPU y memoria', source: 'documento-local', url: 'https://example.com/gpu', excerpt: 'VRAM y rendimiento.' },
    { index: 1, title: 'Inferencia', source: 'catalogo', url: undefined, excerpt: 'TTFT y latencia.' },
  ],
};

describe('Strata generation validation', () => {
  it('rebuilds citations from supplied sources and ignores model URLs', () => {
    const result = normalizeGeneratedContent({
      title: 'GPU y memoria',
      intro: 'Introducción',
      sections: [{ heading: 'VRAM', body: 'Explicación' }],
      sourceIndexes: [0],
      sources: [{ title: 'URL inventada', url: 'https://invalid.example' }],
    }, input);
    expect(result.sources).toEqual([{ title: 'GPU y memoria', source: 'documento-local', url: 'https://example.com/gpu' }]);
    expect(result.sections).toHaveLength(1);
  });

  it('uses all supplied sources when sourceIndexes is omitted', () => {
    const result = normalizeGeneratedContent({
      title: 'Resumen', intro: 'Resumen', sections: [{ heading: 'Idea', body: 'Contenido' }],
    }, { ...input, format: 'Resumen' });
    expect(result.sources).toHaveLength(2);
  });

  it('rejects invalid test answers and empty sections', () => {
    expect(() => normalizeGeneratedContent({
      title: 'Test', intro: 'Test', sections: [], sourceIndexes: [0],
      questions: [{ question: 'Pregunta', options: ['a', 'b', 'c', 'd'], correct: 9, explanation: 'Explicación' }],
    }, { ...input, format: 'Test' })).toThrow();
    expect(() => normalizeGeneratedContent({
      title: 'Lección', intro: 'Lección', sections: [{ heading: '', body: '' }], sourceIndexes: [0],
    }, input)).toThrow();
  });
});
