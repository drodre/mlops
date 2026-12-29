import { modules, questionBank, type Question, type Resource } from './data';
import type { GeneratedContent, GenerationFormat } from './types';
import { resourceModuleId } from './resourcePlacement';

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const words = (text: string) => normalize(text).match(/[a-z0-9]+/g) ?? [];
const stopWords = new Set(['como', 'para', 'sobre', 'con', 'por', 'una', 'uno', 'que', 'los', 'las', 'del', 'modelos', 'modelo', 'produccion', 'arquitectura']);

const categoryPatterns: [RegExp, string][] = [
  [/\b(llmops|observabilidad|langfuse|mlflow|promptfoo)\b/, 'LLMOps'],
  [/\b(onnx|tensorrt|edge|ota)\b/, 'Edge AI'],
  [/\b(seguridad|agentes?|finops|langgraph|mcp)\b/, 'Seguridad'],
  [/\b(kubernetes|mlops|kserve|despliegues?|canarios?)\b/, 'MLOps'],
  [/\b(rag|plataforma|aws|litellm|qdrant|pgvector)\b/, 'Plataforma'],
  [/\b(gpu|inferencia|vllm|llama|rendimiento|memoria|ttft)\b/, 'Inferencia'],
  [/\b(fundamentos|tokens?|tokenizadores?|transformers|arquitectura de (?:los )?modelos de lenguaje)\b/, 'Fundamentos'],
];

const categoryMatch = (topic: string) => modules.find((module) => normalize(module.title) === normalize(topic))?.category
  ?? categoryPatterns.find(([pattern]) => pattern.test(normalize(topic)))?.[1];
export const topicCategory = (topic: string) => categoryMatch(topic) ?? 'Fundamentos';

export function questionsForTopic(topic: string): Question[] {
  const category = categoryMatch(topic);
  if (!category) return questionBank;
  return [...questionBank.filter((question) => question.topic === category), ...questionBank.filter((question) => question.topic !== category)];
}

export function findResources(topic: string, resources: Resource[], practical: boolean) {
  const query = normalize(topic);
  const tokens = [...new Set(words(topic).filter((word) => word.length >= 2 && !stopWords.has(word)))];
  const group = modules.find((module) => [module.title, module.category].some((label) => normalize(label) === query));
  const architectureQuery = /^arquitectura de (?:los )?modelos de lenguaje$/.test(query);
  const architectureTopics = ['Arquitectura de modelos de lenguaje', 'Arquitectura Transformer', 'Autoatención causal', 'Tokens y contexto', 'Modelos densos y mezcla de expertos'];
  return resources.filter((resource) => resource.source !== 'Generado con Nexo' && (!practical || resource.reading || (resource.placement && resource.kind === 'Laboratorio')))
    .map((resource) => {
      const title = normalize(resource.title);
      const titleWords = new Set(words(title));
      const bodyWords = new Set(words(resource.description));
      const titleMatches = tokens.filter((word) => titleWords.has(word)).length;
      const bodyMatches = tokens.filter((word) => bodyWords.has(word)).length;
      const assigned = resourceModuleId(resource);
      const inGroup = group && (assigned != null ? assigned === group.id : resource.category === group.category);
      if (group) return { resource, relevant: Boolean(inGroup), score: resource.material ? 3 : resource.reading ? 2 : 1 };
      if (architectureQuery && !practical) {
        const rank = architectureTopics.indexOf(resource.title);
        return { resource, relevant: rank >= 0, score: architectureTopics.length - rank };
      }
      const minimum = Math.min(2, tokens.length);
      const phraseMatch = Boolean(query) && title.includes(query);
      return { resource, score: (title === query ? 40 : phraseMatch ? 12 : 0) + titleMatches * 4 + bodyMatches, relevant: phraseMatch || (minimum > 0 && (titleMatches >= minimum || bodyMatches === tokens.length)) };
    })
    .filter(({ relevant }) => relevant)
    .sort((a, b) => b.score - a.score)
    .map(({ resource }) => resource);
}

function excerpt(text: string, limit: number) {
  if (text.length <= limit) return text;
  const shortened = text.slice(0, limit);
  const lineEnd = shortened.lastIndexOf('\n');
  if (lineEnd > limit / 2) return `${shortened.slice(0, lineEnd).trimEnd()}\n\n…`;
  const sentenceEnd = shortened.lastIndexOf('. ');
  return sentenceEnd > limit / 2 ? shortened.slice(0, sentenceEnd + 1) : `${shortened.replace(/\s+\S*$/, '')}…`;
}

export function createGeneratedContent(topic: string, format: GenerationFormat, level: string, resources: Resource[]): GeneratedContent {
  const cleanTopic = topic.trim();
  const base: GeneratedContent = {
    id: `generated-${Date.now()}`, topic: cleanTopic, format, level, generatedBy: 'local',
    title: format === 'Resumen' ? `Resumen: ${cleanTopic}` : format === 'Test' ? `Test: ${cleanTopic}` : cleanTopic,
    intro: '', sections: [],
  };
  if (format === 'Test') {
    const category = categoryMatch(cleanTopic);
    const questions = (normalize(cleanTopic) === 'todos los temas' ? questionBank : questionBank.filter((question) => question.topic === category)).slice(0, 5);
    return { ...base, questions, intro: questions.length
      ? `Preguntas del banco incluido sobre ${category ?? 'varios temas'}, con corrección y explicación.`
      : 'No hay preguntas en el banco para este tema. Prueba con un módulo de la ruta o elige otro formato.' };
  }

  const matches = findResources(cleanTopic, resources, format === 'Laboratorio').slice(0, format === 'Resumen' ? 3 : 4);
  if (!matches.length) return { ...base, intro: format === 'Laboratorio'
    ? 'No encontré prácticas del catálogo para este tema. Prueba con el nombre de un recurso o de un módulo.'
    : 'No encontré material para este tema. Prueba con el nombre de un recurso de la biblioteca o importa un documento.' };

  const sources = matches.map(({ title, source, url }) => ({ title, source, url }));
  if (format === 'Laboratorio') return { ...base, sources, intro: 'Ejercicios de la biblioteca relacionados con el tema.',
    sections: matches.map((resource) => ({ heading: resource.title, body: resource.material ?? resource.description })) };
  if (format === 'Resumen') return { ...base, sources, intro: 'Selección breve de los materiales encontrados en la biblioteca.',
    sections: matches.map((resource) => ({ heading: resource.title, body: resource.reading ? `**Práctica:** ${resource.description}` : excerpt(resource.material ?? resource.description, 250) })) };
  return { ...base, sources, intro: 'Lecturas y prácticas seleccionadas de tu biblioteca para este tema.',
    sections: matches.map((resource) => ({ heading: resource.title, body: resource.reading ? `**Práctica:** ${resource.description}` : excerpt(resource.material ?? resource.description, level === 'Avanzado' ? 900 : 560) })) };
}
