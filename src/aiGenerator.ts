import type { Resource } from './data';
import { createGeneratedContent, findResources } from './contentGenerator';
import { generateWithStrata } from './strata';
import type { GeneratedContent, GenerationFormat } from './types';

export type AIGenerationResult = {
  content: GeneratedContent;
  source: 'strata' | 'local';
  error?: string;
};

function hasValidShape(content: GeneratedContent, format: GenerationFormat): boolean {
  return Boolean(
    content && typeof content.title === 'string' && typeof content.intro === 'string'
    && Array.isArray(content.sections) && Array.isArray(content.sources)
    && (format !== 'Test' || Array.isArray(content.questions)),
  );
}

/** Uses Strata when available and always keeps the local generator as a fallback. */
export async function generateWithAI(topic: string, format: GenerationFormat, level: string, resources: Resource[]): Promise<AIGenerationResult> {
  const cleanTopic = topic.trim();
  const localContent = () => createGeneratedContent(cleanTopic, format, level, resources);
  const matches = findResources(cleanTopic, resources, format === 'Laboratorio').slice(0, 4);
  const sources = matches.map((resource) => ({
    title: resource.title,
    source: resource.source,
    url: resource.url,
    excerpt: (resource.material ?? resource.description).trim().slice(0, 1200),
  })).filter((source) => source.excerpt);

  if (!sources.length) return { content: localContent(), source: 'local' };

  try {
    const generated = await generateWithStrata({ topic: cleanTopic, format, level, sources });
    if (!hasValidShape(generated, format)) throw new Error('La respuesta de Strata no tiene un formato válido.');
    return {
      content: {
        ...generated,
        id: `generated-${Date.now()}`,
        topic: cleanTopic,
        format,
        level,
        generatedBy: 'strata',
      },
      source: 'strata',
    };
  } catch (error) {
    return {
      content: localContent(),
      source: 'local',
      error: error instanceof Error ? error.message : 'Strata no está disponible. Se usó el generador local.',
    };
  }
}
