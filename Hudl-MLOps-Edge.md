# De DevOps a MLOps en dispositivos Edge

**AI Skills Learning · Análisis de la [oferta de Senior MLOps Engineer — Edge de Hudl](https://www.linkedin.com/jobs/view/4454241873/) · 26 de diciembre de 2026**

## 1. Qué interesa aprender primero

Empezaría por **ONNX Runtime y TensorRT** para aprender a medir qué se gana en velocidad y qué se pierde en calidad al optimizar un modelo. Después incorporaría esas mediciones al proceso de despliegue. Así se aprovecha la experiencia en Linux, Docker, Terraform, GitLab CI/CD y observabilidad para resolver un problema nuevo: decidir si una versión de un modelo está lista para llegar a los dispositivos.

Hudl busca a alguien que lleve redes neuronales desde los clústeres de entrenamiento hasta decenas de miles de cámaras deportivas Focus. El equipo debe compilar motores de inferencia para hardware específico, probar candidatos en producción y actualizar equipos con poco espacio o conexiones intermitentes. La oferta admite trabajo remoto desde España y el Reino Unido.

## 2. Qué pide Hudl y qué añadir al itinerario

| Área | Cómo aparece en la oferta | Prioridad formativa |
|---|---|---|
| Linux, Docker y CI/CD | Experiencia esencial junto con despliegues de modelos en producción | Aplicar lo aprendido en DevOps a modelos |
| Python e infraestructura como código | Prácticas que el puesto debe impulsar en el equipo | Alta para Python aplicado a IA |
| Despliegues graduales y reversión segura | Competencia esencial para operar flotas heterogéneas | Alta |
| TensorRT, FP16, INT8, calibración y validación | Responsabilidad central del puesto. La experiencia previa con TensorRT se valora como mérito | Muy alta |
| Pruebas en paralelo, deriva, temperatura y latencia | Responsabilidades de producción | Muy alta |
| AWS IoT Greengrass, Balena o soluciones OTA propias | Experiencia deseable en gestión de flotas | Alta para Greengrass por la experiencia en AWS |
| GStreamer y FFmpeg | Conocimientos deseables de vídeo | Media |
| Ecosistema Qualcomm Edge AI | Mérito específico de hardware | Posterior al laboratorio inicial |

La empresa también espera que el ingeniero coordine decisiones con científicos de datos y especialistas en sistemas embebidos. Un buen ejercicio consiste en documentar por qué se acepta una pérdida concreta de calidad a cambio de una mejora de latencia.

**Complementos propuestos para el laboratorio.** ONNX, ONNX Runtime, PyTorch, MLflow, Evidently, Prometheus y Grafana son elecciones formativas. Hudl no los menciona expresamente en esta oferta.

## 3. Competencias técnicas

### Compilación y rendimiento

1. Ejecutar un modelo preentrenado en PyTorch y guardar sus resultados de referencia en FP32.
2. Exportarlo a ONNX y comprobar que conserva las predicciones dentro de una tolerancia definida.
3. Ejecutarlo con ONNX Runtime en CPU y compilar un motor TensorRT para la GPU de destino.
4. Comparar FP32 y FP16. Para INT8, usar datos de calibración representativos y reservar otras muestras para la evaluación final.
5. Registrar la arquitectura, las versiones del controlador, CUDA y TensorRT, las dimensiones de entrada y el tamaño del lote. Validar la compatibilidad antes de reutilizar un motor compilado.

La experiencia con GGUF, llama.cpp y Strata ayuda a formular preguntas sobre memoria, velocidad y calidad. Las cuantizaciones Q4_K_M y Q8_0 no son equivalentes directos de FP16 e INT8. En vídeo conviene medir fotogramas por segundo y latencia por fotograma, además del consumo de recursos.

Después de dominar la cuantización posterior al entrenamiento (PTQ), estudiaría la cuantización durante el entrenamiento (QAT), la fusión de operaciones y las dimensiones dinámicas.

### Observabilidad

| Nivel | Métricas | Herramientas propuestas |
|---|---|---|
| Dispositivo | CPU, RAM, VRAM, temperatura y potencia | NVML, nvidia-smi, Prometheus |
| Inferencia | Latencias p50, p95 y p99, FPS, errores y tiempo de carga | Python, OpenTelemetry y Grafana |
| Modelo | Precisión, exhaustividad, F1 y cambios en las entradas | MLflow, Evidently y datos etiquetados |

Un cambio en la distribución de las entradas puede indicar que las condiciones de uso han variado. Por ejemplo, una cámara puede empezar a recibir más imágenes nocturnas. Para saber si empeoran las detecciones, hay que contrastar sus resultados con ejemplos etiquetados. Un servicio puede seguir devolviendo HTTP 200 mientras falla en esa tarea.

### Despliegue y recuperación

- **Prueba en sombra.** El candidato recibe una muestra de las mismas entradas que la versión activa. Solo la versión activa decide el resultado. Medir también el coste térmico de ejecutar ambas.
- **Despliegue canario.** Activar la versión en un grupo reducido y representativo de dispositivos. Ampliar el grupo únicamente si se cumplen los criterios de aceptación.
- **Actualización remota (OTA).** Descargar el artefacto, verificar su integridad y comprobar el espacio libre antes de activarlo. Conservar la última versión funcional.
- **Reversión.** Simular una caída de red durante la descarga y un fallo de arranque tras la instalación. Verificar que la inferencia sigue disponible o se recupera con la versión anterior.

En AWS estudiaría IoT Core, MQTT, certificados, Device Shadows, grupos de dispositivos y componentes de Greengrass V2. Dejaría Balena como alternativa para una comparación posterior.

## 4. Plan de ocho semanas

| Semana | Foco | Entregable verificable |
|---|---|---|
| 1 | Python, NumPy y PyTorch | Script reproducible y predicciones de referencia de un clasificador de imágenes |
| 2 | ONNX y ONNX Runtime | Modelo exportado y prueba de equivalencia sobre las mismas imágenes |
| 3 | TensorRT | Motor para Middara e informe de latencia frente a la referencia |
| 4 | FP16, INT8 y calibración | Tabla de velocidad, memoria y calidad por precisión |
| 5 | MLflow | Experimentos vinculados al modelo, los datos y la revisión de Git |
| 6 | Prometheus, Grafana y Evidently | Panel de rendimiento y prueba con entradas cuya distribución haya cambiado |
| 7 | GitLab CI/CD | Pipeline que bloquee una versión con una regresión de calidad conocida |
| 8 | Greengrass y actualizaciones OTA | Despliegue por grupos y demostración de recuperación tras un fallo |

## 5. Proyecto práctico para Middara e Imladris

**Objetivo.** Distribuir dos variantes de un mismo modelo de visión y demostrar que cada equipo recibe una versión compatible. Empezar con imágenes etiquetadas para aislar el coste de inferencia. Incorporar vídeo con FFmpeg o GStreamer en una segunda fase.

| Equipo | Hardware | Función |
|---|---|---|
| Middara | RTX 2060 de 12 GB y 64 GB de RAM | Compilar y evaluar motores TensorRT. Comprobar antes la compatibilidad de GPU, CUDA, controlador y TensorRT |
| Imladris | Ryzen 7 5800U y 32 GB de RAM | Ejecutar ONNX Runtime en CPU y probar actualizaciones con conectividad intermitente |

~~~mermaid
flowchart TD
    A[GitLab CI/CD] --> B[Exportar y validar ONNX]
    B --> C[Evaluar en CPU]
    B --> D[Compilar y evaluar TensorRT]
    C --> E{¿Cumple los criterios?}
    D --> E
    E -->|Sí| F[Publicar artefactos por plataforma]
    E -->|No| G[Conservar versión activa]
    F --> H[Greengrass]
    H --> I[Imladris]
    H --> J[Middara]
    I --> K[Prometheus y Grafana]
    J --> K
~~~

### Protocolo de evaluación

- [ ] Fijar datos, preprocesamiento, tamaño de lote y versiones de software.
- [ ] Separar las muestras de calibración de las de evaluación.
- [ ] Realizar un calentamiento y repetir cada medición al menos tres veces.
- [ ] Distinguir la latencia del modelo de la latencia total, incluida la decodificación.
- [ ] Comparar cada candidato con la versión activa en el mismo equipo.
- [ ] Registrar los resultados en MLflow y justificar la decisión de despliegue.
- [ ] Probar la reversión y medir el tiempo de recuperación.

**Ejemplo de regla de aceptación.** Para el primer ejercicio, admitir una caída máxima de un punto porcentual en la tasa de aciertos y exigir una mejora mínima del 10 % en la latencia p95. Son umbrales propuestos para practicar. Se ajustarán al caso de uso y a las mediciones de referencia.

| Equipo | Motor | Precisión | p95 (ms) | Imágenes/s | RAM o VRAM máxima | Aciertos (%) |
|---|---|---|---:|---:|---:|---:|
| Imladris | ONNX Runtime CPU | FP32 | — | — | — | — |
| Middara | TensorRT | FP32 | — | — | — | — |
| Middara | TensorRT | FP16 | — | — | — | — |
| Middara | TensorRT | INT8 | — | — | — | — |

Los guiones indican mediciones pendientes. El laboratorio permite demostrar automatización y recuperación con dos equipos. La gestión de miles de cámaras y la ejecución sobre Qualcomm quedan fuera de esta primera fase.

## 6. Orientación profesional

Priorizaría dos perfiles. **AI Inference Engineer** aprovecha el interés por la cuantización, la memoria y el rendimiento. **ML Platform Engineer** aprovecha la experiencia en Kubernetes, infraestructura como código, CI/CD y observabilidad. El proyecto permite explorar ambos antes de profundizar en vídeo, sistemas embebidos o gestión de flotas.

## 7. Recursos de estudio

- **Modelos y ejecución.** [PyTorch](https://pytorch.org/tutorials/), [ONNX](https://onnx.ai/) y [ONNX Runtime](https://onnxruntime.ai/docs/).
- **Optimización.** [TensorRT](https://docs.nvidia.com/deeplearning/tensorrt/) y [matriz de compatibilidad de TensorRT 10.x](https://docs.nvidia.com/deeplearning/tensorrt/10.x.x/getting-started/support-matrix.html).
- **Evaluación y observabilidad.** [MLflow](https://mlflow.org/docs/latest/), [Evidently](https://docs.evidentlyai.com/), [OpenTelemetry](https://opentelemetry.io/docs/) y [Grafana](https://grafana.com/docs/).
- **Flotas.** [Primer despliegue en AWS IoT Greengrass](https://docs.aws.amazon.com/greengrass/v2/developerguide/deploy-first-component.html), [gestión de despliegues](https://docs.aws.amazon.com/greengrass/v2/developerguide/manage-deployments.html) y [Balena](https://www.balena.io/).
- **Vídeo.** [GStreamer](https://gstreamer.freedesktop.org/documentation/) y [FFmpeg](https://ffmpeg.org/documentation.html).
