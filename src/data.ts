import planDocument from '../Planificacion-DevOps-IA.md?raw';
import hudlDocument from '../Hudl-MLOps-Edge.md?raw';
import nexoCatalog from '../Nexo-recursos.json';
import moduleOneBibliography from '../Nexo-bibliografia-modulo-01.md?raw';
import moduleOneDocument from '../Nexo-modulo-01.md?raw';

export type Resource = {
  id: string;
  title: string;
  description: string;
  material?: string;
  category: string;
  source: string;
  duration?: number;
  level?: string;
  reading?: { module: string; week: number; language: string };
  bibliography?: { language?: string; note: string };
  placement?: { moduleId: string; week?: number };
  imported?: boolean;
  kind: string;
  questions?: Question[];
  generatedSources?: { title: string; source: string; url?: string }[];
  url?: string;
};

export type Module = {
  id: string;
  number: string;
  title: string;
  description: string;
  weeks: string;
  progress: number;
  status: string;
  category: string;
  icon: 'brain' | 'cpu' | 'server' | 'layers' | 'activity' | 'shield';
};

export type Question = {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};

export type SourceDocument = {
  id: string;
  name: string;
  label: string;
  raw: string;
  moduleId?: string;
};

export const sourceDocuments: SourceDocument[] = [
  { id: 'nexo-modulo-01', name: 'Nexo-modulo-01.md', label: 'Ampliación de Fundamentos de IA', raw: moduleOneDocument, moduleId: 'fundamentos' },
  {
    id: 'planificacion',
    name: 'Planificacion-DevOps-IA.md',
    label: 'Ruta AI Platform Engineer',
    raw: planDocument,
  },
  {
    id: 'hudl',
    name: 'Hudl-MLOps-Edge.md',
    label: 'MLOps en Edge',
    raw: hudlDocument,
  },
];

export const modules: Module[] = [
  {
    id: 'fundamentos',
    number: '01',
    title: 'Fundamentos de IA',
    description: 'Modelos, tokens, Python y memoria',
    weeks: 'Semanas 1–4',
    progress: 0,
    status: 'Pendiente',
    category: 'Fundamentos',
    icon: 'brain',
  },
  {
    id: 'inferencia',
    number: '02',
    title: 'Inferencia y optimización',
    description: 'llama.cpp, vLLM y métricas de rendimiento',
    weeks: 'Semanas 5–8',
    progress: 0,
    status: 'Pendiente',
    category: 'Inferencia',
    icon: 'cpu',
  },
  {
    id: 'kubernetes',
    number: '03',
    title: 'Kubernetes y GPU',
    description: 'Infraestructura, planificación y KServe',
    weeks: 'Semanas 9–12',
    progress: 0,
    status: 'Pendiente',
    category: 'MLOps',
    icon: 'server',
  },
  {
    id: 'plataforma',
    number: '04',
    title: 'Plataforma privada de IA',
    description: 'RAG, AWS y despliegues automatizados',
    weeks: 'Semanas 13–16',
    progress: 0,
    status: 'Pendiente',
    category: 'Plataforma',
    icon: 'layers',
  },
  {
    id: 'llmops',
    number: '05',
    title: 'LLMOps y fiabilidad',
    description: 'Observabilidad, calidad y CI/CD de modelos',
    weeks: 'Semanas 17–20',
    progress: 0,
    status: 'Pendiente',
    category: 'LLMOps',
    icon: 'activity',
  },
  {
    id: 'agentes',
    number: '06',
    title: 'Agentes y producción',
    description: 'MCP, agentes, seguridad y FinOps',
    weeks: 'Semanas 21–24',
    progress: 0,
    status: 'Pendiente',
    category: 'Seguridad',
    icon: 'shield',
  },
];

