import { useRef } from 'react';
import { ArrowUpRight, BarChart3, CheckCircle2, Clock3, Download, RotateCcw, Target, TrendingUp, Upload } from 'lucide-react';
import type { Module } from './data';
import { ModuleGlyph } from './components';

export function ProgressPage({ courseModules, overallProgress, completedLessons, studyMinutes, savedCount, onNavigate, onReset, onExport, onImportFile }: {
  courseModules: Module[];
  overallProgress: number;
  completedLessons: number;
  studyMinutes: number;
  savedCount: number;
  onNavigate: (page: 'library' | 'generate' | 'practice' | 'dashboard') => void;
  onReset: () => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
}) {
  const importRef = useRef<HTMLInputElement>(null);
  const nextModule = courseModules.find((module) => module.progress < 100);
  const studyTime = studyMinutes >= 60
    ? `${Math.floor(studyMinutes / 60)} h ${studyMinutes % 60} min`
    : `${studyMinutes} min`;

  return (
    <div className="page progress-page">
      <div className="page-heading"><div><div className="eyebrow"><BarChart3 size={14} /> MI PROGRESO</div><h1>Pequeños avances, grandes saltos.</h1><p>Una visión de lo que has aprendido y de dónde seguir.</p></div><div className="heading-actions"><input ref={importRef} type="file" accept="application/json,.json" aria-label="Seleccionar archivo de backup" className="backup-file-input" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) onImportFile(file); }} /><button className="button secondary" onClick={onExport}><Download size={16} /> Exportar progreso</button><button className="button secondary" onClick={() => importRef.current?.click()}><Upload size={16} /> Importar backup</button><button className="button secondary" onClick={onReset}><RotateCcw size={16} /> Reiniciar progreso</button><button className="button secondary" onClick={() => onNavigate('practice')}><Target size={16} /> Practicar ahora</button></div></div>
      <section className="progress-hero"><div><span className="section-kicker">PROGRESO GENERAL</span><h2>{overallProgress === 0 ? 'Tu ruta está lista para empezar.' : 'Tu ruta está tomando forma.'}</h2><p>{overallProgress === 0 ? 'Todos los módulos están pendientes y puedes empezar cuando quieras.' : <>Has completado <strong>{completedLessons} lecciones</strong>. {nextModule ? <>Continúa con <strong>{nextModule.title}</strong>.</> : 'Has completado todos los módulos de la ruta.'}</>}</p><div className="progress-hero-bar"><span style={{ width: `${overallProgress}%` }} /></div><div className="progress-hero-labels"><span>Inicio</span><strong>{overallProgress}% completado</strong><span>Meta</span></div></div><div className="progress-hero-stat"><TrendingUp size={23} /><strong>{overallProgress}%</strong><span>completado</span></div></section>
      <div className="progress-grid">
        <section className="activity-card"><div className="section-heading"><div><span className="section-kicker">ACTIVIDAD</span><h2>Progreso por módulo</h2></div><span className="activity-total"><Clock3 size={15} /> {studyTime} de material</span></div><div className="bar-chart">{courseModules.map((module) => <div className="bar-column" key={module.id}><span className="bar-value">{module.progress}%</span><div className="bar-track"><span style={{ height: `${module.progress}%` }} /></div><small>{module.number}</small></div>)}</div><div className="chart-caption"><span className="local-dot" /> {completedLessons} lecciones · {savedCount} guardados · ruta basada en lecciones base</div></section>
        <aside className="skills-card"><span className="section-kicker">COMPETENCIAS</span><h2>Lo que estás construyendo</h2><div className="skill-list">{courseModules.slice(0, 3).map((module) => <div key={module.id}><span className={`skill-icon ${module.progress === 100 ? 'complete' : ''}`}>{module.progress === 100 ? <CheckCircle2 size={17} /> : <ModuleGlyph name={module.icon} size={17} />}</span><div><strong>{module.title}</strong><small>{module.description}</small></div><b>{module.progress}%</b></div>)}</div><button onClick={() => onNavigate('library')}>Explorar competencias <ArrowUpRight size={15} /></button></aside>
      </div>
      <section className="progress-modules"><div className="section-heading"><div><span className="section-kicker">DETALLE DE LA RUTA</span><h2>Tus módulos</h2></div><span>6 módulos · 24 semanas</span></div><div className="progress-module-list">{courseModules.map((module) => <div className="progress-module-row" key={module.id}><span className="progress-module-icon"><ModuleGlyph name={module.icon} size={18} /></span><div className="progress-module-name"><strong>{module.number} · {module.title}</strong><small>{module.weeks}</small></div><div className="progress-track"><span style={{ width: `${module.progress}%` }} /></div><b>{module.progress}%</b><span className={`status-badge ${module.progress === 100 ? 'complete' : module.progress > 0 ? 'progress' : ''}`}>{module.status}</span></div>)}</div></section>
    </div>
  );
}
