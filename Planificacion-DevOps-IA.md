# De DevOps a AI Platform Engineer

CareerPath · Plan de formación de «Roles de DevOps en IA» · 15 de diciembre de 2026

**Duración** · 6 meses, 24 semanas, entre 6 y 8 horas semanales.

**Objetivo** · Diseñar, desplegar y operar una plataforma privada de IA. La especialización combina infraestructura de IA y LLMOps, desde la gestión de la memoria de una GPU hasta la evaluación y el despliegue de modelos en producción.

Este documento reorganiza los contenidos recuperados del chat. Las casillas permiten registrar el avance y las preguntas de revisión resumen los objetivos prácticos.

## Mes 1. Fundamentos de IA para AI Platform Engineering

**Laboratorio local** · Linux, RTX 2060 de 12 GB de VRAM, 32 GB de RAM, Python, Bash y llama.cpp. Centralizar los cuatro proyectos, sus instrucciones y los resultados en el repositorio Git `ai-platform-engineering-lab`.

### Rutina semanal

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

### Semana 1. Arquitectura de los modelos de lenguaje

- [ ] Estudiar la relación entre tokens, contexto, parámetros y memoria. Comparar un modelo denso con uno de mezcla de expertos (MoE) y distinguir parámetros totales y activos.
- [ ] Inventariar CPU, RAM y GPU con `lscpu`, `free -h` y `nvidia-smi`. Localizar los modelos GGUF instalados y examinar sus metadatos.
- [ ] Preparar el entorno con `uv`. Usar Python con argparse o Typer, pathlib, subprocess, psutil y gguf.

**Entrega · Model Architecture Analyzer.** Crear una herramienta de línea de comandos que genere un inventario del equipo y de los modelos locales, con sus metadatos en JSON.

### Semana 2. Python para infraestructura de IA

- [ ] Consumir la API de llama.cpp con HTTPX y asyncio. Probar respuestas completas y en streaming.
- [ ] Crear una API con FastAPI y Pydantic. Implementar `/health`, `/models`, `/v1/chat/completions`, `/metrics` y `/hardware`.
- [ ] Añadir tiempos de espera, reintentos, registros y configuración mediante variables de entorno. Escribir pruebas con pytest y empaquetar el servicio con Docker.

**Entrega · LLM API Gateway.** Ejecutar la pasarela en un contenedor y documentar cómo consultar el estado del servicio, listar modelos y enviar una conversación.

### Semana 3. Hugging Face y gestión de modelos

- [ ] Explorar Hugging Face Hub y su CLI. Revisar fichas de modelos, licencias, revisiones y cachés.
- [ ] Estudiar Transformers, Tokenizers y Safetensors. Distinguir el formato GGUF de los métodos de cuantización GPTQ y AWQ.
- [ ] Buscar modelos desde Python, filtrar variantes por cuantización y descargar una revisión concreta. Registrar licencia, revisión y suma SHA-256 para verificar la integridad.

**Entrega · Model Inventory Manager.** Crear una CLI que permita localizar, descargar e inventariar modelos y reproducir la selección de una versión concreta.

### Semana 4. GPU, memoria y rendimiento

- [ ] Estudiar CUDA, VRAM, ancho de banda y representaciones FP32, FP16, BF16, INT8 e INT4.
- [ ] Analizar cómo afectan al consumo de memoria la cuantización, la caché KV y el reparto de capas entre CPU y GPU. Distinguir el procesamiento inicial del contexto (*prefill*) de la generación (*decode*) y estudiar FlashAttention.
- [ ] Comparar cuantizaciones y tamaños de contexto en llama.cpp con la misma entrada. Medir RAM, VRAM, tiempo hasta el primer token (TTFT) y tokens por segundo. Registrar los casos de memoria insuficiente (OOM).
- [ ] Exportar los resultados a CSV o JSON y representarlos gráficamente.

**Entrega · LLM Memory & Performance Lab.** Documentar qué configuración funciona mejor en la RTX 2060 para cada contexto probado y justificarla con las mediciones.

### Evaluación del primer mes

- [ ] ¿Puedo explicar por qué dos modelos con el mismo número de parámetros pueden consumir distinta memoria?
- [ ] ¿Puedo identificar y recuperar la revisión exacta de un modelo?
- [ ] ¿Puedo servirlo mediante una API y comprobar qué ocurre cuando falla el servidor?
- [ ] ¿Puedo diagnosticar un OOM y justificar qué cambiaría en la configuración?
- [ ] ¿Puede otra persona repetir mis pruebas siguiendo las instrucciones del repositorio?

## Mes 2. Inferencia y optimización

- [ ] **Semana 5 · llama.cpp.** Probar CUDA, descarga de capas a GPU, caché KV cuantizada, contexto, concurrencia, procesamiento por lotes y modo router. Explorar decodificación especulativa, Jinja y llamadas a herramientas. Medir con `llama-bench`.
- [ ] **Semana 6 · vLLM.** Estudiar PagedAttention, procesamiento continuo por lotes, reutilización de prefijos, memoria GPU y cuantización. Revisar Docker, la API compatible con OpenAI y las métricas.
- [ ] **Semana 7 · Motores de inferencia.** Comparar SGLang, NVIDIA Triton, TensorRT-LLM y Ollama según el hardware requerido y el tipo de carga.
- [ ] **Semana 8 · Pruebas de rendimiento.** Medir TTFT, tiempo por token de salida (TPOT), latencia entre tokens (ITL), latencia total, percentiles 95 y 99, tokens y peticiones por segundo, uso de GPU y caché KV y coste.