export const baseResources: Resource[] = [
  {
    id: 'base-1',
    title: 'Arquitectura de modelos de lenguaje',
    description: 'Tokens, contexto, parámetros y memoria: la base para entender cualquier modelo.',
    category: 'Fundamentos',
    source: 'Planificacion-DevOps-IA.md',
    duration: 35,
    level: 'Intermedio',
    kind: 'Lección',
    url: 'https://huggingface.co/docs/transformers/',
  },
  {
    id: 'base-2',
    title: 'Python para infraestructura de IA',
    description: 'APIs con FastAPI, concurrencia y pruebas para servicios de inferencia.',
    category: 'Fundamentos',
    source: 'Planificacion-DevOps-IA.md',
    duration: 45,
    level: 'Intermedio',
    kind: 'Laboratorio',
    url: 'https://fastapi.tiangolo.com/',
  },
  {
    id: 'base-3',
    title: 'GPU, memoria y rendimiento',
    description: 'VRAM, cuantización, caché KV, TTFT y tokens por segundo sin misterios.',
    category: 'Inferencia',
    source: 'Planificacion-DevOps-IA.md',
    duration: 50,
    level: 'Avanzado',
    kind: 'Lección',
  },
  {
    id: 'base-4',
    title: 'Inferencia con vLLM',
    description: 'PagedAttention, batching continuo y una API compatible con OpenAI.',
    category: 'Inferencia',
    source: 'Planificacion-DevOps-IA.md',
    duration: 40,
    level: 'Avanzado',
    kind: 'Documentación',
    url: 'https://docs.vllm.ai/',
  },
  {
    id: 'base-5',
    title: 'Kubernetes y GPU',
    description: 'Device Plugin, GPU Operator, KServe y despliegues canario en la práctica.',
    category: 'MLOps',
    source: 'Planificacion-DevOps-IA.md',
    duration: 55,
    level: 'Avanzado',
    kind: 'Laboratorio',
    url: 'https://kubernetes.io/docs/tasks/manage-gpus/scheduling-gpus/',
  },
  {
    id: 'base-6',
    title: 'RAG y bases vectoriales',
    description: 'Recuperación documental, Qdrant, pgvector y evaluación de respuestas.',
    category: 'Plataforma',
    source: 'Planificacion-DevOps-IA.md',
    duration: 45,
    level: 'Intermedio',
    kind: 'Lección',
  },
  {
    id: 'base-7',
    title: 'Observabilidad LLMOps',
    description: 'Métricas, trazas, coste, latencia y calidad para operar modelos en producción.',
    category: 'LLMOps',
    source: 'Planificacion-DevOps-IA.md',
    duration: 40,
    level: 'Intermedio',
    kind: 'Guía',
    url: 'https://prometheus.io/docs/introduction/overview/',
  },
  {
    id: 'base-8',
    title: 'ONNX Runtime y TensorRT',
    description: 'Exporta, compila y compara la calidad y latencia de tus modelos optimizados.',
    category: 'Edge AI',
    source: 'Hudl-MLOps-Edge.md',
    duration: 60,
    level: 'Avanzado',
    kind: 'Laboratorio',
    url: 'https://onnxruntime.ai/docs/',
  },
  {
    id: 'base-9',
    title: 'Despliegues canarios y reversión',
    description: 'Estrategias seguras para actualizar flotas y recuperar una versión activa.',
    category: 'MLOps',
    source: 'Hudl-MLOps-Edge.md',
    duration: 35,
    level: 'Intermedio',
    kind: 'Guía',
  },
  {
    id: 'base-10',
    title: 'Seguridad y FinOps para agentes',
    description: 'Inyección de instrucciones, secretos, auditoría y presupuestos de uso.',
    category: 'Seguridad',
    source: 'Planificacion-DevOps-IA.md',
    duration: 30,
    level: 'Intermedio',
    kind: 'Lección',
    url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
  },
];

