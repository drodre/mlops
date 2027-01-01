# Nexo · Módulo 01 · Fundamentos de IA

**30 horas · 4 semanas · 4 entregas**  
La primera semana sigue una petición desde el texto hasta la predicción del siguiente token, con el capítulo 1 del curso de LLMs de Hugging Face como teoría. Las semanas 2, 3 y 4 adoptan el mismo formato día a día. Usa el repositorio `ai-platform-engineering-lab` para reunir los resultados.

## Rutina semanal

Repetir durante cuatro semanas para completar 30 horas.

| Día | Actividad | Tiempo |
| --- | --- | ---: |
| Lunes | Estudiar los fundamentos de la semana | 1 h |
| Martes | Seguir la formación y resolver ejercicios | 1 h |
| Miércoles | Descansar | — |
| Jueves | Realizar el laboratorio | 1 h |
| Viernes | Leer documentación técnica en inglés | 30 min |
| Sábado | Desarrollar el proyecto semanal | 3 h |
| Domingo | Evaluar resultados y documentar el trabajo | 1 h |
| **Total** | | **7 h 30 min** |


## Semana 1 · De los tokens al hardware

**Pregunta de partida.** Si un modelo MoE tiene 35 000 millones de parámetros y activa unos 3000 millones por token, ¿basta con reservar memoria para estos últimos? Escribe tu hipótesis antes de comenzar y revísala el domingo.

La teoría sigue el capítulo 1 del curso de LLMs de Hugging Face, disponible en español. Cada bloque indica la unidad del curso que lo respalda y termina con un ejercicio propio: el curso explica el concepto y el ejercicio lo aplica a tu plataforma. Las lecturas son selectivas. El miércoles queda libre.

### Lunes · ¿Qué son y qué hacen los LLM? · 60 min

**1. NLP y modelos de lenguaje · 20 min**  
Lee la unidad 1/2 del curso: del aprendizaje automático clásico a los Transformers, y qué convierte un modelo de lenguaje en un LLM. Los pesos y sesgos son parámetros aprendidos; las activaciones dependen de la entrada.

Calcula ReLU(2 × 0,5 + 3 × (−1) + 1), donde ReLU conserva los positivos y devuelve cero en los demás casos. Repite con la segunda entrada igual a 0. ¿Qué ha cambiado sin volver a entrenar la red?

**2. Qué pueden hacer los Transformers · 20 min**  
Lee la unidad 1/3: las familias de tareas que resuelven estos modelos y la diferencia entre usar un modelo ya entrenado y entrenarlo desde cero.

Elige tres tareas de lenguaje y define una entrada y una salida de ejemplo para cada una. Al menos una debe ser generación de texto, que es la que usará tu plataforma.

**3. Arquitecturas Transformer · 20 min**  
Lee la unidad 1/6: arquitecturas de codificador, decodificador y secuencia a secuencia (BERT, la familia GPT y T5). Los LLM actuales que vas a desplegar son decodificadores.

Dibuja el recorrido de un decodificador desde los embeddings hasta la proyección final e identifica dónde se mezclan posiciones. En un MoE, el enrutador selecciona expertos para cada token en determinadas capas. Anota qué pesos podrían hacer falta para el siguiente token aunque no se hayan usado en el actual.

### Martes · ¿Cómo funcionan y cómo generan? · 60 min

**4. Tokens y contexto · 20 min**  
Lee la unidad 2/4 del capítulo 2: el tokenizador convierte texto en identificadores y un token puede representar una palabra, parte de ella o un signo. La plantilla de chat también consume espacio y, en un decodificador, el historial y la respuesta comparten la ventana de contexto.

Compara «El pod está pendiente» y «status: Pending» con el mismo tokenizador. Registra texto, identificadores y recuento. Si el servidor admite 8192 tokens y la entrada completa ocupa 7000, calcula el margen para responder.

**5. Embeddings y autoatención causal · 20 min**  
Lee la unidad 1/4: el identificador busca una fila en una tabla de vectores y cada posición genera una consulta (Q), una clave (K) y un valor (V) por cabeza de atención. La máscara causal impide mirar posiciones futuras.

Calcula el tamaño de una tabla con 32 000 filas, 4096 componentes por fila y 2 bytes por componente, y distingue esta tabla de la memoria del modelo completo. Numera cuatro posiciones y anota, para cada una, las posiciones que puede consultar, incluida ella misma. Explica por qué conservar claves y valores anteriores evita recalcularlos al generar otro token.

