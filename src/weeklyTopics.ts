// Temas navegables del programa, en orden de semana (1–24).
export const weeklyTopics: readonly (readonly string[])[] = [
  ['Redes neuronales y parámetros', 'Tokens y contexto', 'Embeddings', 'Autoatención causal', 'Arquitectura Transformer', 'Modelos densos y mezcla de expertos'],
  ['HTTPX asíncrono y streaming', 'API con FastAPI', 'Gestión de fallos y pruebas', 'Empaquetado con Docker'],
  ['Fichas y licencias de modelos', 'Formatos y cuantización', 'Caché del Hub', 'Descargas reproducibles del Hub'],
  ['GPU y VRAM', 'Precisión numérica y cuantización', 'Estrategias de caché KV', 'Prefill y decode'],
  ['Capas en GPU y ventana de contexto', 'Concurrencia y caché KV', 'Pruebas con llama-bench'],
  ['PagedAttention', 'Procesamiento continuo por lotes', 'Reutilización de prefijos en vLLM', 'Métricas de vLLM'],
  ['SGLang', 'Arquitectura de NVIDIA Triton', 'TensorRT-LLM', 'Ollama'],
  ['TTFT, TPOT y latencia entre tokens', 'Percentiles y capacidad', 'Métricas de NVIDIA AIPerf', 'Coste de inferencia'],
  ['NVIDIA Container Toolkit', 'NVIDIA GPU Operator y Device Plugin', 'Solicitud de GPU en Kubernetes'],
  ['Selectores, afinidad y tolerations', 'GPU compartida por turnos', 'MIG y DRA'],
  ['Primer InferenceService de KServe', 'ServingRuntime y caché de modelos', 'Despliegues canarios con KServe'],
  ['HPA y métricas de colas', 'Escalado con KEDA y Prometheus', 'Arranque en frío'],
  ['Recorrido de una petición en LiteLLM', 'Balanceo y rutas alternativas', 'Presupuestos en LiteLLM'],
  ['Ingesta y recuperación documental', 'Búsqueda vectorial con Qdrant', 'Vectores en PostgreSQL con pgvector'],
  ['Amazon Bedrock', 'Amazon SageMaker', 'Buenas prácticas de Amazon EKS para IA', 'Terraform, IAM y conectividad privada'],
  ['Argo CD y Helm', 'Generador de listas de ApplicationSet', 'Cuotas y espacios de nombres', 'External Secrets'],
  ['DCGM Exporter', 'Prometheus y Grafana', 'Alertas de saturación, memoria y temperatura'],
  ['Trazas con Langfuse y OpenTelemetry', 'Registro de tokens, coste y latencia', 'Protección de entradas y respuestas'],
  ['Registro de modelos con MLflow', 'Versionado de prompts', 'Evaluaciones con Promptfoo', 'Conjuntos de evaluación y regresiones'],
  ['Despliegues seguros en GitLab CI', 'Validación antes de promover', 'Despliegue canario y reversión'],
  ['Recursos y herramientas MCP', 'Permisos de solo lectura en Kubernetes', 'Primer servidor MCP en Python'],
  ['Persistencia de LangGraph en Python', 'Sesiones y reintentos', 'Intervención humana en agentes'],
  ['Riesgos de las aplicaciones con LLM', 'Gestión de secretos y auditoría', 'Presupuestos en LiteLLM'],
  ['Integración de Private AI Platform', 'Validación de respuestas con k6', 'Pruebas de recuperación', 'Demostración operativa'],
];

export const comparableTopic = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/^arquitectura de los modelos/, 'arquitectura de modelos');
