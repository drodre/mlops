export type ModuleProgramme = {
  objective: string;
  weeks: { topic: string; scope: string }[];
  deliverable: string;
};

// Programas de la ruta AI Platform Engineer, basados en Planificacion-DevOps-IA.md.
export const programmes: Record<string, ModuleProgramme> = {
  fundamentos: {
    objective: 'Explicar cómo funciona un modelo de lenguaje, servirlo con una API e identificar qué limita su ejecución en un equipo local.',
    weeks: [
      { topic: 'Arquitectura de los modelos de lenguaje', scope: 'Capítulo 1 del curso de LLMs de Hugging Face: tareas, arquitecturas, atención y generación. Tokens, MoE y relación entre parámetros y memoria.' },
      { topic: 'Python para infraestructura de IA', scope: 'HTTP asíncrono y streaming, FastAPI, gestión de fallos, pruebas y empaquetado con Docker.' },
      { topic: 'Hugging Face y gestión de modelos', scope: 'Fichas, licencias, formatos, caché y descargas con revisiones reproducibles.' },
      { topic: 'GPU, memoria y rendimiento', scope: 'VRAM, precisión numérica, cuantización, caché KV y mediciones de prefill y decode.' },
    ],
    deliverable: 'Inventario reproducible de modelos, pasarela API y un informe que justifique qué configuración funciona mejor en tu GPU.',
  },
  inferencia: {
    objective: 'Elegir un motor de inferencia y justificar su configuración con mediciones de latencia, memoria y capacidad.',
    weeks: [
      { topic: 'Inferencia local con llama.cpp', scope: 'Capas en GPU, contexto, concurrencia, caché KV y mediciones con llama-bench.' },
      { topic: 'Servicio de modelos con vLLM', scope: 'PagedAttention, procesamiento continuo por lotes, reutilización de prefijos y métricas.' },
      { topic: 'Selección de motores de inferencia', scope: 'Comparar SGLang, NVIDIA Triton, TensorRT-LLM y Ollama según hardware y carga.' },
      { topic: 'Benchmark de inferencia', scope: 'TTFT, TPOT, latencia entre tokens, percentiles, capacidad y coste por carga.' },
    ],
    deliverable: 'Benchmark reproducible con configuraciones, gráficas y una recomendación para cada perfil de carga evaluado.',
  },
  kubernetes: {
    objective: 'Desplegar y escalar un servicio de modelos con GPU en Kubernetes, con una configuración reproducible.',
    weeks: [
      { topic: 'Integración de GPU con Kubernetes', scope: 'Controladores, Container Toolkit, Device Plugin, GPU Operator y solicitud de GPU desde un pod.' },
      { topic: 'Planificación y uso compartido de GPU', scope: 'Selectores, afinidad, taints, tolerations, MIG, uso por turnos y DRA.' },
      { topic: 'Servicio de modelos con KServe', scope: 'InferenceService, ServingRuntime, caché de modelos y despliegues canarios.' },
      { topic: 'Escalado y arranque en frío', scope: 'HPA, KEDA, métricas de colas, uso de caché y medición del tiempo de arranque.' },
    ],
    deliverable: 'Despliegue de infraestructura y servicio de modelos reproducible mediante Helm y GitOps.',
  },
  plataforma: {
    objective: 'Integrar inferencia, recuperación documental y despliegue automatizado en una plataforma privada de IA.',
    weeks: [
      { topic: 'Pasarela de modelos con LiteLLM', scope: 'Proveedores, gestión de claves, balanceo, rutas alternativas, límites y presupuestos.' },
      { topic: 'RAG y almacenamiento vectorial', scope: 'Ingesta y recuperación documental, comparación de Qdrant y pgvector.' },
      { topic: 'Infraestructura de IA en AWS', scope: 'Bedrock, SageMaker, EKS con GPU, almacenamiento, IAM y conectividad privada con Terraform.' },
      { topic: 'Autoservicio y GitOps', scope: 'Argo CD, ApplicationSets, Helm, espacios de nombres, cuotas y External Secrets.' },
    ],
    deliverable: 'Primera versión de Private AI Platform, con acceso a modelos, recuperación documental y despliegue automatizado.',
  },
  llmops: {
    objective: 'Observar la plataforma, detectar regresiones y decidir con evidencia si promover o revertir una versión.',
    weeks: [
      { topic: 'Observabilidad de infraestructura e inferencia', scope: 'DCGM, Prometheus y Grafana para memoria, temperatura, saturación y alertas.' },
      { topic: 'Trazabilidad de peticiones', scope: 'Langfuse y OpenTelemetry: tokens, coste, latencia, errores y protección de datos de entrada y salida.' },
      { topic: 'Evaluación y registro de modelos', scope: 'MLflow, versionado de prompts, conjuntos de evaluación, Promptfoo y detección de regresiones.' },
      { topic: 'Entrega continua de modelos', scope: 'GitLab CI, validaciones de rendimiento y calidad, promoción canaria y reversión.' },
    ],
    deliverable: 'Pipeline que demuestre registro, evaluación, despliegue, monitorización y reversión de un modelo.',
  },
  agentes: {
    objective: 'Integrar agentes y herramientas con permisos acotados, y demostrar que la plataforma se puede operar y recuperar.',
    weeks: [
      { topic: 'Model Context Protocol (MCP)', scope: 'Recursos, herramientas y permisos mediante un servidor de solo lectura para Kubernetes.' },
      { topic: 'Flujos de agentes con LangGraph', scope: 'Contexto, estado, sesiones, reintentos e intervención humana.' },
      { topic: 'Seguridad y FinOps', scope: 'Prevención de inyección de instrucciones, gestión de secretos, auditoría y presupuestos.' },
      { topic: 'Integración y validación de la plataforma', scope: 'Integración de servicios, pruebas de carga y recuperación, y preparación de la demostración.' },
    ],
    deliverable: 'Private AI Platform documentada, con una demostración que incluya métricas, evaluación y recuperación ante fallos.',
  },
};
