# Nexo · AI Platform Engineer

40 recursos para 24 semanas. Los títulos y las prácticas son propuestas para Nexo. ES y EN indican el idioma de la fuente. Las prácticas con servicios externos o GPU pueden requerir infraestructura adicional.

## Fundamentos de IA

### Semana 1

- [ ] [Transformers en acción](https://huggingface.co/learn/llm-course/es/chapter1/3) · ES  
  Elige tres tareas de lenguaje y define una entrada y una salida de ejemplo para cada una.

- [ ] [Tokenizadores](https://huggingface.co/learn/llm-course/es/chapter2/4) · ES  
  Compara una frase en castellano y un manifiesto YAML con el mismo tokenizador. Guarda tokens e identificadores.

- [ ] [Modelos densos y mezcla de expertos](https://huggingface.co/blog/moe) · EN  
  Compara dos fichas de modelos. Separa parámetros totales y activos y explica cuáles intervienen en el almacenamiento.

- [ ] [Proyectos de Python con uv](https://docs.astral.sh/uv/concepts/projects/) · EN  
  Crea el proyecto del analizador y comprueba que puedes reconstruir el entorno con el fichero de bloqueo.

- [ ] [Inspección de GGUF con gguf_dump](https://github.com/ggml-org/llama.cpp/blob/master/gguf-py/gguf/scripts/gguf_dump.py) · EN  
  Genera un inventario JSON con CPU, RAM, GPU, tamaño del fichero, arquitectura y contexto declarado. Marca los campos ausentes como null.

### Semana 2

- [ ] [HTTPX asíncrono y streaming](https://www.python-httpx.org/async/) · EN  
  Consulta llama-server en ambos modos. Registra el tiempo hasta el primer contenido y el tiempo total.

- [ ] [API con FastAPI](https://fastapi.tiangolo.com/es/tutorial/) · ES  
  Implementa /health y /models. Prueba también el comportamiento cuando el motor está apagado.

- [ ] [Concurrencia y async / await](https://fastapi.tiangolo.com/es/async/) · ES  
  Identifica qué operaciones de la pasarela pueden ceder el control mientras esperan la respuesta del servidor de inferencia.

### Semana 3

- [ ] [Descargas reproducibles del Hub](https://huggingface.co/docs/huggingface_hub/main/en/package_reference/file_download) · EN  
  Descarga un fichero pequeño fijando la revisión y registra repositorio, revisión, ruta y tamaño.

- [ ] [Fichas y licencias de modelos](https://huggingface.co/docs/hub/model-cards) · EN  
  Abre la ficha de un modelo del Hub y localiza la licencia declarada en los metadatos YAML y en el cuerpo de la ficha; registra ambos valores.

- [ ] [Formatos y cuantización](https://huggingface.co/docs/hub/gguf) · EN  
  Compara dos variantes cuantizadas del mismo modelo en el Hub (p. ej. Q4_K_M y Q8_0) y anota el tamaño de cada fichero y la cuantización declarada.

- [ ] [Cuantización con Transformers](https://huggingface.co/docs/transformers/main/en/quantization/overview) · EN  
  Identifica tres métodos de cuantización cubiertos (GPTQ, AWQ y bitsandbytes) y describe para qué escenario sirve cada uno.

- [ ] [Safetensors](https://huggingface.co/docs/safetensors/index) · EN  
  Inspecciona las cabeceras de un fichero .safetensors y explica por qué este formato evita ejecutar código al cargarlo.

- [ ] [Caché del Hub](https://huggingface.co/docs/huggingface_hub/en/guide/cache) · EN  
  Descarga un repositorio pequeño, localiza su ruta dentro del caché, cambia HF_HOME y comprueba que la siguiente descarga se crea en la ruta nueva.

### Semana 4

- [ ] [Estrategias de caché KV](https://huggingface.co/docs/transformers/kv_cache) · EN  
  Predice cómo variará la memoria al duplicar el contexto. Comprueba en llama.cpp cuándo se reserva la caché.

- [ ] [Monitorización con NVML](https://docs.nvidia.com/deploy/nvml-api/latest/) · EN  
  Registra VRAM libre y usada antes de cargar el modelo, después de cargarlo y durante la generación.

## Inferencia y optimización

### Semana 5

- [ ] [Inferencia con llama.cpp](https://github.com/ggml-org/llama.cpp) · EN  
  Sirve un GGUF local y documenta versión, capas en GPU, contexto y configuración de la caché.

- [ ] [Pruebas con llama-bench](https://github.com/ggml-org/llama.cpp/blob/master/tools/llama-bench/README.md) · EN  
  Compara dos repartos de capas con el mismo GGUF. Separa procesamiento de entrada y generación.

### Semana 6

- [ ] [Reutilización de prefijos en vLLM](https://docs.vllm.ai/en/v0.35.0/features/automatic_prefix_caching/) · EN  
  Diseña dos series de peticiones con prefijo común y variable. Compara el tiempo hasta el primer token si dispones de hardware compatible.

### Semana 7

- [ ] [Arquitectura de NVIDIA Triton](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/architecture.html) · EN  
  Dibuja la ruta de una petición y compara la gestión de colas y lotes con llama.cpp y vLLM.

### Semana 8

- [ ] [Métricas de NVIDIA AIPerf](https://docs.nvidia.com/aiperf/v0.7.0/reference/ai-perf-metrics-reference) · EN  
  Define TTFT, ITL y TPOT. Publica p50 y p95 junto con tamaño de muestra, concurrencia y longitudes de entrada y salida.

## Kubernetes y GPU

### Semana 9

- [ ] [Solicitud de GPU en Kubernetes](https://kubernetes.io/docs/tasks/manage-gpus/scheduling-gpus/) · EN  
  Crea un pod que solicite una GPU y comprueba los eventos de planificación y los recursos asignables del nodo.

### Semana 10

- [ ] [GPU compartida por turnos](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-sharing.html) · EN  
  Diseña una prueba con dos pods. Explica qué ocurre si ambos necesitan casi toda la VRAM.

### Semana 11

- [ ] [Primer InferenceService de KServe](https://kserve.github.io/website/docs/getting-started/predictive-first-isvc) · EN  
  Despliega el predictor de ejemplo, envía una petición y guarda la respuesta y las condiciones del recurso.

### Semana 12

- [ ] [Escalado con KEDA y Prometheus](https://keda.sh/docs/2.21/scalers/prometheus/) · EN  
  Diseña una consulta que devuelva la cola pendiente y define el umbral. Mide el arranque en frío si tienes un clúster.

## Plataforma privada de IA

### Semana 13

- [ ] [Recorrido de una petición en LiteLLM](https://docs.litellm.ai/docs/proxy/architecture) · EN  
  Traza la ruta entre cliente y dos proveedores. Documenta cómo comprobarías la recuperación ante un fallo.

### Semana 14

- [ ] [Búsqueda vectorial con Qdrant](https://qdrant.tech/documentation/quickstart/) · EN  
  Indexa diez fragmentos de tus apuntes y registra los tres primeros resultados de cinco consultas.

- [ ] [Vectores en PostgreSQL con pgvector](https://github.com/pgvector/pgvector) · EN  
  Repite las consultas con los mismos vectores y distancia. Compara resultados y esfuerzo operativo.

### Semana 15

- [ ] [Buenas prácticas de Amazon EKS para IA](https://docs.aws.amazon.com/pdfs/eks/latest/best-practices/eks-bpg.pdf#page=621) · EN  
  Busca AI/ML en la guía. Dibuja una arquitectura con nodos GPU, almacenamiento y permisos. Estima el coste sin aprovisionar recursos.

### Semana 16

- [ ] [Generador de listas de ApplicationSet](https://argo-cd.readthedocs.io/en/release-3.2/operator-manual/applicationset/Generators-List/) · EN  
  Genera aplicaciones para dos entornos y revisa las diferencias en namespace y valores de Helm.

## LLMOps y fiabilidad

### Semana 17

- [ ] [Métricas de vLLM](https://docs.vllm.ai/en/latest/design/metrics/) · EN  
  Diseña un panel de cola, latencia y caché KV. Contrasta los nombres con /metrics de tu versión.

### Semana 18

- [ ] [Trazas con Langfuse y OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) · EN  
  Correlaciona la petición al proxy con la inferencia mediante un identificador de traza y omite el contenido sensible.

### Semana 19

- [ ] [Evaluaciones con Promptfoo](https://www.promptfoo.dev/docs/guides/) · EN  
  Define diez casos con criterios de aceptación y compara dos versiones de un prompt.

- [ ] [Registro de modelos con MLflow](https://mlflow.org/docs/latest/ml/model-registry/workflow) · EN  
  Registra dos versiones y documenta cómo reasignar un alias tras detectar una regresión.

### Semana 20

- [ ] [Despliegues seguros en GitLab CI](https://docs.gitlab.com/ci/environments/deployment_safety/) · EN  
  Diseña un pipeline que evite despliegues simultáneos y bloquee la promoción si falla la evaluación.

## Agentes y producción

### Semana 21

- [ ] [Primer servidor MCP en Python](https://py.sdk.modelcontextprotocol.io/get-started/first-steps/) · EN  
  Adapta el ejemplo para listar pods de un namespace de pruebas con permisos de solo lectura.

### Semana 22

- [ ] [Persistencia de LangGraph en Python](https://docs.langchain.com/oss/python/langgraph/persistence) · EN  
  Interrumpe y reanuda una sesión. Verifica que una segunda sesión conserva un estado independiente.

### Semana 23

- [ ] [Riesgos de las aplicaciones con LLM](https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/) · EN  
  Relaciona tres riesgos con tu plataforma y define para cada uno un control y una prueba de aceptación.

- [ ] [Presupuestos en LiteLLM](https://docs.litellm.ai/docs/proxy/users/) · EN  
  Diseña límites por equipo y comprueba con peticiones simuladas qué sucede al agotarlos.

### Semana 24

- [ ] [Validación de respuestas con k6](https://grafana.com/docs/k6/latest/using-k6/checks/) · EN  
  Comprueba estado HTTP y contenido durante una prueba de carga. Simula la caída de un proveedor y documenta tiempo de recuperación y errores.

