import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Clock3, Play, Sparkles, Target, Upload } from 'lucide-react';
import type { Module, Resource } from './data';
import { ModuleGlyph, ResourceIcon } from './components';
import type { Page } from './types';

export function Dashboard({ resources, courseModules, overallProgress, completedLessons, savedCount, onNavigate, onOpenResource, onStartQuiz, onScan, onGenerateTopic, onOpenProgramme }: {
  resources: Resource[];
  courseModules: Module[];
  overallProgress: number;
  completedLessons: number;
  savedCount: number;
  onNavigate: (page: Page) => void;
  onOpenResource: (resource: Resource) => void;
  onStartQuiz: () => void;
  onScan: () => void;
  onGenerateTopic: (topic: string) => void;
  onOpenProgramme: (module: Module) => void;
}) {
  const currentModule = courseModules.find((module) => module.progress < 100) ?? courseModules[courseModules.length - 1];
  const activeModules = courseModules.filter((module) => module.progress > 0 && module.progress < 100).length;
  const featured = resources.filter((resource) => resource.id.startsWith('base-')).slice(2, 5);
  return (
    <div className="page dashboard-page">
      <div className="page-heading dashboard-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> RUTA ACTIVA · AI PLATFORM ENGINEER</div>
          <h1>Haz que la teoría <span>funcione.</span></h1>
          <p>Tu próximo paso para convertir experiencia DevOps en operación de IA.</p>
        </div>
        <div className="heading-actions">
          <button className="button secondary" onClick={onScan}><Upload size={16} /> Escanear documentos</button>
          <button className="button primary" onClick={() => onGenerateTopic('GPU, memoria y rendimiento')}><Sparkles size={16} /> Generar contenido</button>
        </div>
      </div>

      <section className="stats-grid" aria-label="Resumen del aprendizaje">
        <div className="stat-card"><div className="stat-icon purple"><BookOpen size={19} /></div><div><strong>24</strong><span>semanas de ruta</span></div><small>6 meses</small></div>
        <div className="stat-card"><div className="stat-icon blue"><Target size={19} /></div><div><strong>6</strong><span>módulos</span></div><small>{activeModules} en curso</small></div>
        <div className="stat-card"><div className="stat-icon green"><CheckCircle2 size={19} /></div><div><strong>{overallProgress}%</strong><span>completado</span></div><small>{overallProgress === 0 ? 'Listo para empezar' : 'Progreso real'}</small></div>
        <div className="stat-card"><div className="stat-icon orange"><Clock3 size={19} /></div><div><strong>{completedLessons}</strong><span>lecciones completadas</span></div><small>{savedCount} guardados</small></div>
      </section>

      <section className="dashboard-hero-grid">
        <div className="continue-card">
          <div className="continue-card-top"><span className="pill light-pill">{overallProgress === 0 ? 'EMPIEZA AQUÍ' : 'CONTINÚA AQUÍ'}</span><span>MÓDULO {currentModule.number} DE 06</span></div>
          <div className="continue-card-body">
            <div className="continue-copy">
              <span className="module-kicker">MÓDULO {currentModule.number} · {currentModule.category.toUpperCase()}</span>
              <h2>{currentModule.title}</h2>
              <p>{currentModule.description}</p>
              <div className="continue-progress"><div className="progress-track"><span style={{ width: `${currentModule.progress}%` }} /></div><b>{currentModule.progress}%</b></div>
              <button className="button light-button" onClick={() => onOpenProgramme(currentModule)}>Ver programa del módulo <ArrowRight size={16} /></button>
            </div>
            <div className="hero-visual" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-cpu"><CpuVisual /></div><span className="visual-tag tag-one">TTFT</span><span className="visual-tag tag-two">GPU</span><span className="visual-tag tag-three">p95</span></div>
          </div>
        </div>
        <div className="week-card">
          <div className="card-title-row"><div><span className="section-kicker">TU RITMO</span><h3>Tu biblioteca</h3></div><span className="week-badge">{savedCount} guardados</span></div>
          <p className="muted">Marca lecciones como completadas desde la biblioteca y sigue avanzando a tu ritmo.</p>
          <div className="week-footer"><span className="local-dot" /><strong>{completedLessons} lecciones completadas</strong><span>·</span><span>Progreso sincronizado</span></div>
          <button className="button secondary full-width" onClick={() => onNavigate('library')}>Abrir mi biblioteca</button>
        </div>
      </section>

      <div className="dashboard-lower-grid">
        <section className="route-section">
          <div className="section-heading"><div><span className="section-kicker">TU RECORRIDO</span><h2>Explora tu ruta</h2></div><button onClick={() => onNavigate('progress')}>Ver progreso <ArrowUpRight size={15} /></button></div>
          <div className="module-grid">
            {courseModules.map((module) => (
              <button className={`module-card module-${module.id}`} key={module.id} onClick={() => onOpenProgramme(module)}>
                <div className="module-card-top"><span className="module-number">{module.number}</span><span className={`status-badge ${module.progress === 100 ? 'complete' : module.progress > 0 ? 'progress' : ''}`}>{module.status}</span></div>
                <div className="module-glyph"><ModuleGlyph name={module.icon} /></div>
                <h3>{module.title}</h3><p>{module.description}</p>
                <div className="module-card-bottom"><span>{module.weeks}</span><span className="module-arrow"><ArrowRight size={15} /></span></div>
                <div className="mini-progress"><span style={{ width: `${module.progress}%` }} /></div>
              </button>
            ))}
          </div>
        </section>

        <aside className="dashboard-aside">
          <div className="practice-promo">
            <div className="practice-promo-icon"><Target size={22} /></div>
            <span className="section-kicker">APRENDER HACIENDO</span>
            <h3>Un test de<br />5 minutos</h3>
            <p>Pon a prueba lo que acabas de aprender.</p>
            <button onClick={onStartQuiz}><Play size={15} fill="currentColor" /> Practicar ahora</button>
            <div className="promo-decoration"><Target size={92} strokeWidth={1} /></div>
          </div>
          <div className="featured-resources">
            <div className="section-heading"><div><span className="section-kicker">PARA HOY</span><h3>Recursos recomendados</h3></div><button onClick={() => onNavigate('library')}>Ver todos <ArrowRight size={14} /></button></div>
            <div className="featured-list">
              {featured.map((resource) => <button className="featured-item" key={resource.id} onClick={() => onOpenResource(resource)}><span className={`featured-icon category-${resource.category.toLowerCase().replaceAll(' ', '-')}`}><ResourceIcon category={resource.category} size={17} /></span><span><strong>{resource.title}</strong><small><Clock3 size={12} />{resource.duration} min · {resource.category}</small></span><ArrowUpRight size={15} /></button>)}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CpuVisual() {
  return <div className="cpu-visual"><span /><span /><span /><span /><div className="cpu-core">AI</div></div>;
}