const cleanMarkdown = (value: string) =>
  value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s*[-*+]\s+(?:\[[ xX]\]\s*)?/, '')
    .replace(/[*_`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const categoryFor = (title: string, fallback = 'Plataforma') => {
  if (/kubernetes|despliegue|ci\/cd|gitops|servicio de modelos/i.test(title)) return 'MLOps';
  if (/agente|\bmcp\b|seguridad|finops/i.test(title)) return 'Seguridad';
  if (/\brag\b|pgvector|qdrant|aws|litellm|plataforma/i.test(title)) return 'Plataforma';
  if (/traza|calidad|observabilidad|llmops/i.test(title)) return 'LLMOps';
  if (/gpu|memoria|rendimiento|inferencia|optimiz|vllm|llama/i.test(title)) return 'Inferencia';
  if (/onnx|tensorrt|edge|flota|video|vídeo/i.test(title)) return 'Edge AI';
  if (/python|hugging|arquitectura|modelos de lenguaje/i.test(title)) return 'Fundamentos';
  return fallback;
};

const calendarPrefix = /^(?:mes|semana)\s+\d+\s*[.·:–—-]\s*/i;
const planningHeading = /^(?:mes\s+\d+\b|semana\s+\d+\s*$|rutina semanal\b|evaluaci[oó]n del primer mes\b|plan de (?:\w+\s+)?semanas\b)/i;
const studyTitleAliases: Record<string, string> = {
  'Arquitectura de los modelos de lenguaje': 'Arquitectura de modelos de lenguaje',
  'vLLM': 'Inferencia con vLLM',
  'RAG': 'RAG y bases vectoriales',
  'Seguridad y FinOps': 'Seguridad y FinOps para agentes',
};

/** Extracts study material without indexing calendar headings as topics. */
export function parseMarkdown(raw: string, source: SourceDocument): Resource[] {
  const lines = raw.split('\n');
  const resources: Resource[] = [];
  let heading = '';
  let body: string[] = [];
  let week: number | undefined;
  const courseModule = modules.find((module) => module.id === source.moduleId);

  const pushSection = () => {
    if (!heading || resources.length >= 100) return;
    const label = cleanMarkdown(heading).replace(/^\d+\.\s+/, '');
    if (planningHeading.test(label) || (courseModule && /^biblioteca de la semana\b/i.test(label))) return;
    const topic = label.replace(calendarPrefix, '').replace(/\.$/, '').trim();
    const material = body.join('\n').trim();
    const content = body.map(cleanMarkdown).filter(Boolean).join(' ');
    if (!topic || !content) return;
    const title = studyTitleAliases[topic] ?? topic;
    resources.push({
      id: `${source.id}-${resources.length + 1}`,
      title,
      description: content.slice(0, 190),
      material,
      category: courseModule?.category ?? categoryFor(title),
      placement: courseModule ? { moduleId: courseModule.id, week } : undefined,
      source: source.name,
      duration: 20 + ((resources.length * 7) % 45),
      level: resources.length % 3 === 0 ? 'Avanzado' : 'Intermedio',
      kind: /laboratorio|prueba|ejercicio|entrega|proyecto|model architecture analyzer/i.test(heading) ? 'Laboratorio' : 'Artículo',
    });
  };

  lines.forEach((line) => {
    const concept = courseModule && /^\*\*\d+\.\s+(.+?)\s+·\s+\d+ min\*\*\s*$/.exec(line);
    const match = /^#{2,3}\s+(.+)$/.exec(line);
    const weeklyItem = /^\s*[-*+]\s+\[[ xX]\]\s+\*\*(semana\s+\d+\s*[.·:–—-]\s*.+?)\*\*\s*(.*)$/i.exec(line);
    if (match || weeklyItem || concept) {
      pushSection();
      heading = concept ? concept[1] : weeklyItem?.[1] ?? match?.[1] ?? '';
      if (courseModule) {
        const weekNumber = /^semana\s+(\d+)\b/i.exec(heading);
        if (weekNumber) week = Number(weekNumber[1]);
        heading = heading.replace(/^(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s+·\s+/i, '').replace(/\s+·\s+\d+ min$/, '');
      }
      body = weeklyItem ? [weeklyItem[2]] : [];
    } else if (heading) {
      body.push(line);
    }
  });
  pushSection();
  return resources;
}

export const documentResources = sourceDocuments.flatMap((source) => parseMarkdown(source.raw, source));
const catalogResources: Resource[] = nexoCatalog.map((entry) => ({
  id: entry.id,
  title: entry.titulo,
  description: entry.practica,
  category: modules.find((module) => module.title === entry.modulo)?.category ?? categoryFor(entry.titulo),
  source: 'Nexo-recursos.json',
  kind: 'Documentación',
  url: entry.url,
  reading: { module: entry.modulo, week: entry.semana, language: entry.idioma },
}));

function parseBibliography(raw: string, source: string, moduleId: string): Resource[] {
  const module = modules.find((item) => item.id === moduleId);
  if (!module) return [];
  let week: number | undefined;
  return raw.split(/\r?\n/).flatMap((line): Resource[] => {
    const heading = /^##\s+Semana\s+(\d+)\b/i.exec(line);
    if (heading) week = Number(heading[1]);
    const link = /^\s*[-*+]\s+(?:\[[ xX]\]\s+)?\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)\s*—\s*(.+)$/i.exec(line);
    if (!link || week === undefined) return [];
    const [, title, url, note] = link;
    const language = /en español/i.test(note) ? 'es' : /en inglés/i.test(note) ? 'en' : undefined;
    return [{ id: `${source}:${week}:${url}`, title, url, description: note, category: module.category, source, kind: 'Bibliografía', placement: { moduleId, week }, bibliography: { language, note } }];
  });
}

const bibliographyResources = parseBibliography(moduleOneBibliography, 'Nexo-bibliografia-modulo-01.md', 'fundamentos');

const expandedResources = documentResources.filter((resource) => resource.placement);
const replacedByExpansion = (resource: Resource) => resource.source === 'Planificacion-DevOps-IA.md' && expandedResources.some((expanded) => expanded.title === resource.title);

const expansionFor = (base: Resource) => base.source === 'Planificacion-DevOps-IA.md' ? expandedResources.find((resource) => resource.title === base.title) : undefined;

export const initialResources = [...baseResources.map((base) => {
  const expansion = expansionFor(base);
  return expansion ? { ...base, ...expansion, id: base.id } : {
    ...base,
    material: documentResources.find((resource) => resource.source === base.source && resource.title === base.title)?.material,
  };
}), ...bibliographyResources, ...catalogResources, ...documentResources.filter((resource) =>
  !replacedByExpansion(resource) && !baseResources.some((base) => expansionFor(base)?.id === resource.id || (base.source === resource.source && base.title === resource.title)),
)];

export const questionBank: Question[] = [
  {
    id: 'q1',
    topic: 'Fundamentos',
    question: '¿Qué es un token en un modelo de lenguaje?',
    options: ['Un parámetro entrenado', 'Un fragmento de texto que el modelo procesa', 'Una GPU dedicada', 'Una respuesta validada'],
    correct: 1,
    explanation: 'Un token es una unidad de texto. Los tokens de entrada y salida determinan el contexto y parte del coste de inferencia.',
  },
  {
    id: 'q2',
    topic: 'Inferencia',
    question: '¿Qué mide principalmente el TTFT?',
    options: ['El tiempo hasta el primer token', 'El tamaño del modelo en disco', 'El número de parámetros', 'El tiempo de entrenamiento'],
    correct: 0,
    explanation: 'TTFT —time to first token— mide la latencia hasta recibir la primera parte de la respuesta.',
  },
  {
    id: 'q3',
    topic: 'Inferencia',
    question: '¿Para qué sirve PagedAttention en vLLM?',
    options: ['Para entrenar modelos más rápido', 'Para gestionar la caché KV con mayor eficiencia', 'Para cifrar las peticiones', 'Para reemplazar Kubernetes'],
    correct: 1,
    explanation: 'PagedAttention organiza la caché KV por bloques y reduce la fragmentación y el gasto de memoria GPU.',
  },
  {
    id: 'q4',
    topic: 'MLOps',
    question: '¿Cómo solicitas una GPU a un pod de Kubernetes con NVIDIA Device Plugin?',
    options: ['Con la etiqueta latest', 'Con el recurso nvidia.com/gpu', 'Con un volumen hostPath', 'Con un Service de tipo LoadBalancer'],
    correct: 1,
    explanation: 'El Device Plugin expone GPUs como recursos extendidos; se solicitan en las specifications del contenedor.',
  },
  {
    id: 'q5',
    topic: 'Plataforma',
    question: '¿Qué problema resuelve principalmente RAG?',
    options: ['Entrenar un modelo desde cero', 'Incorporar conocimiento externo recuperado al contexto del modelo', 'Comprimir siempre una GPU', 'Sustituir las pruebas de carga'],
    correct: 1,
    explanation: 'RAG recupera documentos relevantes y los añade al contexto para generar respuestas más informadas y trazables.',
  },
  {
    id: 'q6',
    topic: 'LLMOps',
    question: '¿Qué señal no basta para considerar sano un servicio de inferencia?',
    options: ['Latencia p95', 'Tasa de errores', 'Un HTTP 200 en todas las peticiones', 'Uso de GPU'],
    correct: 2,
    explanation: 'Un HTTP 200 puede ocultar una respuesta incorrecta o vacía. También hace falta evaluar la calidad y el contenido.',
  },
  {
    id: 'q7',
    topic: 'MLOps',
    question: '¿Qué es un despliegue canario?',
    options: ['Desplegar siempre en todos los nodos', 'Activar una nueva versión para un grupo reducido y representativo', 'Borrar la versión anterior', 'Reiniciar toda la flota'],
    correct: 1,
    explanation: 'Un canary limita el riesgo: se evalúa una minoría representativa antes de ampliar el despliegue.',
  },
  {
    id: 'q8',
    topic: 'Edge AI',
    question: '¿Cuál es el objetivo de exportar un modelo a ONNX?',
    options: ['Cambiar obligatoriamente sus pesos', 'Representarlo en un formato compatible con distintos runtimes', 'Eliminar la necesidad de evaluación', 'Aumentar siempre la precisión'],
    correct: 1,
    explanation: 'ONNX permite intercambiar modelos entre frameworks y runtimes; la equivalencia debe validarse con datos de prueba.',
  },
  {
    id: 'q9',
    topic: 'Edge AI',
    question: '¿Qué conviene conservar antes de una actualización OTA?',
    options: ['Solo los logs', 'La última versión funcional para poder revertir', 'La contraseña del dispositivo', 'El caché KV sin verificar'],
    correct: 1,
    explanation: 'Una versión conocida y funcional permite recuperar el servicio si la descarga o el arranque fallan.',
  },
  {
    id: 'q10',
    topic: 'Seguridad',
    question: '¿Cuál es una defensa frente a inyección de instrucciones en un agente?',
    options: ['Confiar en cualquier documento recuperado', 'Separar datos de instrucciones y aplicar permisos mínimos', 'Compartir todas las claves', 'Desactivar los logs'],
    correct: 1,
    explanation: 'Hay que tratar el contenido externo como dato no confiable, validar entradas y limitar los permisos de las herramientas.',
  },
];
