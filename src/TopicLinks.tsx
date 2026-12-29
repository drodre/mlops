import { ExternalLink, Search } from 'lucide-react';
import catalog from '../Nexo-recursos.json';

type StudyLink = { title: string; url: string; language?: string };
const architectureLinks = catalog.filter((entry) => ['nexo-1', 'nexo-2', 'nexo-3'].includes(entry.id))
  .map(({ titulo, url, idioma }) => ({ title: titulo, url, language: idioma }));

const topicReferences: Record<string, StudyLink[]> = {
  'arquitectura de modelos de lenguaje': architectureLinks,
  'tokens y contexto': architectureLinks.filter((entry) => entry.title === 'Tokenizadores'),
  'arquitectura transformer': architectureLinks.filter((entry) => entry.title !== 'Tokenizadores'),
  'autoatencion causal': [{ title: 'Atención y Transformers · Google ML Crash Course', url: 'https://developers.google.com/machine-learning/crash-course/llm/transformers', language: 'en' }],
};

export function topicLinks(topic: string, originalUrl?: string) {
  const key = topic.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase().replace(/^arquitectura de los modelos/, 'arquitectura de modelos');
  const references = (topicReferences[key] ?? []).filter((link) => link.url !== originalUrl);
  if (originalUrl && /^https?:\/\//i.test(originalUrl)) references.unshift({ title: 'Documentación original', url: originalUrl });
  return {
    references,
    searches: [
      { title: 'Buscar documentación', url: `https://www.google.com/search?${new URLSearchParams({ q: `${topic} documentación tutorial` })}` },
      { title: 'Buscar ejemplos en GitHub', url: `https://github.com/search?${new URLSearchParams({ q: topic, type: 'repositories' })}` },
    ],
  };
}

export function TopicLinks({ topic, originalUrl }: { topic: string; originalUrl?: string }) {
  const { references, searches } = topicLinks(topic, originalUrl);
  return <section className="topic-links" aria-label={`Enlaces de estudio: ${topic}`}>
    <h4>Para profundizar</h4>
    {references.length > 0 && <ul className="topic-references">{references.map((link) => <li key={link.url}>
      <a href={link.url} target="_blank" rel="noreferrer">{link.title} <ExternalLink size={12} aria-hidden="true" /></a>{link.language && <span> · {link.language.toUpperCase()}</span>}
    </li>)}</ul>}
    <div className="topic-searches">{searches.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer"><Search size={13} aria-hidden="true" />{link.title}</a>)}</div>
  </section>;
}
