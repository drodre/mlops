import { useState } from 'react';
import { Check, FileText, RotateCcw, Sparkles, Upload, X } from 'lucide-react';
import { documentResources, modules, parseMarkdown, sourceDocuments, type Resource, type SourceDocument } from './data';
import { moduleWeeks, suggestPlacement } from './resourcePlacement';
import { StudyMarkdown } from './StudyMarkdown';
import { TopicLinks } from './TopicLinks';
import { classifyWithStrata, useStrataStatus } from './strata';
import { useModalFocus } from './useModalFocus';

export function ScanModal({ onClose, onAdd }: { onClose: () => void; onAdd: (resources: Resource[]) => void }) {
  const [results, setResults] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [classifying, setClassifying] = useState(false);
  const strata = useStrataStatus();
  const modalRef = useModalFocus(onClose);

  const suggestWithAI = async () => {
    setClassifying(true);
    setFeedback('');
    try {
      const suggestions = await classifyWithStrata(results);
      setResults((current) => current.map((item) => {
        const moduleId = suggestions.get(item.id);
        return moduleId && moduleId !== item.placement?.moduleId ? { ...item, placement: { moduleId } } : item;
      }));
      setFeedback(suggestions.size ? `Strata sugirió un módulo para ${suggestions.size} secciones. Revisa las asignaciones antes de importar.` : 'Strata no propuso módulos. Se mantienen tus asignaciones.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo clasificar con Strata.');
    } finally { setClassifying(false); }
  };

  const assign = (id: string, moduleId: string, week?: number) => {
    setResults((current) => current.map((item) => item.id === id ? { ...item, placement: { moduleId, week } } : item));
  };

  const scanIncluded = () => {
    setLoading(true);
    setFeedback('');
    setResults(documentResources.map(suggestPlacement));
    setLoading(false);
  };

  const readFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (!files.length || loading || classifying) return;
    setLoading(true);
    setFeedback('');
    const parsed: Resource[] = [];
    try {
      for (const [index, file] of files.entries()) {
        if (!/\.(md|markdown|txt)$/i.test(file.name)) continue;
        const raw = await file.text();
        const source: SourceDocument = { id: `upload-${Date.now()}-${index}`, name: file.name, label: 'Documento importado', raw };
        const sections = parseMarkdown(raw, source);
        if (!sections.length && /\.txt$/i.test(file.name) && raw.trim()) {
          sections.push({ id: source.id, title: file.name.replace(/\.txt$/i, ''), description: raw.trim().slice(0, 190), material: raw.trim(), source: file.name, category: 'Plataforma', kind: 'Apuntes' });
        }
        parsed.push(...sections.map(suggestPlacement));
      }
      if (!parsed.length) setFeedback('No encontré secciones. Usa Markdown con encabezados ## o un archivo TXT con contenido.');
    } catch { setFeedback('No se pudieron leer todos los archivos.'); }
    setResults(parsed);
    setLoading(false);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={modalRef} tabIndex={-1} className="modal scan-modal" role="dialog" aria-modal="true" aria-label="Escanear documentos">
        <div className="modal-header"><div><span className="modal-kicker">NUEVA FUENTE DE CONOCIMIENTO</span><h2>Escanea tus documentos</h2><p>Convierte apuntes y planes en recursos de estudio.</p></div><button className="icon-button" onClick={onClose} aria-label="Cerrar"><X size={20} /></button></div>
        <div className="scan-content">
          <label
            className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
            onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => { event.preventDefault(); setDragActive(false); void readFiles(event.dataTransfer.files); }}
          >
            <input type="file" accept=".md,.markdown,.txt" disabled={loading || classifying} multiple onChange={(event) => { if (event.target.files) void readFiles(event.target.files); }} />
            <div className="upload-icon"><Upload size={23} /></div>
            <strong>Arrastra tus archivos aquí</strong>
            <span>o haz clic para seleccionar · Markdown y TXT</span>
          </label>
          <div className="scan-divider"><span />o escanea tus documentos incluidos<span /></div>
          <div className="included-docs">
            {sourceDocuments.map((document) => (
              <div className="included-doc" key={document.id}><span className="doc-icon"><FileText size={18} /></span><div><strong>{document.name}</strong><small>{document.label} · {documentResources.filter((resource) => resource.source === document.name).length} secciones</small></div><span className="indexed-badge"><Check size={12} /> Indexado</span></div>
            ))}
          </div>
          <button className="button secondary full-width" onClick={scanIncluded} disabled={loading || classifying}>{loading ? 'Analizando estructura...' : 'Escanear documentos incluidos'}</button>
          {feedback && <p className="scan-feedback" role="status">{feedback}</p>}
          {results.length > 0 && <div className="scan-results">
            <div className="scan-results-heading"><span><Check size={15} /> {results.length} secciones detectadas</span><button disabled={loading || classifying} onClick={() => setResults([])}>Limpiar</button></div>
            <p className="scan-feedback">Revisa el módulo sugerido de cada sección. Asignar una semana es opcional.</p>
            <button type="button" className="button secondary" onClick={suggestWithAI} disabled={!strata?.configured || loading || classifying}><Sparkles size={16} />{classifying ? 'Consultando Strata…' : 'Sugerir módulos con Strata'}</button>
            <p className="scan-feedback">{strata?.configured ? `Modelo: ${strata.model}. Esta acción envía solo títulos y extractos al servidor Strata configurado.` : 'Strata se activa desde la configuración local de Nexo. La clasificación manual sigue disponible.'}</p>
            <div className="scan-assignments">{results.map((resource) => {
              const moduleId = resource.placement?.moduleId ?? '';
              return <fieldset key={resource.id} disabled={classifying || loading}><legend>{resource.title}</legend><small>{resource.source}</small><div className="scan-fields">
                <label>Módulo<select value={moduleId} onChange={(event) => assign(resource.id, event.target.value)}><option value="">Sin asignar</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}</select></label>
                <label>Semana<select disabled={!moduleId} value={resource.placement?.week ?? ''} onChange={(event) => assign(resource.id, moduleId, Number(event.target.value) || undefined)}><option value="">Sin semana</option>{moduleWeeks(moduleId).map((week) => <option key={week} value={week}>Semana {week}</option>)}</select></label>
              </div></fieldset>;
            })}</div>
            <button className="button primary full-width" disabled={loading || classifying} onClick={() => { onAdd(results); onClose(); }}>Añadir a mi biblioteca</button>
          </div>}
        </div>
        <div className="modal-footnote">El escaneo se hace en el navegador; solo se consulta el modelo si pulsas la opción de Strata.</div>
      </div>
    </div>
  );
}