**6. Entrenamiento y generación de texto · 20 min**  
Lee la parte de entrenamiento de la unidad 1/4 y la unidad 1/8: en el preentrenamiento y el ajuste fino se actualizan los pesos, pero durante la inferencia permanecen fijos. El servidor procesa la entrada (*prefill*) y genera tokens sucesivos (*decode*) eligiendo cada uno entre las puntuaciones de la proyección final, con estrategias como *greedy* o muestreo con temperatura. El motivo de parada lo decide el servidor; lo comprobarás el jueves.

Clasifica tres operaciones y justifica si cambian los pesos del modelo original. Añadir un mensaje al historial, entrenar un adaptador LoRA con la base congelada y continuar el preentrenamiento de todos los parámetros.

### Jueves · Laboratorio local · 60 min

- **15 min.** Ejecuta `lscpu`, `free -h` y, si hay NVIDIA, `nvidia-smi`. Registra host y fecha. En Imladris, registra la GPU integrada por separado y evita sumar memoria compartida dos veces.
- **20 min.** Inspecciona un GGUF local con gguf_dump. Busca `general.architecture` y los campos de su arquitectura para contexto, dimensión de embedding, bloques y expertos. Distingue el contexto declarado del configurado en el servidor.
- **15 min.** Repite una petición breve al mismo modelo con límites de 16 y 64 tokens de salida. Fija el resto de parámetros y anota la salida real y el motivo de parada. El límite es un máximo.
- **10 min.** Anota qué pudiste medir y qué solo pudiste leer en los metadatos. Si falta un segundo modelo, compara con su ficha sin descargar pesos adicionales.

### Viernes · Lectura técnica en inglés · 30 min

Lee los apartados sobre expertos y memoria de *Mixture of Experts Explained*. Define en una frase cada término en español: *router*, *active parameters*, *weights*, *offloading* y *KV cache*. Explica qué parte del consumo puede desplazarse de VRAM a RAM.

### Sábado · Model Architecture Analyzer · 180 min

1. **30 min.** Inicializa el proyecto con uv. Añade psutil y gguf. Define la entrada con argparse o Typer.
2. **45 min.** Recoge CPU, RAM y GPU con psutil y subprocess. Si falta nvidia-smi, registra el motivo y continúa.
3. **60 min.** Recorre una ruta con pathlib e inspecciona metadatos sin iniciar inferencia. Conserva la ruta y el tamaño de cada fichero. Identifica los fragmentos de un mismo modelo para evitar contarlos como modelos independientes.
4. **45 min.** Exporta JSON y documenta el comando de ejecución. Prueba un directorio vacío y un modelo con un campo ausente.

**Criterio de aceptación.** El JSON distingue datos del equipo, del modelo y de la ejecución. Usa null para valores desconocidos. No deduzcas la VRAM utilizada a partir del tamaño del fichero ni los parámetros activos a partir del nombre.

### Domingo · Autoevaluación y documentación · 60 min

Dedica 15 minutos al quiz (unidad 1/7, solo en inglés) y al examen (unidad 1/11) del capítulo 1 del curso. A continuación, responde las preguntas de la tabla sin consultar las soluciones y dedica el resto del tiempo a revisar el inventario, justificar tu hipótesis inicial y documentar cómo reproducir la práctica.

| Pregunta | Solución razonada |
|---|---|
| ¿Qué devuelve la neurona en las dos pruebas? | 0 y 2. Cambia la activación porque cambian las entradas. Los pesos son idénticos. |
| ¿Cuántos tokens quedan? | 1192 como máximo, suponiendo que la entrada ya incluye todos los tokens especiales y no hay más reservas. |
| ¿Cuánto ocupa la tabla? | 262 144 000 bytes, equivalentes a 250 MiB. No incluye los bloques Transformer. |
| ¿Qué posiciones son visibles? | 1, luego 1–2, luego 1–3 y finalmente 1–4. En total hay diez pares permitidos. |
| ¿Qué modifica la base? | Solo el preentrenamiento completo. LoRA actualiza el adaptador y el historial cambia la entrada. |
| ¿Basta con reservar memoria para los expertos activos? | No. Distintos tokens pueden elegir otros expertos. Hay que almacenar o poder cargar los demás pesos, además de reservar espacio para la caché KV y los búferes de trabajo. |

### Biblioteca de la semana 1

