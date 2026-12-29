import { useState, type FormEvent } from 'react';
import { Link2, X } from 'lucide-react';
import { categoryFor, modules, type Resource } from './data';
import { moduleWeeks } from './resourcePlacement';
import { useModalFocus } from './useModalFocus';

export function LinkModal({ onClose, onAdd }: { onClose: () => void; onAdd: (resources: Resource[]) => void }) {
  const modalRef = useModalFocus(onClose);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [moduleId, setModuleId] = useState('');
  const [week, setWeek] = useState('');
  const [error, setError] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const rawUrls = url.split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    if (!rawUrls.length) {
      setError('Introduce al menos una URL.');
      return;
    }

    const parsedUrls: URL[] = [];
    for (const value of rawUrls) {
      let parsed: URL;
      try { parsed = new URL(value); } catch {
        setError(`URL inválida: ${value}`);
        return;
      }
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
        setError('Usa URLs HTTP o HTTPS sin credenciales.');
        return;
      }
      parsedUrls.push(parsed);
    }
    const uniqueUrls = [...new Map(parsedUrls.map((parsed) => [parsed.href, parsed] as const)).values()];
    const multiple = uniqueUrls.length > 1;
    if (multiple && title.trim()) {
      setError('Para insertar varios enlaces, deja el título vacío; se usará la URL de cada uno.');
      return;
    }

    const module = modules.find((item) => item.id === moduleId);
    const resources = uniqueUrls.map((parsed, index) => {
      const finalTitle = multiple ? parsed.href : title.trim() || parsed.hostname;
      return {
        id: `link-${Date.now()}-${index}`,
        title: finalTitle,
        description: description.trim() || `Enlace externo a ${parsed.hostname}.`,
        category: module?.category ?? categoryFor(finalTitle, 'Plataforma'),
        source: 'Enlace insertado',
        kind: 'Enlace',
        url: parsed.href,
        placement: module ? { moduleId: module.id, ...(week ? { week: Number(week) } : {}) } : undefined,
        imported: true,
      };
    });
    onAdd(resources);
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={modalRef} tabIndex={-1} className="modal resource-modal" role="dialog" aria-modal="true" aria-label="Añadir enlace">
        <div className="modal-header">
          <div><span className="modal-kicker">NUEVA FUENTE DE CONOCIMIENTO</span><h2>Añadir un enlace</h2><p>Guárdalo directamente en tu biblioteca personal.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        </div>
        <form className="link-form" onSubmit={submit}>
          <label className="field-label" htmlFor="link-url">URL</label>
          <textarea id="link-url" data-modal-initial-focus required rows={3} maxLength={10000} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com/guia" />
          <small>Una URL por línea. Para insertar varios enlaces, deja el título vacío.</small>

          <label className="field-label" htmlFor="link-title">Título (opcional)</label>
          <input id="link-title" maxLength={180} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Si lo dejas vacío, usaré el dominio" />

          <label className="field-label" htmlFor="link-description">Descripción (opcional)</label>
          <textarea id="link-description" rows={3} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="¿Por qué te resulta útil este enlace?" />

          <div className="scan-fields">
            <label>Módulo (opcional)
              <select value={moduleId} onChange={(event) => { setModuleId(event.target.value); setWeek(''); }}>
                <option value="">Sin asignar</option>
                {modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
              </select>
            </label>
            <label>Semana (opcional)
              <select disabled={!moduleId} value={week} onChange={(event) => setWeek(event.target.value)}>
                <option value="">Sin semana</option>
                {moduleWeeks(moduleId).map((item) => <option key={item} value={item}>Semana {item}</option>)}
              </select>
            </label>
          </div>

          {error && <p role="alert" className="scan-feedback">{error}</p>}
          <div className="resource-modal-actions">
            <button type="submit" className="button primary"><Link2 size={16} /> Añadir enlace</button>
            <button type="button" className="button secondary" onClick={onClose}>Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