export function ResetProgressModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  const modalRef = useModalFocus(onClose);
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={modalRef} tabIndex={-1} className="modal resource-modal" role="dialog" aria-modal="true" aria-label="Reiniciar progreso">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        <div className="resource-modal-icon"><RotateCcw size={25} /></div>
        <span className="resource-category">REINICIAR RUTA</span>
        <h2>¿Empezar de nuevo?</h2>
        <p className="resource-modal-description">Se pondrán todos los módulos al 0 % y se marcarán como pendientes las lecciones completadas. Tus recursos y guardados se conservarán.</p>
        <div className="resource-modal-actions"><button className="button primary" onClick={onConfirm}><RotateCcw size={16} />Sí, reiniciar a 0%</button><button className="button secondary" onClick={onClose}>Cancelar</button></div>
      </div>
    </div>
  );
}

export function ResourceModal({ resource, saved, completed, onClose, onSave, onComplete, onGenerate }: {
  resource: Resource;
  saved: boolean;
  completed: boolean;
  onClose: () => void;
  onSave: () => void;
  onComplete: () => void;
  onGenerate: () => void;
}) {
  const modalRef = useModalFocus(onClose);
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={modalRef} tabIndex={-1} className="modal resource-modal" role="dialog" aria-modal="true" aria-label={resource.title}>
        <button className="icon-button modal-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        <div className="resource-modal-icon"><FileText size={25} /></div>
        <span className="resource-category">{resource.category} · {resource.kind}</span>
        <h2>{resource.title}</h2>
        {resource.material ? <StudyMarkdown text={resource.material} /> : <p className="resource-modal-description">{resource.reading && <strong>Práctica: </strong>}{resource.description}</p>}
        {Boolean(resource.generatedSources?.length) && <div className="generated-section generated-sources"><h3>Fuentes</h3><ul>{resource.generatedSources?.map((source) => <li key={`${source.source}:${source.title}`}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : <strong>{source.title}</strong>} · {source.source}</li>)}</ul></div>}
        <div className="resource-meta"><span><FileText size={15} />{resource.source}</span>{resource.duration != null && <span>{resource.duration} min</span>}{resource.level && <span>{resource.level}</span>}{resource.reading && <><span>{resource.reading.module} · Semana {resource.reading.week}</span><span>{resource.reading.language.toUpperCase()}</span></>}</div>
        {resource.placement?.moduleId && <div className="resource-meta"><span>{modules.find((module) => module.id === resource.placement?.moduleId)?.title}{resource.placement.week != null && ` · Semana ${resource.placement.week}`}</span></div>}
        <TopicLinks topic={resource.title} originalUrl={resource.url} />
        <div className="resource-modal-actions"><button className="button primary" onClick={onGenerate}>Generar una lección</button><button className={`button secondary ${completed ? 'is-complete' : ''}`} onClick={onComplete}>{completed ? <Check size={16} /> : null}{completed ? 'Completado' : 'Marcar completado'}</button><button className="icon-button save-modal-button" onClick={onSave} aria-label="Guardar"><span className={saved ? 'saved' : ''}>{saved ? 'Guardado' : 'Guardar'}</span></button></div>
      </div>
    </div>
  );
}
