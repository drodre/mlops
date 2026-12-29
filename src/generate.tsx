import { ArrowRight, BookOpen, Check, CheckCircle2, Clock3, FileText, FlaskConical, Lightbulb, Play, Sparkles } from 'lucide-react';
import type { GeneratedContent, GenerationFormat } from './types';
import { StudyMarkdown } from './StudyMarkdown';
import { TopicLinks } from './TopicLinks';
import { useStrataStatus } from './strata';

const suggestions = ['GPU y memoria', 'Kubernetes con GPU', 'RAG en producción', 'Observabilidad LLMOps'];

export function GeneratePage({ topic, onTopic, format, onFormat, level, onLevel, generated, generating, generationError, onGenerate, onStartTest, onComplete, onSave }: {
  topic: string;
  onTopic: (value: string) => void;
  format: GenerationFormat;
  onFormat: (value: GenerationFormat) => void;
  level: string;
  onLevel: (value: string) => void;
  generated: GeneratedContent | null;
  generating: boolean;
  generationError: string;
  onGenerate: () => void;
  onStartTest: () => void;
  onComplete: () => void;
  onSave: () => void;
}) {
  const strata = useStrataStatus();
  return (
    <div className="page generate-page">
      <div className="page-heading">
        <div><div className="eyebrow"><Sparkles size={14} /> GENERADOR DE APRENDIZAJE</div><h1>Convierte un tema en tu próximo paso.</h1><p>Crea una lección, un resumen, un laboratorio o un test a tu medida.</p></div>
        <span className="generator-status"><span /> Listo para generar</span>
      </div>
      <div className="generate-layout">
        <section className="generator-config">
          <div className="config-heading"><span className="config-step">01</span><div><h2>¿Qué quieres aprender?</h2><p>Describe un tema o elige una sugerencia.</p></div></div>
          <label className="field-label" htmlFor="generation-topic">Tema o competencia</label>
          <textarea id="generation-topic" value={topic} onChange={(event) => onTopic(event.target.value)} placeholder="Ej. Despliegues canarios con Kubernetes..." rows={3} />
          <div className="suggestions"><span>Prueba con</span><div>{suggestions.map((suggestion) => <button key={suggestion} onClick={() => onTopic(suggestion)}>{suggestion}</button>)}</div></div>
          <div className="config-divider" />
          <div className="config-heading compact"><span className="config-step">02</span><div><h2>Elige el formato</h2><p>¿Cómo prefieres practicar?</p></div></div>
          <div className="format-grid">
            {([{ name: 'Lección', icon: BookOpen, text: 'Explicación guiada' }, { name: 'Resumen', icon: FileText, text: 'Ideas clave' }, { name: 'Test', icon: CheckCircle2, text: 'Preguntas activas' }, { name: 'Laboratorio', icon: FlaskConical, text: 'Pasos prácticos' }] as const).map((item) => {
              const Icon = item.icon;
              return <button key={item.name} className={`format-option ${format === item.name ? 'selected' : ''}`} onClick={() => onFormat(item.name)}><Icon size={19} /><strong>{item.name}</strong><small>{item.text}</small><span className="format-check">{format === item.name && <Check size={12} />}</span></button>;
            })}
          </div>
          <div className="level-row"><label className="field-label" htmlFor="generation-level">Nivel</label><select id="generation-level" value={level} onChange={(event) => onLevel(event.target.value)}><option>Principiante</option><option>Intermedio</option><option>Avanzado</option></select><span><Clock3 size={14} /> 10–15 min</span></div>
          <button className="button primary generate-button" onClick={onGenerate} disabled={generating || !topic.trim()}><Sparkles size={17} />{generating ? 'Creando tu contenido...' : 'Generar contenido'}<ArrowRight size={16} /></button>
          <p className="generator-note"><Lightbulb size={14} />{strata?.configured ? `Strata generará contenido con las fuentes de tu biblioteca. Modelo: ${strata.model}.` : strata ? 'Strata no está configurado; se usará el generador local.' : 'Comprobando la configuración de Strata…'}</p>
          {generationError && <p className="generator-note" role="alert">{generationError} Se mostró el resultado local como fallback.</p>}
        </section>

        <section className="generated-panel">
          {generating ? <div className="generating-state"><div className="generating-orbit"><Sparkles size={27} /></div><h2>Preparando tu ruta de estudio...</h2><p>Organizando conceptos, ejemplos y práctica.</p><div className="skeleton-lines"><span /><span /><span /></div></div> : generated ? <GeneratedPreview content={generated} onStartTest={onStartTest} onComplete={onComplete} onSave={onSave} /> : <div className="generate-empty"><div className="empty-illustration"><div className="empty-doc doc-back" /><div className="empty-doc doc-front"><Sparkles size={25} /><span /><span /><span /></div><div className="empty-spark">✦</div></div><span className="section-kicker">TU PRÓXIMA LECCIÓN</span><h2>Aquí aparecerá tu contenido</h2><p>Elige un tema y un formato. Te prepararemos una experiencia de estudio lista para usar.</p><div className="empty-benefits"><span><Check size={14} /> Contenido estructurado</span><span><Check size={14} /> Ejercicios incluidos</span><span><Check size={14} /> A tu ritmo</span></div></div>}
        </section>
      </div>
    </div>
  );
}

function GeneratedPreview({ content, onStartTest, onComplete, onSave }: { content: GeneratedContent; onStartTest: () => void; onComplete: () => void; onSave: () => void }) {
  const hasContent = Boolean(content.sections.length || content.questions?.length);
  return (
    <div className="generated-preview">
      <div className="generated-preview-top"><span className="generated-label"><Sparkles size={14} />{content.generatedBy === 'strata' ? 'GENERADO CON STRATA' : 'CONTENIDO GENERADO LOCAL'}</span>{hasContent && <span className="ready-badge"><Check size={12} /> Listo</span>}</div>
      <div className="generated-title-row"><div><span className="generated-format">{content.format} · {content.level}</span><h2>{content.title}</h2></div></div>
      <p className="generated-intro">{content.intro}</p>
      <div className="generated-sections">
        {content.sections.map((section, index) => <div className="generated-section study-card" key={`${section.heading}-${index}`}><div className="section-number">{String(index + 1).padStart(2, '0')}</div><div><h3>{section.heading}</h3>{section.body && <StudyMarkdown text={section.body} />}{section.items && <ul>{section.items.map((item) => <li key={item}><span />{item}</li>)}</ul>}{content.format !== 'Test' && <TopicLinks topic={section.heading} originalUrl={content.sources?.find((source) => source.title === section.heading)?.url} />}</div></div>)}
      </div>
      {Boolean(content.questions?.length) && <div className="test-ready-note"><CheckCircle2 size={18} /><div><strong>{content.questions?.length} preguntas listas</strong><p>Incluye corrección y explicación para cada respuesta.</p></div></div>}
      {Boolean(content.sources?.length) && <div className="generated-section generated-sources"><div><h3>Fuentes</h3><ul>{content.sources?.map((source) => <li key={`${source.source}:${source.title}`}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : <strong>{source.title}</strong>} · {source.source}</li>)}</ul></div></div>}
      {hasContent && <div className="generated-actions"><button className="button primary" onClick={content.format === 'Test' ? onStartTest : onComplete}>{content.format === 'Test' ? <Play size={16} fill="currentColor" /> : <Check size={16} />}{content.format === 'Test' ? 'Empezar test' : 'Marcar como completado'}</button><button className="button secondary" onClick={onSave}>Guardar en mi ruta</button></div>}
    </div>
  );
}
