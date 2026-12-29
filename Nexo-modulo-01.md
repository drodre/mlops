# Nexo · Módulo 01 · Fundamentos de IA

**30 horas · 4 semanas · 4 entregas**  
La primera semana sigue una petición desde el texto hasta la predicción del siguiente token. Las semanas 2 a 4 conservan el programa original. Usa el repositorio `ai-platform-engineering-lab` para reunir los resultados.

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

Las lecturas son selectivas. Dedica el tiempo indicado a leer el apartado pertinente y resolver el ejercicio. El miércoles queda libre.

### Lunes · ¿Cómo se representa el texto? · 60 min

**1. Redes neuronales y parámetros · 20 min**  
Una neurona combina entradas mediante pesos, suma un sesgo y aplica una función de activación. En una red profunda, la salida de una capa alimenta a la siguiente. Los pesos y sesgos son parámetros aprendidos. Las activaciones dependen de la entrada.

Calcula ReLU(2 × 0,5 + 3 × (−1) + 1), donde ReLU conserva los positivos y devuelve cero en los demás casos. Repite con la segunda entrada igual a 0. ¿Qué ha cambiado sin volver a entrenar la red?

**2. Tokens y contexto · 20 min**  
El tokenizador convierte texto en identificadores. Un token puede representar una palabra, parte de ella o un signo. La plantilla de chat también consume espacio. En un decodificador, el historial y la respuesta comparten la ventana de contexto.

Compara «El pod está pendiente» y «status: Pending» con el mismo tokenizador. Registra texto, identificadores y recuento. Si el servidor admite 8192 tokens y la entrada completa ocupa 7000, calcula el margen para responder.

**3. Embeddings · 20 min**  
El identificador sirve para buscar una fila en una tabla de vectores. La distancia numérica entre dos identificadores no mide su semejanza semántica. Las capas posteriores incorporan el contexto. Compara «banco de memoria» y «banco de peces» suponiendo que «banco» recibe el mismo identificador.

Calcula el tamaño de una tabla con 32 000 filas, 4096 componentes por fila y 2 bytes por componente. Distingue esta tabla de la memoria del modelo completo.

### Martes · ¿Cómo se predice el siguiente token? · 60 min

**4. Autoatención causal · 20 min**  
Cada posición genera una consulta (Q), una clave (K) y un valor (V) por cabeza de atención. La compatibilidad entre consultas y claves determina cuánto aporta cada valor. La máscara causal impide mirar posiciones futuras. Varias cabezas pueden combinar información diferente.

Numera cuatro posiciones. Para cada una, anota las posiciones que puede consultar, incluida ella misma. Explica por qué conservar claves y valores anteriores evita recalcularlos al generar otro token.

**5. Arquitectura Transformer · 20 min**  
Sigue un decodificador típico. Tras la consulta de embeddings, los bloques combinan atención y una red de procesamiento por posición, con normalización y conexiones residuales. El modelo incorpora información de posición, por ejemplo mediante RoPE en la atención. La proyección final asigna una puntuación a cada posible token siguiente.

Dibuja el recorrido e identifica dónde se mezclan posiciones. En un MoE, el enrutador selecciona expertos para cada token en determinadas capas. Otros componentes siguen participando. Anota qué pesos podrían hacer falta para el siguiente token aunque no se hayan usado en el actual.

**6. Entrenamiento e inferencia · 20 min**  
En el preentrenamiento causal se comparan predicciones con tokens conocidos y se actualizan pesos mediante gradientes. El ajuste fino continúa el aprendizaje con datos más específicos. Durante la inferencia ordinaria, los pesos permanecen fijos. El servidor procesa la entrada (prefill) y genera sucesivamente nuevos tokens (decode).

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

Dedica 20 minutos a responder sin consultar las soluciones y 40 a revisar el inventario, justificar tu hipótesis inicial y documentar cómo reproducir la práctica.

| Pregunta | Solución razonada |
|---|---|
| ¿Qué devuelve la neurona en las dos pruebas? | 0 y 2. Cambia la activación porque cambian las entradas. Los pesos son idénticos. |
| ¿Cuántos tokens quedan? | 1192 como máximo, suponiendo que la entrada ya incluye todos los tokens especiales y no hay más reservas. |
| ¿Cuánto ocupa la tabla? | 262 144 000 bytes, equivalentes a 250 MiB. No incluye los bloques Transformer. |
| ¿Qué posiciones son visibles? | 1, luego 1–2, luego 1–3 y finalmente 1–4. En total hay diez pares permitidos. |
| ¿Qué modifica la base? | Solo el preentrenamiento completo. LoRA actualiza el adaptador y el historial cambia la entrada. |
| ¿Basta con reservar memoria para los expertos activos? | No. Distintos tokens pueden elegir otros expertos. Hay que almacenar o poder cargar los demás pesos, además de reservar espacio para la caché KV y los búferes de trabajo. |