- [NLP y modelos de lenguaje · Unidad 1/2](https://huggingface.co/learn/llm-course/es/chapter1/2) · ES
- [Qué pueden hacer los Transformers · Unidad 1/3](https://huggingface.co/learn/llm-course/es/chapter1/3) · ES
- [Cómo funcionan los Transformers · Unidad 1/4](https://huggingface.co/learn/llm-course/es/chapter1/4) · ES
- [Arquitecturas Transformer · Unidad 1/6](https://huggingface.co/learn/llm-course/es/chapter1/6) · ES
- [Inferencia y generación de texto · Unidad 1/8](https://huggingface.co/learn/llm-course/es/chapter1/8) · ES
- [Tokenizadores · Unidad 2/4](https://huggingface.co/learn/llm-course/es/chapter2/4) · ES
- [Quiz del capítulo 1 · Unidad 1/7](https://huggingface.co/learn/llm-course/chapter1/7) · EN
- [Examen del capítulo 1 · Unidad 1/11](https://huggingface.co/learn/llm-course/es/chapter1/11) · ES
- [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) · EN
- [Transformer Explainer (interactivo, GPT-2 en el navegador)](https://poloclub.github.io/transformer-explainer/) · EN
- [Modelos densos y mezcla de expertos](https://huggingface.co/blog/moe) · EN
- [Redes neuronales y parámetros](https://developers.google.com/machine-learning/crash-course/neural-networks?hl=es) · ES
- [Proyectos de Python con uv](https://docs.astral.sh/uv/concepts/projects/) · EN
- [Inspección de GGUF con gguf_dump](https://github.com/ggml-org/llama.cpp/blob/master/gguf-py/gguf/scripts/gguf_dump.py) · EN

## Semana 2 · Python para infraestructura de IA

**Objetivos de la semana.** Consumir la API de llama.cpp con HTTPX y asyncio (respuestas completas y en streaming). Crear una API con FastAPI y Pydantic (`/health`, `/models`, `/v1/chat/completions`, `/metrics`, `/hardware`). Añadir tiempos de espera, reintentos, registros y configuración por variables de entorno. Pruebas con pytest y empaquetado con Docker.

**Pregunta de partida.** Si el motor de inferencia tarda 60 segundos en responder, ¿qué está esperando tu pasarela mientras tanto y cuántos recursos consume por petición? Escribe tu hipótesis sobre timeouts, reintentos y concurrencia, y revísala el domingo apagando `llama-server` a mitad de una petición.

Cada bloque indica el recurso que lo respalda y termina con un ejercicio propio: el recurso explica el concepto y el ejercicio lo aplica a tu plataforma. El miércoles queda libre.

### Lunes · HTTP asíncrono y la API de llama.cpp · 60 min

**1. HTTPX asincrónico y streaming · 20 min**  
Lee la documentación de async de HTTPX: clientes, peticiones y respuestas en streaming. La pasarela no debe bloquear el bucle de eventos mientras espera al motor.

Recorre en pseudocódigo el flujo de una petición con streaming: abrir cliente, enviar, iterar líneas, cerrar. Anota en qué puntos el bucle de eventos puede atender otras peticiones y qué ocurre si una de esas llamadas es síncrona.

**2. La API de llama-server · 20 min**  
Revisa el README del servidor de llama.cpp: `/health`, `/v1/models` y `/v1/chat/completions`, con compatibilidad con la API de OpenAI y streaming mediante SSE.

Con `curl` haz una petición completa y otra con `"stream": true` (añade `-N` para ver los chunks). Registra el formato de las líneas (`data:`, `delta`, `[DONE]`) y el motivo de parada.

**3. Concurrencia en FastAPI · 20 min**  
Lee la unidad de concurrencia y async/await de la documentación de FastAPI en español.

Clasifica las operaciones de tu pasarela: leer la lista de modelos, reenviar un chat, agregar métricas. Marca cuáles esperan E/S y cuáles consumen CPU, y justifica cuáles deben ser `async` y cuáles pueden ser `def`.

### Martes · FastAPI, Pydantic y resiliencia · 60 min

**4. FastAPI y Pydantic · 20 min**  
Sigue los primeros pasos del tutorial de FastAPI: rutas, cuerpos de petición y validación automática.

Define los modelos Pydantic de la pasarela: un mensaje (`role`, `content`), una petición de chat (`messages`, `max_tokens`, `temperature`, `stream`) y su respuesta. Anota qué devuelve FastAPI ante un cuerpo inválido y con qué código.

**5. Diseño de la pasarela · 20 min**  
Relaciona los cinco endpoints con su comportamiento: `/health` (pasarela y motor), `/models` (proxy), `/v1/chat/completions` (completo y streaming), `/metrics` y `/hardware`.

Escribe la tabla de decisiones: petición → fallo → código → mensaje. Cubre al menos modelo inexistente, motor caído, tiempo de espera agotado y cuerpo inválido.

**6. Tiempos de espera, reintentos y configuración · 20 min**  
Revisa los timeouts de HTTPX (conexión, lectura, escritura, pool), los reintentos con espera progresiva y la configuración con pydantic-settings.

Define tu política antes de programarla: ¿qué errores se reintentan (conexión, 5xx, 429) y cuáles no (4xx)? ¿Cuántos intentos máximo? ¿Qué timeout por fase? ¿Qué variables de entorno expone el servicio (`LLAMA_BASE_URL`, `GATEWAY_TIMEOUT_S`, `RETRY_MAX`)?

### Miércoles · Descanso

### Jueves · Laboratorio local · 60 min

- **15 min.** Arranca `llama-server` con un GGUF pequeño (como el LFM3-1.7B local). Comprueba `/health` y `/v1/models` con curl. Registra versión, puerto y modelo cargado.
- **20 min.** Desde Python con HTTPX, repite la petición en modo completo y en streaming. Mide el tiempo hasta el primer contenido (TTFT) y el tiempo total, e imprime cada chunk con su marca de tiempo.
- **15 min.** Simula un fallo: detén el motor (o apunta a un puerto equivocado). Registra el comportamiento en crudo y después con un timeout de 5 segundos: qué excepción aparece y cuánto tarda en fallar.
- **10 min.** Anota qué mediste y qué solo inferiste. Lista los tres comportamientos que la pasarela debe gestionar: motor caído, motor lento y modelo inexistente.

### Viernes · Lectura técnica en inglés · 30 min

Lee la referencia de Chat Completions de la API de OpenAI, con atención a `stream`, `delta` y `finish_reason`; llama-server imita esa interfaz. Define en una frase cada término en español: *delta*, *finish_reason*, *SSE* y *temperature*. Señala qué campos debe reenviar tu pasarela tal cual y cuáles genera ella misma.

### Sábado · LLM API Gateway · 180 min

1. **30 min.** Inicializa el proyecto con uv. Añade fastapi, uvicorn, httpx, pydantic-settings y pytest. Define la configuración por variables de entorno y la estructura del paquete.
2. **50 min.** Implementa `/health` (estado del motor sin tumbar la pasarela), `/models` (proxy al motor) y `/v1/chat/completions` en modo completo y streaming con `StreamingResponse`. Reutiliza un único `AsyncClient` durante toda la vida del servicio.
3. **45 min.** Añade `/metrics` y `/hardware`, timeouts por fase, reintentos con espera progresiva solo para errores reintentables y registros estructurados con el identificador de cada petición.
4. **55 min.** Escribe pruebas con pytest sin necesidad del motor real (mock o monkeypatch): validación de entrada, `/health` con motor caído y parseo del streaming. Crea el Dockerfile, construye la imagen y documenta los comandos.

**Criterio de aceptación.** El contenedor responde con el motor encendido y apagado, reflejando el estado del motor sin dejar de vivir. El streaming llega por trozos (el TTFT es claramente menor que el tiempo total, verificable con `curl -N`). Los reintentos tienen límite y se ven en los registros. `pytest` pasa sin motor. El README documenta build, ejecución y pruebas.

### Domingo · Autoevaluación y documentación · 60 min

Reproduce los dos fallos del jueves contra la pasarela ya construida y guarda la salida. Dedica 15 minutos a responder las preguntas de la tabla sin consultar las soluciones y el resto a revisar el código, justificar tu hipótesis inicial y documentar cómo reproducir la práctica.

| Pregunta | Solución razonada |
|---|---|
| ¿Qué pasa si un endpoint `async` hace una llamada HTTPX síncrona? | Bloquea el bucle de eventos: el resto de peticiones esperan aunque el motor responda rápido. Se evita con `AsyncClient` o declarando el endpoint como `def`. |
| ¿Qué debe devolver `/health` con el motor caído? | La pasarela sigue viva, así que informa del estado: p. ej. 503 con el detalle, o 200 con un campo `engine: down`. Lo importante es que la elección esté documentada. |
| ¿Qué errores merecen reintento? | Errores de conexión, timeouts de lectura, 5xx y 429. No los 4xx de validación. Siempre con número máximo de intentos y espera progresiva. |
| ¿Cómo demuestras que el streaming es real? | Con marcas de tiempo por chunk: el TTFT debe ser muy menor que el tiempo total y la última línea debe ser `[DONE]`. |
| ¿Por qué un único `AsyncClient` para todo el servicio? | Reutiliza el pool de conexiones (keep-alive). Crear uno por petición desperdicia la apertura de TCP y puede agotar descriptores. |
| ¿Qué riesgo hay en guardar métricas en memoria? | Estructuras no acotadas por petición o usuario son una fuga de memoria. Agrega en contadores acotados o usa un cliente Prometheus. |

### Biblioteca de la semana 2

- [HTTPX asíncrono y streaming](https://www.python-httpx.org/async/) · EN
- [API con FastAPI](https://fastapi.tiangolo.com/es/tutorial/) · ES
- [Concurrencia y async / await](https://fastapi.tiangolo.com/es/async/) · ES
- [llama.cpp · Documentación del servidor](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) · EN
- [OpenAI API · Chat Completions y streaming](https://platform.openai.com/docs/api-reference/chat/create) · EN
- [Pydantic Settings](https://docs.pydantic.dev/latest/concepts/pydantic_settings/) · EN
- [pytest · Primeros pasos](https://docs.pytest.org/en/stable/getting-started.html) · EN
- [FastAPI · Despliegue en Docker](https://fastapi.tiangolo.com/deployment/docker/) · EN

## Semana 3 · Hugging Face y gestión de modelos

**Objetivos de la semana.** Explorar el Hub y su CLI: fichas, licencias, revisiones y cachés. Estudiar Transformers, Tokenizers y Safetensors, distinguiendo el formato GGUF de los métodos de cuantización GPTQ y AWQ. Buscar modelos desde Python, filtrar variantes por cuantización y descargar una revisión concreta, registrando licencia, revisión y suma SHA-256.

**Pregunta de partida.** Hoy descargas un modelo del Hub. Mañana el autor publica una actualización en la misma rama. ¿Tu copia sigue siendo la misma pieza de software? ¿Qué necesitas registrar hoy para poder reproducirla dentro de seis meses, aunque el repositorio cambie?

### Lunes · El Hub y sus formatos · 60 min

**1. Fichas, CLI y descargas · 20 min**  
Explora una ficha de modelo en el Hub: descripción, metadatos YAML, licencia y ficheros. Revisa la guía de la CLI (`hf`) y descarga un fichero pequeño, como el tokenizador de un modelo diminuto, con `hf download`.

Localiza el fichero dentro del caché local y registra repositorio, ruta, tamaño y fecha. Anota qué información de la ficha no vive en el fichero descargado.

**2. GGUF y Safetensors · 20 min**  
Lee la documentación del formato GGUF en el Hub y el índice de Safetensors.

Completa una tabla comparativa: qué contiene cada formato, qué software lo lee y si cargarlo puede ejecutar código. Añade una fila para GPTQ y otra para AWQ, explicando por qué no son formatos de fichero sino métodos de cuantización.

**3. Revisiones e integridad · 20 min**  
Lee la referencia de descarga de ficheros del Hub: `hf_hub_download`, `snapshot_download` y el parámetro `revision`.

Elige un modelo con varias revisiones y copia el SHA de un commit concreto. Predice cómo verificarías que lo descargado es exactamente esa versión antes de comprobarlo el jueves.

### Martes · Descubrir, filtrar y descargar desde Python · 60 min

**4. Búsqueda y filtrado con HfApi · 20 min**  
Estudia la referencia de HfApi: `list_models` con búsqueda y filtros, y `model_info` para los metadatos de un repositorio.

Encuentra tres variantes cuantizadas del mismo modelo base (p. ej. Q4_K_M, Q5_K_M y Q8_0) y registra repositorio, tamaño, licencia y número de descargas de cada una.

**5. Descarga reproducible · 20 min**  
Revisa cómo fijar una revisión al descargar y cómo elige el Hub la ruta del caché (`blobs`, `snapshots`, `refs`).

Descarga un fichero fijando el SHA del lunes. Inspecciona la estructura generada en el caché y apunta qué parte apunta a la revisión y qué parte al contenido.

**6. Licencias y debida diligencia · 20 min**  
Lee la guía de fichas de modelo y localiza la licencia tanto en el YAML de metadatos como en el cuerpo de la ficha.

Compara una licencia permisiva (p. ej. Apache 2.0) con una restringida. Escribe dos frases por modelo: qué podrías y qué no podrías hacer con él en una instalación para cliente.

### Miércoles · Descanso

### Jueves · Laboratorio local · 60 min

- **15 min.** Descarga con la CLI un fichero fijando la revisión (`--revision`). Registra la ruta del caché resultante.
- **20 min.** Desde Python, descarga el mismo fichero con `hf_hub_download` y `revision=`. Calcula su SHA-256 y repite la descarga en un `HF_HOME` distinto: las sumas deben coincidir para la misma revisión.
- **15 min.** Lee la cabecera de un `.safetensors` local, como el del granite-4.1-3b: los primeros 8 bytes indican la longitud de una cabecera JSON. Lista tres tensores con su tipo y forma, y explica por qué ese formato no ejecuta código al cargarse.
- **10 min.** Compara los metadatos de tu GGUF local (semana 1) con la ficha del Hub del mismo modelo: contexto, cuantización y tamaño. Anota cualquier discrepancia.

### Viernes · Lectura técnica en inglés · 30 min

Lee la guía de la caché del Hub en inglés. Define en una frase cada término en español: *blob*, *snapshot*, *ref*, descarga *incompleta* y *lock*. Explica qué ocurre si interrumpes una descarga grande y cómo se retoma.

### Sábado · Model Inventory Manager · 180 min

1. **30 min.** Inicializa el proyecto con uv. Añade huggingface_hub, typer o argparse, y pydantic. Define los comandos: `search`, `info`, `download` e `inventory`.
2. **50 min.** Implementa `search` con `list_models` (búsqueda, etiquetas y licencia) e `info` con `model_info` y la revisión del repositorio: registra licencia, etiquetas, tamaño y SHA del commit.
3. **50 min.** Implementa `download` con `hf_hub_download` o `snapshot_download` fijando revisión y patrón de ficheros, cálculo de SHA-256 y distinción entre caché y copia local. `inventory` escanea un directorio y reutiliza el parseo GGUF de la semana 1.
4. **50 min.** Escribe pruebas con pytest sin red (fixtures o monkeypatch de HfApi). Documenta en el README cómo reproducir una selección concreta: repositorio, revisión, fichero y suma.

**Criterio de aceptación.** El JSON de inventario registra por modelo: repositorio, revisión (SHA del commit), licencia, tamaño, formato y SHA-256, con null para lo desconocido. `download --revision <sha>` reproduce la versión exacta y la suma lo confirma. Los modelos con acceso restringido fallan con un mensaje claro, no con una traza cruda.

### Domingo · Autoevaluación y documentación · 60 min

Responde las preguntas de la tabla sin consultar las soluciones y dedica el resto a revisar el inventario, justificar tu hipótesis inicial y documentar cómo reproducir la práctica.

| Pregunta | Solución razonada |
|---|---|
| ¿Por qué fijar un SHA de commit y no "la última versión"? | Las ramas se mueven; el SHA es inmutable. Sin él, la misma orden produce piezas distintas según la fecha. |
| ¿Cómo organiza el caché del Hub? | Los contenidos viven en `blobs` con nombre por hash; `snapshots/<revisión>/` enlaza los ficheros de cada revisión; `refs` guarda las ramas. Cambiar `HF_HOME` traslada todo. |
| ¿Diferencia entre GGUF y Safetensors? | GGUF es un contenedor completo (pesos, metadatos y tokenizador) para llama.cpp. Safetensors guarda solo tensores y se carga sin ejecutar código. |
| ¿GPTQ y AWQ son formatos de fichero? | No. Son métodos de cuantización; sus pesos suelen distribuirse como safetensors y, a veces, como GGUF. |
| ¿Qué garantiza el SHA-256? | La integridad del contenido: que los bytes descargados son los esperados. No garantiza procedencia ni autenticidad. |
| ¿Cuándo usar `snapshot_download`? | Cuando necesitas varios ficheros de un repositorio con patrones de inclusión o exclusión; para un único fichero basta `hf_hub_download`. |

### Biblioteca de la semana 3

- [Descargas reproducibles del Hub](https://huggingface.co/docs/huggingface_hub/main/en/package_reference/file_download) · EN
- [Fichas y licencias de modelos](https://huggingface.co/docs/hub/model-cards) · EN
- [Formatos y cuantización](https://huggingface.co/docs/hub/gguf) · EN
- [Cuantización con Transformers](https://huggingface.co/docs/transformers/main/en/quantization/overview) · EN
- [Safetensors](https://huggingface.co/docs/safetensors/index) · EN
- [Caché del Hub](https://huggingface.co/docs/huggingface_hub/en/guide/cache) · EN
- [Guía de la CLI `hf`](https://huggingface.co/docs/huggingface_hub/main/en/guide/cli) · EN
- [Referencia de HfApi](https://huggingface.co/docs/huggingface_hub/main/en/package_reference/hf_api) · EN

## Semana 4 · GPU, memoria y rendimiento

**Objetivos de la semana.** Estudiar CUDA, VRAM, ancho de banda y representaciones FP32, FP16, BF16, INT8 e INT4. Analizar cómo afectan al consumo de memoria la cuantización, la caché KV y el reparto de capas entre CPU y GPU. Distinguir el prefill del decode y estudiar FlashAttention. Comparar cuantizaciones y tamaños de contexto en llama.cpp, medir RAM, VRAM, TTFT y tokens por segundo, y registrar los casos de memoria insuficiente (OOM). Exportar los resultados y representarlos gráficamente.

**Pregunta de partida.** El fichero de tu modelo Q4 ocupa menos de lo que `nvidia-smi` muestra, y al duplicar el contexto la memoria crece de forma lineal. ¿Qué se reserva exactamente, cuándo se reserva y qué se puede recuperar sin cambiar el modelo? Escribe tu hipótesis y revísala con mediciones el domingo.

### Lunes · Los números de la memoria y el rendimiento · 60 min

**1. VRAM, ancho de banda y presupuesto de memoria · 20 min**  
Repasa qué reserva un servidor de inferencia en marcha: pesos, caché KV, búferes de cómputo y contexto de CUDA. El ancho de banda (GB/s) determina la velocidad a la que los pesos fluyen durante la generación.

Calcula la memoria de los pesos de LFM3-1.7B y de granite-4.1-3b en FP16, INT8 e INT4, y compárala con el tamaño real de los ficheros. Anota qué cifras no cuadran y por qué.

**2. Representaciones numéricas · 20 min**  
Estudia FP32, FP16, BF16, INT8 e INT4: rango dinámico, precisión y dónde se usa cada una en entrenamiento e inferencia.

Construye una tabla con bytes por parámetro y el total para ambos modelos. Explica por qué INT4 reduce el fichero a la mitad pero no reduce a la mitad la VRAM total en inferencia.

**3. Cuantización y reparto de capas · 20 min**  
Revisa qué hace la cuantización al tamaño, la calidad y la velocidad, y cómo llama.cpp reparte capas entre GPU y CPU (`-ngl`) y descarga a RAM.

Predice qué ocurre con tu GGUF: con `-ngl 0`, con todas las capas en GPU y con un contexto lo bastante grande para no caber. Anota qué parte se movería a RAM en cada caso.

### Martes · Caché KV, prefill y decode, FlashAttention · 60 min

**4. Caché KV · 20 min**  
Lee el recurso de estrategias de caché KV e identifica cuáles aplican a llama.cpp. La memoria por token depende de capas, cabezas KV, dimensión por cabeza y bytes por elemento.

Obtén del metadato GGUF (habilidad de la semana 1) el número de capas, de cabezas KV y la dimensión. Calcula la caché para contextos de 2K, 4K y 8K y predice cuánto crece la VRAM al duplicar el contexto.

**5. Prefill y decode · 20 min**  
Estudia las dos fases de la generación: el prefill procesa el contexto (intensivo en cómputo) y el decode genera token a token (intensivo en ancho de banda). Se miden con métricas distintas: TTFT y tokens por segundo.

Con la misma entrada, predice qué configuración minimiza el TTFT y cuál maximiza los tok/s. Lo verificarás con mediciones el jueves.

**6. FlashAttention y sus límites · 20 min**  
Estudia qué hace FlashAttention: reduce el tráfico de memoria y la memoria intermedia de la atención sin cambiar la salida. No reduce los pesos ni la caché KV.

Lista tres opciones de llama.cpp relacionadas con la atención o la caché (atenución flash, caché cuantizada) y escribe qué cambia cada una y qué no cambia.

### Miércoles · Descanso

### Jueves · Laboratorio local · 60 min

- **15 min.** Registra la línea base: `nvidia-smi` antes de cargar. Arranca `llama-server` con el LFM3-1.7B y un contexto fijo. Anota VRAM tras la carga y RAM del proceso.
- **20 min.** Con la misma entrada, repite la petición variando el contexto (p. ej. `-c 2048` frente a `-c 8192`). Registra VRAM, TTFT y tok/s desde los registros del servidor. Si tienes una segunda cuantización, compárala.
- **15 min.** Empuja el límite: sube el contexto hasta el OOM, o baja las capas en GPU hasta el offload. Registra si falla o se ralentiza, y la VRAM y RAM en ese momento.
- **10 min.** Exporta los resultados en crudo a CSV o JSON. Anota qué mediste y qué solo inferiste.

### Viernes · Lectura técnica en inglés · 30 min

Lee los apartados de gestión de memoria de la documentación de NVML. Define en una frase cada término en español: *device memory*, *host memory*, *CUDA context* y *reserva*. Explica por qué `nvidia-smi` muestra más uso del que ocupa el fichero del modelo, y registra VRAM libre y usada antes de cargar, después de cargar y durante la generación.

### Sábado · LLM Memory & Performance Lab · 180 min

1. **30 min.** Inicializa el proyecto con uv. Añade las dependencias (subprocess o httpx para controlar el servidor, matplotlib para las gráficas). Define una función que arranca el servidor con una configuración, espera a `/health` y recoge métricas.
2. **50 min.** Construye la matriz de configuraciones: contexto (2K, 4K, 8K) × capas en GPU × cuantización si hay disponible. Para cada fila mide VRAM, RAM, TTFT y tok/s con la misma entrada y guarda los resultados en CSV.
3. **50 min.** Registra los casos de OOM y de offload con los flags exactos que los provocan. Representa VRAM frente a contexto y tok/s frente a contexto, separando prefill y decode.
4. **50 min.** Escribe el README: mejor configuración por contexto para la RTX 2060, justificada con los números, instrucciones de reproducción y limitaciones honestas del hardware.

**Criterio de aceptación.** El CSV o JSON tiene una fila por configuración con sus métricas. Las gráficas muestran el crecimiento lineal de la caché con el contexto. Cada caso de OOM o offload queda documentado con el flag que lo provoca. La mejor configuración se justifica con números, no con impresiones. Otra persona puede reproducirlo con los comandos documentados.

### Domingo · Autoevaluación y documentación · 60 min

Repite la medición más interesante del jueves y compárala con la tabla del sábado. Dedica 15 minutos a responder las preguntas de la tabla sin consultar las soluciones y el resto a revisar tu hipótesis inicial y documentar cómo reproducir la práctica.

| Pregunta | Solución razonada |
|---|---|
| ¿Por qué el tamaño del fichero Q4 no coincide con la VRAM usada? | El servidor además reserva contexto de CUDA, búferes de cómputo y caché KV, y partes del modelo pueden no estar cuantizadas. El fichero solo guarda los pesos. |
| ¿Cómo escala la memoria de la caché KV? | De forma lineal con la longitud del contexto y el lote, proporcional a capas, cabezas KV y dimensión por cabeza. Duplicar el contexto duplica la caché. |
| ¿Qué diferencia hay entre medir TTFT y tok/s? | El TTFT mide el prefill (intensivo en cómputo); el tok/s mide el decode (intensivo en ancho de banda). Una configuración puede ganar en una y perder en la otra. |
| ¿Qué ocurre cuando el modelo no cabe en la GPU? | O se descargan capas a CPU y RAM (ralentizando por el ancho de banda) o se produce un OOM. El límite lo marca el contexto y los búferes, no solo los pesos. |
| ¿Qué reduce FlashAttention y qué no reduce? | Reduce el tráfico de memoria y la memoria intermedia de la atención. No reduce los pesos ni el tamaño de la caché KV. |
| ¿Cómo se comparan dos configuraciones de forma justa? | Con la misma entrada y parámetros, varias repeticiones, reportando mediana y variabilidad, y distinguiendo arranque en frío y servidor caliente. |

### Biblioteca de la semana 4

- [Estrategias de caché KV](https://huggingface.co/docs/transformers/kv_cache) · EN
- [Monitorización con NVML](https://docs.nvidia.com/deploy/nvml-api/latest/) · EN
- [llama.cpp · llama-bench](https://github.com/ggml-org/llama.cpp/blob/master/tools/llama-bench/README.md) · EN
- [llama.cpp](https://github.com/ggml-org/llama.cpp) · EN
- [Matplotlib · Inicio rápido](https://matplotlib.org/stable/users/explain/quick_start.html) · EN

## Evaluación del primer mes

- [ ] ¿Puedo explicar por qué dos modelos con el mismo número de parámetros pueden consumir distinta memoria?
- [ ] ¿Puedo identificar y recuperar la revisión exacta de un modelo?
- [ ] ¿Puedo servirlo mediante una API y comprobar qué ocurre cuando falla el servidor?
- [ ] ¿Puedo diagnosticar un OOM y justificar qué cambiaría en la configuración?
- [ ] ¿Puede otra persona repetir mis pruebas siguiendo las instrucciones del repositorio?


