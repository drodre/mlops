import { useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { searchesWithStrata, useStrataStatus } from './strata';

export function StrataSearch({ libraryQuery }: { libraryQuery: string }) {
  const strata = useStrataStatus();
  const [topic, setTopic] = useState<string | null>(null);
  const [queries, setQueries] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const value = topic ?? libraryQuery;

  const suggest = async () => {
    if (!value.trim() || pending) return;
    setPending(true);
    setQueries([]);
    setError('');
    try { setQueries((await searchesWithStrata(value)).queries); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo consultar Strata.'); }
    finally { setPending(false); }
  };

  return <details className="strata-search">
    <summary><Sparkles size={16} aria-hidden="true" /> <strong>Buscar material con Strata</strong></summary>
    <p>El modelo propone consultas para encontrar documentación, cursos y prácticas. Tú eliges cuáles abrir; no realiza la búsqueda ni verifica resultados.</p>
    {!strata?.configured ? <p role="status">{strata ? 'Strata no está configurado. Consulta la sección de IA local del README.' : 'Comprobando configuración…'}</p> : <form onSubmit={(event) => { event.preventDefault(); void suggest(); }}>
      <label>Tema a investigar<input value={value} onChange={(event) => setTopic(event.target.value)} maxLength={240} placeholder="Ej. Medir la latencia de vLLM" /></label>
      <button className="button secondary" disabled={!value.trim() || pending}><Sparkles size={16} /> {pending ? 'Consultando…' : 'Sugerir búsquedas'}</button>
      <small>Modelo configurado: {strata.model}</small>
    </form>}
    {error && <p role="alert">{error}</p>}
    {queries.length > 0 && <ul aria-label="Búsquedas sugeridas">{queries.map((query) => <li key={query}>
      <a href={`https://www.google.com/search?${new URLSearchParams({ q: query })}`} target="_blank" rel="noreferrer">{query} <ExternalLink size={12} aria-hidden="true" /></a>
    </li>)}</ul>}
  </details>;
}
