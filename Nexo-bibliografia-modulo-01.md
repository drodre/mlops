# Nexo · Bibliografía técnica gratuita

**Módulo 01 · Fundamentos de IA**  
Ruta AI Platform Engineer · 4 semanas · 18 recursos

## Semana 1 · Arquitectura de los modelos de lenguaje

- [ ] [LLM Course · Capítulo 1](https://huggingface.co/learn/llm-course/es/chapter1/1) — Hugging Face · Curso en español. Columna vertebral de la semana: unidades 2, 3 y 6 el lunes, 4 y 8 el martes, y el quiz 1/7 y el examen 1/11 el domingo.
- [ ] [Tokenizadores · Unidad 2/4](https://huggingface.co/learn/llm-course/es/chapter2/4) — Hugging Face · Curso en español. Práctica guiada con el tokenizador: tokens, identificadores y ventana de contexto para los ejercicios del martes.
- [ ] [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) — Jay Alammar · Artículo ilustrado en inglés. Apoyo visual para la unidad 1/4: sigue los diagramas de autoatención e identifica las consultas, las claves y los valores.
- [ ] [Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course?hl=es) — Google · Curso en español. Refuerzo opcional de redes neuronales y embeddings para los ejercicios de aritmética del lunes y el martes.
- [ ] [Transformer Explainer](https://poloclub.github.io/transformer-explainer/) — Georgia Tech · Visualización interactiva en inglés. Escribe tu propio texto y observa tokenización, atención y muestreo (temperatura, top-k, top-p) con un GPT-2 real en el navegador.
- [ ] [Mixture of Experts Explained](https://huggingface.co/blog/moe) — Hugging Face · Artículo en inglés. Estudia cómo se seleccionan los expertos y por qué el número de parámetros activos por token no basta para calcular la memoria necesaria.

## Semana 2 · Python para infraestructura de IA

- [ ] [Concurrencia y async / await](https://fastapi.tiangolo.com/es/async/) — FastAPI · Documentación en español. Identifica qué operaciones de la pasarela pueden ceder el control mientras esperan la respuesta del servidor de inferencia.
- [ ] [llama.cpp · Servidor](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) — ggml-org · Documentación en inglés. Endpoints `/health`, `/v1/models` y `/v1/chat/completions`, y el modo streaming que imita la API de OpenAI.
- [ ] [OpenAI API · Chat Completions](https://platform.openai.com/docs/api-reference/chat/create) — OpenAI · Referencia en inglés. Interfaz de streaming (`delta`, `finish_reason`) que tu pasarela debe hablar con el mismo dialecto.
- [ ] [Pydantic Settings](https://docs.pydantic.dev/latest/concepts/pydantic_settings/) — Pydantic · Documentación en inglés. Configuración del servicio mediante variables de entorno con validación.

## Semana 3 · Hugging Face y gestión de modelos

- [ ] [Downloading files](https://huggingface.co/docs/huggingface_hub/en/package_reference/file_download) — Hugging Face Hub · Referencia de la API en inglés. Compara `hf_hub_download` y `snapshot_download`. Revisa cómo fijar una revisión mediante el identificador de un commit para repetir una descarga.
- [ ] [Guía de la CLI `hf`](https://huggingface.co/docs/huggingface_hub/main/en/guide/cli) — Hugging Face Hub · Documentación en inglés. Descarga y gestión de repositorios desde la terminal; úsala el lunes y el jueves.
- [ ] [Referencia de HfApi](https://huggingface.co/docs/huggingface_hub/main/en/package_reference/hf_api) — Hugging Face Hub · Referencia de la API en inglés. Búsqueda, filtros y metadatos desde Python: la base del `search` y del `info` del inventario.
- [ ] [Caché del Hub](https://huggingface.co/docs/huggingface_hub/en/guide/cache) — Hugging Face Hub · Documentación en inglés. Estructura de blobs, snapshots y refs; lectura del viernes.

## Semana 4 · GPU, memoria y rendimiento

- [ ] [Estrategias de caché KV](https://huggingface.co/docs/transformers/es/kv_cache) — Hugging Face Transformers · Documentación en español. Compara las estrategias de caché según el consumo de memoria y la latencia. Identifica cuáles tienen un equivalente en tu motor de inferencia.
- [ ] [llama.cpp](https://github.com/ggml-org/llama.cpp) — ggml-org · Repositorio y documentación en inglés. Localiza las instrucciones de inferencia con GGUF y las pruebas con `llama-bench`. Registra la versión del motor y compara dos configuraciones de capas en GPU con el mismo modelo.
- [ ] [Monitorización con NVML](https://docs.nvidia.com/deploy/nvml-api/latest/) — NVIDIA · Documentación de la API en inglés. Apartados de memoria de dispositivo, de host y de contexto; lectura del viernes.
- [ ] [llama-bench](https://github.com/ggml-org/llama.cpp/blob/master/tools/llama-bench/README.md) — ggml-org · Documentación de la herramienta en inglés. Medición por lotes de prefill y decode; base de la matriz del sábado.