### Biblioteca de la semana 1

- [Redes neuronales y parámetros](https://developers.google.com/machine-learning/crash-course/neural-networks?hl=es) · ES
- [Tokenizadores](https://huggingface.co/learn/llm-course/es/chapter2/4) · ES
- [Embeddings y dimensiones](https://developers.google.com/machine-learning/crash-course/embeddings?hl=es-419) · ES
- [Autoatención causal](https://developers.google.com/machine-learning/crash-course/llm/transformers) · EN
- [El bloque Transformer y el preentrenamiento](https://huggingface.co/learn/llm-course/es/chapter1/4) · ES
- [Transformers en acción](https://huggingface.co/learn/llm-course/es/chapter1/3) · ES
- [Inferencia y generación de texto](https://huggingface.co/docs/transformers/llm_tutorial) · EN
- [Modelos densos y mezcla de expertos](https://huggingface.co/blog/moe) · EN
- [Proyectos de Python con uv](https://docs.astral.sh/uv/concepts/projects/) · EN
- [Inspección de GGUF con gguf_dump](https://github.com/ggml-org/llama.cpp/blob/master/gguf-py/gguf/scripts/gguf_dump.py) · EN

## Semana 2. Python para infraestructura de IA

- [ ] Consumir la API de llama.cpp con HTTPX y asyncio. Probar respuestas completas y en streaming.
- [ ] Crear una API con FastAPI y Pydantic. Implementar `/health`, `/models`, `/v1/chat/completions`, `/metrics` y `/hardware`.
- [ ] Añadir tiempos de espera, reintentos, registros y configuración mediante variables de entorno. Escribir pruebas con pytest y empaquetar el servicio con Docker.

**Entrega · LLM API Gateway.** Ejecutar la pasarela en un contenedor y documentar cómo consultar el estado del servicio, listar modelos y enviar una conversación.

## Semana 3. Hugging Face y gestión de modelos

- [ ] Explorar Hugging Face Hub y su CLI. Revisar fichas de modelos, licencias, revisiones y cachés.
- [ ] Estudiar Transformers, Tokenizers y Safetensors. Distinguir el formato GGUF de los métodos de cuantización GPTQ y AWQ.
- [ ] Buscar modelos desde Python, filtrar variantes por cuantización y descargar una revisión concreta. Registrar licencia, revisión y suma SHA-256 para verificar la integridad.

**Entrega · Model Inventory Manager.** Crear una CLI que permita localizar, descargar e inventariar modelos y reproducir la selección de una versión concreta.

## Semana 4. GPU, memoria y rendimiento

- [ ] Estudiar CUDA, VRAM, ancho de banda y representaciones FP32, FP16, BF16, INT8 e INT4.
- [ ] Analizar cómo afectan al consumo de memoria la cuantización, la caché KV y el reparto de capas entre CPU y GPU. Distinguir el procesamiento inicial del contexto (*prefill*) de la generación (*decode*) y estudiar FlashAttention.
- [ ] Comparar cuantizaciones y tamaños de contexto en llama.cpp con la misma entrada. Medir RAM, VRAM, tiempo hasta el primer token (TTFT) y tokens por segundo. Registrar los casos de memoria insuficiente (OOM).
- [ ] Exportar los resultados a CSV o JSON y representarlos gráficamente.

**Entrega · LLM Memory & Performance Lab.** Documentar qué configuración funciona mejor en la RTX 2060 para cada contexto probado y justificarla con las mediciones.

## Evaluación del primer mes

- [ ] ¿Puedo explicar por qué dos modelos con el mismo número de parámetros pueden consumir distinta memoria?
- [ ] ¿Puedo identificar y recuperar la revisión exacta de un modelo?
- [ ] ¿Puedo servirlo mediante una API y comprobar qué ocurre cuando falla el servidor?
- [ ] ¿Puedo diagnosticar un OOM y justificar qué cambiaría en la configuración?
- [ ] ¿Puede otra persona repetir mis pruebas siguiendo las instrucciones del repositorio?


