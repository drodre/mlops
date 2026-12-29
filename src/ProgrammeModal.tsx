import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Download, ExternalLink, X } from 'lucide-react';
import type { Module, Resource } from './data';
import { getModuleLinks, moduleLinksMarkdown } from './moduleLinks';
import { programmes } from './programme';
import { moduleWeeks, resourceModuleId } from './resourcePlacement';
import { StudyMarkdown } from './StudyMarkdown';
import { TopicLinks } from './TopicLinks';
import { comparableTopic, weeklyTopics } from './weeklyTopics';
import { useModalFocus } from './useModalFocus';

export function ProgrammeModal({ module, resources, onClose, onLibrary }: { module: Module; resources: Resource[]; onClose: () => void; onLibrary: () => void }) {
  const [selected, setSelected] = useState<{ title: string; week: number } | null>(null);
  const modalRef = useModalFocus(onClose);
  const programme = programmes[module.id];
  const weeks = moduleWeeks(module.id);
  const linkGroups = getModuleLinks(module, resources);
  const linkCount = linkGroups.reduce((count, group) => count + group.links.length, 0);
  const weekBibliography = selected ? linkGroups.find((group) => group.week === selected.week)?.links.filter((resource) => resource.bibliography) ?? [] : [];
  const material = selected && resources.filter((resource) => comparableTopic(resource.title) === comparableTopic(selected.title));
  const match = material && (material.find((resource) => resourceModuleId(resource) === module.id && (resource.placement?.week ?? resource.reading?.week) === selected?.week) ?? material[0]);
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={modalRef} tabIndex={-1} className="modal programme-modal" role="dialog" aria-modal="true" aria-labelledby="programme-title">
        <div className="modal-header">
          <div><span className="modal-kicker">{selected ? `MÓDULO ${module.number} · SEMANA ${selected.week}` : `PROGRAMA · MÓDULO ${module.number} · ${module.weeks}`}</span><h2 id="programme-title">{selected?.title ?? module.title}</h2></div>
          <button autoFocus className="icon-button" onClick={onClose} aria-label="Cerrar programa"><X size={20} /></button>
        </div>
        {selected ? <div className="programme-body" key="topic">
          <button autoFocus className="button secondary" onClick={() => setSelected(null)}><ArrowLeft size={16} /> Volver al programa</button>
          {match ? <section>
            <h3>{match.reading ? 'Práctica del catálogo' : 'Material de estudio'}</h3>
            {match.material ? <StudyMarkdown text={match.material} /> : <p>{match.description}</p>}
          </section> : <p>Aún no hay una ficha en la biblioteca con este título. Puedes buscar lecturas y ejemplos para este tema.</p>}
          {weekBibliography.length > 0 && <section className="programme-links"><h3>Bibliografía de la semana</h3><ul>{weekBibliography.map((resource) => <li key={resource.id}><a href={resource.url} target="_blank" rel="noreferrer">{resource.title} <ExternalLink size={12} aria-hidden="true" /></a><p>{resource.bibliography?.note}</p></li>)}</ul></section>}
          <TopicLinks topic={selected.title} originalUrl={match ? match.url : undefined} />
        </div> : <div className="programme-body" key="programme">
          <section><h3>Objetivo del módulo</h3><p>{programme.objective}</p></section>
          <section><h3>Qué vas a estudiar</h3><ol className="programme-weeks">
            {programme.weeks.map(({ topic }, index) => {
              const week = weeks[index];
              return <li key={week} className="programme-week"><span>Semana {week}</span><div>
                <h4><button className="programme-topic-link" onClick={() => setSelected({ title: topic, week })}>{topic}</button></h4>
                <ul className="programme-week-topics">{weeklyTopics[week - 1].map((title) => <li key={title}><button className="programme-topic-link" onClick={() => setSelected({ title, week })}>{title}</button></li>)}</ul>
              </div></li>;
            })}
          </ol></section>
          <section><h3>Entrega para demostrar lo aprendido</h3><p>{programme.deliverable}</p></section>
          <details className="programme-links">
            <summary><strong>Enlaces de estudio</strong> · {linkCount} recursos</summary>
            {linkGroups.map(({ week, links }) => <section key={week ?? 'complementarias'}>
              <h4>{week == null ? 'Lecturas complementarias' : `Semana ${week} · ${programme.weeks[weeks.indexOf(week)].topic}`}</h4>
              <ul>{links.map((resource) => <li key={resource.id}>
                <a href={resource.url} target="_blank" rel="noreferrer">{resource.title} <ExternalLink size={12} aria-hidden="true" /></a>
                {(resource.bibliography?.language ?? resource.reading?.language) && <span> ({(resource.bibliography?.language ?? resource.reading?.language)?.toUpperCase()})</span>}
                {resource.bibliography && <p>{resource.bibliography.note}</p>}
                {resource.reading && <p><strong>Práctica:</strong> {resource.description}</p>}
              </li>)}</ul>
            </section>)}
            {linkCount > 0 ? <a className="button secondary" href={`data:text/markdown;charset=utf-8,${encodeURIComponent(moduleLinksMarkdown(module, linkGroups))}`} download={`nexo-enlaces-${module.id}.md`}><Download size={16} /> Descargar enlaces (.md)</a> : <p>Aún no hay enlaces asignados a este módulo.</p>}
          </details>
          <button className="button primary" onClick={onLibrary}><BookOpen size={16} /> Ver material del módulo <ArrowRight size={16} /></button>
        </div>}
      </div>
    </div>
  );
}
