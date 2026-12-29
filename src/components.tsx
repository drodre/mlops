import type { ReactNode, RefObject } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  BrainCircuit,
  ChevronRight,
  Clock3,
  Cpu,
  FileText,
  LayoutDashboard,
  Library,
  Menu,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type { Module, Resource } from './data';
import type { Page } from './types';

export const pageLabels: Record<Page, string> = {
  dashboard: 'Panel',
  library: 'Biblioteca',
  generate: 'Generar',
  practice: 'Practicar',
  progress: 'Mi progreso',
};

export function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark"><Sparkles size={20} /></div>
      <div className="brand-copy"><strong>nexo</strong><span>AI & MLOPS ACADEMY</span></div>
      <button className="sidebar-close icon-button" aria-label="Cerrar menú"><X size={19} /></button>
    </div>
  );
}

const navItems: { id: Page; label: string; icon: ReactNode }[] = [
  { id: 'dashboard', label: 'Panel', icon: <LayoutDashboard size={19} /> },
  { id: 'library', label: 'Biblioteca', icon: <Library size={19} /> },
  { id: 'generate', label: 'Generar contenido', icon: <Sparkles size={19} /> },
  { id: 'practice', label: 'Practicar', icon: <Target size={19} /> },
  { id: 'progress', label: 'Mi progreso', icon: <BarChart3 size={19} /> },
];

export function Sidebar({ page, onNavigate, open, onClose, progress }: {
  page: Page;
  onNavigate: (page: Page) => void;
  open: boolean;
  onClose: () => void;
  progress: number;
}) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div onClick={onClose}><Logo /></div>
      <div className="sidebar-section-label">TU ESPACIO</div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.id === 'generate' && <span className="nav-badge">AI</span>}
            {page === item.id && <ChevronRight className="nav-chevron" size={15} />}
          </button>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      <div className="route-card">
        <div className="route-card-top"><span className="route-dot" /> RUTA ACTIVA</div>
        <strong>AI Platform Engineer</strong>
        <p>De DevOps a operar IA en producción.</p>
        <div className="route-progress-label"><span>Progreso general</span><b>{progress}%</b></div>
        <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
        <button onClick={() => onNavigate('progress')}>Ver mi recorrido <ChevronRight size={14} /></button>
      </div>
      <div className="sidebar-user">
        <div className="avatar">DR</div>
        <div><strong>Dani Rodríguez</strong><span>Plan de 24 semanas</span></div>
        <span className="online-dot" />
      </div>
    </aside>
  );
}

export function Topbar({ page, query, onQuery, onSearch, onOpenResource, results, searchOpen, setSearchOpen, onMenu, searchRef }: {
  page: Page;
  query: string;
  onQuery: (value: string) => void;
  onSearch: () => void;
  onOpenResource: (resource: Resource) => void;
  results: Resource[];
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  onMenu: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
}) {
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Abrir menú"><Menu size={21} /></button>
      <div className="breadcrumb"><span>Mi espacio</span><ChevronRight size={14} /><strong>{pageLabels[page]}</strong></div>
      <div className="topbar-actions">
        <div className="global-search">
          <Search size={17} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => { onQuery(event.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
            onKeyDown={(event) => { if (event.key === 'Enter') onSearch(); }}
            placeholder="Busca recursos, temas..."
            aria-label="Buscar recursos"
          />
          <kbd>⌘ K</kbd>
          {searchOpen && query.trim() && (
            <div className="search-results">
              <div className="search-results-label">RESULTADOS RÁPIDOS</div>
              {results.length ? results.map((resource) => (
                <button key={resource.id} onMouseDown={(event) => event.preventDefault()} onClick={() => onOpenResource(resource)}>
                  <span className="result-icon"><FileText size={16} /></span>
                  <span><strong>{resource.title}</strong><small>{resource.category} · {resource.source}</small></span>
                  <ChevronRight size={15} />
                </button>
              )) : <div className="search-empty">No encontramos ese tema. Prueba con “GPU” o “Kubernetes”.</div>}
            </div>
          )}
        </div>
        <button className="icon-button notification-button" aria-label="Notificaciones"><span className="notification-dot" /><Bell size={17} /></button>
        <div className="topbar-avatar">DR</div>
      </div>
    </header>
  );
}

export function ModuleGlyph({ name, size = 21 }: { name: Module['icon']; size?: number }) {
  if (name === 'brain') return <BrainCircuit size={size} />;
  if (name === 'cpu') return <Cpu size={size} />;
  if (name === 'server') return <Server size={size} />;
  if (name === 'layers') return <BookOpen size={size} />;
  if (name === 'activity') return <BarChart3 size={size} />;
  return <ShieldCheck size={size} />;
}

export function ResourceIcon({ category, size = 20 }: { category: string; size?: number }) {
  if (category === 'Inferencia' || category === 'Edge AI') return <Cpu size={size} />;
  if (category === 'MLOps') return <Server size={size} />;
  if (category === 'Seguridad') return <ShieldCheck size={size} />;
  if (category === 'Fundamentos') return <BrainCircuit size={size} />;
  return <BookOpen size={size} />;
}

export function ResourceCard({ resource, saved, onSave, onOpen }: {
  resource: Resource;
  saved: boolean;
  onSave: () => void;
  onOpen: () => void;
}) {
  return (
    <article className="resource-card" onClick={onOpen}>
      <div className="resource-card-top">
        <span className={`resource-icon category-${resource.category.toLowerCase().replaceAll(' ', '-')}`}><ResourceIcon category={resource.category} /></span>
        <button className={`save-button ${saved ? 'saved' : ''}`} onClick={(event) => { event.stopPropagation(); onSave(); }} aria-label={`${saved ? 'Quitar de guardados' : 'Guardar'} ${resource.title}`} aria-pressed={saved}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="resource-category">{resource.category}<span>·</span>{resource.kind}</div>
      <h3><button type="button" className="resource-title-button" aria-label={`Abrir ${resource.title}`} onClick={(event) => { event.stopPropagation(); onOpen(); }}>{resource.title}</button></h3>
      <p>{resource.description}</p>
      <div className="resource-card-footer">
        {resource.reading ? <span>{resource.reading.language.toUpperCase()} · Con práctica</span> : resource.bibliography?.language ? <span>{resource.bibliography.language.toUpperCase()}</span> : resource.duration != null && <span><Clock3 size={14} />{resource.duration} min</span>}
        <span className="resource-source"><FileText size={13} />{resource.source.replace('.md', '')}</span>
      </div>
    </article>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-state-icon"><Search size={25} /></div><h3>{title}</h3><p>{text}</p>{action}</div>;
}