**Entrega · `llm-inference-benchmark`.** Publicar las configuraciones de prueba, los resultados reproducibles, las gráficas y las conclusiones sobre latencia y capacidad.

## Mes 3. Kubernetes y GPU

- [ ] **Semana 9 · Integración.** Estudiar NVIDIA Container Toolkit, containerd, Device Plugin, GPU Operator, Node Feature Discovery y RuntimeClass. Solicitar una GPU desde un pod con `nvidia.com/gpu`.
- [ ] **Semana 10 · Planificación de cargas.** Trabajar con selectores, taints, tolerations y afinidad. Comparar el uso compartido por turnos, MIG y la asignación dinámica de recursos (DRA).
- [ ] **Semana 11 · Servicio de modelos.** Desplegar con KServe. Estudiar InferenceService, ServingRuntime, caché de modelos y despliegues canario.
- [ ] **Semana 12 · Escalado.** Evaluar HPA, KEDA, Prometheus Adapter y Karpenter. Relacionar el escalado con las colas, las peticiones y la ocupación de la caché KV. Medir el tiempo de arranque en frío.

**Entrega · `kubernetes-ai-infrastructure`.** Reproducir el despliegue de infraestructura y modelos mediante Helm y GitOps.

## Mes 4. Plataforma privada de IA

- [ ] **Semana 13 · LiteLLM.** Centralizar proveedores y claves. Configurar balanceo, rutas alternativas ante fallos, límites de peticiones y presupuestos.
- [ ] **Semana 14 · RAG.** Implementar generación aumentada por recuperación y comparar Qdrant con pgvector para almacenar y consultar vectores.
- [ ] **Semana 15 · AWS.** Estudiar Bedrock, SageMaker y EKS con GPU. Diseñar la infraestructura con Terraform, S3, FSx, IAM, PrivateLink e instancias Spot.
- [ ] **Semana 16 · Autoservicio.** Automatizar despliegues con Argo CD, ApplicationSets y Helm. Separar equipos mediante espacios de nombres y cuotas. Integrar External Secrets y explorar Backstage.

**Entrega · Primera versión funcional de Private AI Platform.** Integrar el acceso a modelos, la recuperación documental y el despliegue automatizado.

## Mes 5. LLMOps, observabilidad y fiabilidad

- [ ] **Semana 17 · Infraestructura.** Recoger métricas de NVIDIA DCGM Exporter y vLLM con Prometheus. Visualizar memoria, temperatura, consumo y saturación de GPU en Grafana. Configurar Alertmanager.
- [ ] **Semana 18 · Trazabilidad.** Instrumentar peticiones y agentes con Langfuse y OpenTelemetry. Medir tokens, coste por petición, errores y latencia por modelo. Proteger los datos de las entradas y respuestas.
- [ ] **Semana 19 · Calidad.** Registrar modelos con MLflow Model Registry y versionar los prompts. Usar Promptfoo y conjuntos de evaluación para comparar modelos, detectar regresiones y evaluar alucinaciones. Estudiar la evaluación mediante otro LLM.
- [ ] **Semana 20 · CI/CD.** Automatizar en GitLab CI el registro, la validación y el despliegue de prueba. Evaluar rendimiento y calidad antes de promover la versión. Supervisar el despliegue canario y decidir si se amplía o se revierte.

**Entrega · Pipeline de modelos.** Demostrar el ciclo completo de evaluación, despliegue, monitorización y reversión.

## Mes 6. Agentes, MCP y producción

- [ ] **Semana 21 · Model Context Protocol.** Crear un servidor MCP de solo lectura para consultar recursos de Kubernetes.
- [ ] **Semana 22 · Agentes.** Usar LangGraph para gestionar contexto, memoria, sesiones, reintentos e intervención humana.
- [ ] **Semana 23 · Seguridad y FinOps.** Revisar riesgos de OWASP, inyección de instrucciones, gestión de secretos, auditoría y presupuestos.
- [ ] **Semana 24 · Proyecto final.** Integrar la plataforma, ejecutar pruebas de carga y recuperación y preparar la demostración.

### Entrega final · Private AI Platform

- [ ] Documentar la arquitectura y los flujos mediante diagramas.
- [ ] Automatizar el despliegue con Terraform o Terragrunt, K3s o EKS, Helm, Argo CD y GitLab CI.
- [ ] Mostrar cómo se accede a los modelos a través de LiteLLM y cómo se integran la inferencia, los datos, los agentes y las herramientas MCP.
- [ ] Presentar las métricas, las evaluaciones de calidad y los resultados de las pruebas de carga y recuperación.
- [ ] Incluir procedimientos operativos, estimación de costes y una demostración para el portafolio profesional.
