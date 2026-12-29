import { BookOpen, Filter, Link2, Plus, Search, Upload, X } from 'lucide-react';
import { modules, type Resource } from './data';
import { resourceModuleId } from './resourcePlacement';
import { StrataSearch } from './StrataSearch';
import { EmptyState, ResourceCard } from './components';

const categories = ['Todas', 'Fundamentos', 'Inferencia', 'MLOps', 'Plataforma', 'LLMOps', 'Edge AI', 'Seguridad'];

export function LibraryPage({ resources, moduleId, onModuleId, query, onQuery, category, onCategory, saved, onSave, onOpen, onScan, onAddLink }: {
  resources: Resource[];
  moduleId: string;
  onModuleId: (value: string) => void;
  query: string;
  onQuery: (value: string) => void;
  category: string;
  onCategory: (value: string) => void;
  saved: string[];
  onSave: (id: string) => void;
  onOpen: (resource: Resource) => void;
  onScan: () => void;
  onAddLink: () => void;
}) {
  const filtered = resources.filter((resource) => {
    const matchesQuery = !query.trim() || `${resource.title} ${resource.description} ${resource.category} ${resource.source}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (!moduleId || resourceModuleId(resource) === moduleId) && (category === 'Todas' || resource.category === category);
  });
  return (
    <div className="page library-page">
      <div className="page-heading">
        <div><div className="eyebrow"><BookOpen size={14} /> TU BIBLIOTECA PERSONAL</div><h1>Todo lo que quieres aprender.</h1><p>Documentos, guías y laboratorios reunidos en un solo lugar.</p></div>
        <div className="heading-actions">
          <button className="button secondary" onClick={onAddLink}><Link2 size={16} /> Añadir enlace</button>
          <button className="button primary" onClick={onScan}><Upload size={16} /> Escanear documentos</button>
        </div>
      </div>
      <StrataSearch libraryQuery={query} />
      <div className="library-toolbar">
        <div className="library-search"><Search size={18} /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Buscar por tema, herramienta o documento..." />{query && <button onClick={() => onQuery('')} aria-label="Limpiar búsqueda"><X size={16} /></button>}</div>
        <div className="library-count"><strong>{filtered.length}</strong><span>recursos</span></div>
      </div>
      <label className="module-filter">Módulo <select value={moduleId} onChange={(event) => { onModuleId(event.target.value); onCategory('Todas'); }}><option value="">Todos los módulos</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}</select></label>
      <div className="category-filters"><Filter size={15} />{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => onCategory(item)}>{item}</button>)}</div>
      {filtered.length ? <div className="resource-grid">{filtered.map((resource) => <ResourceCard key={resource.id} resource={resource} saved={saved.includes(resource.id)} onSave={() => onSave(resource.id)} onOpen={() => onOpen(resource)} />)}</div> : <EmptyState title="No hay recursos por aquí" text="Prueba otra búsqueda o escanea un documento para añadir nuevas secciones." action={<button className="button primary" onClick={onScan}><Plus size={16} /> Añadir documento</button>} />}
      <div className="library-footer-note"><span className="local-dot" /> Biblioteca local · Tus documentos no salen de este navegador</div>
    </div>
  );
}
