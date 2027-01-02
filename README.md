# Nexo · AI & MLOps Academy

Interfaz local para aprender IA y MLOps a partir de los documentos del repositorio.

## Ejecutar

```bash
npm install
npm run dev
```

Abre siempre `http://127.0.0.1:5173/` en el mismo perfil del navegador. `localhost`, otra IP u otro puerto tienen almacenamiento separado. Si 5173 está ocupado, detén la instancia anterior con `Ctrl+C` en su terminal antes de arrancar otra; Nexo no cambia de puerto automáticamente. Usa desarrollo o vista previa, no ambos a la vez.

```bash
npm run build
npm run preview
npm test
```

## Funcionalidades

- Panel con la ruta de 24 semanas, módulos, progreso y recursos recomendados.
- Biblioteca buscable por tema, herramienta, categoría y documento, con opción para insertar uno o varios enlaces manualmente, uno por línea.
- Escaneo de Markdown y TXT importados desde el navegador.
- Los documentos `Planificacion-DevOps-IA.md` y `Hudl-MLOps-Edge.md` ya están indexados.
- Generador de lecciones, resúmenes, laboratorios y tests.
- Tests interactivos con corrección, explicación y resultado final.
- Repaso inteligente con repetición espaciada (Leitner): las preguntas que fallas reaparecen antes y las acertadas esperan más.
- Modo examen simulado: 10 preguntas aleatorias, 10 minutos de cronómetro y veredicto de apto a partir del 60%.
- Guardados, lecciones completadas, recursos generados y vista de progreso persistentes.
- Exportación e importación del progreso como archivo JSON: backup descargable y restauración sin perder datos.
- Diseño responsive y atajo de búsqueda `Ctrl/Cmd + K`.

## Producción local

```bash
npm run build
npm start
```

`server.mjs` sirve `dist/` y la API de Strata desde el mismo origen. Lee `.env` y `.env.local`, y las variables de entorno reales tienen prioridad. `HOST` y `PORT` permiten cambiar la dirección de escucha (por defecto `127.0.0.1:5173`). La API de producción limita peticiones a **30 por 15 minutos por IP** de forma predeterminada; configura `NEXO_RATE_LIMIT_MAX` y `NEXO_RATE_LIMIT_WINDOW_MS`, o usa `0` para desactivar el límite. No basta con publicar solamente `dist/` si quieres conservar la API; para exponerla en una red usa HTTPS, autenticación y un proxy adecuado. Si el proxy cambia la IP visible, configura una solución de proxy de confianza para que el límite no agrupe todos los clientes.

## Optimización

El build separa React y el renderizado Markdown en chunks propios. Las páginas de biblioteca, generación, práctica y progreso se cargan con `lazy` y `Suspense`; el panel inicial permanece cargado directamente.

## Tests

`npm test` ejecuta las pruebas de Vitest para el progreso, la persistencia local, la asignación de recursos, los flujos principales de React, la validación/fallback del generador de Strata, la accesibilidad de modales y tarjetas, y la inserción directa de enlaces.

## Progreso y almacenamiento

El porcentaje de la ruta se calcula con las 10 lecciones base: cada módulo usa sus lecciones base como denominador estable. Los recursos importados y los contenidos generados se guardan en la biblioteca personal y no inflan ese denominador. Las lecciones completadas, los guardados y los recursos personalizados se conservan en `localStorage`; reiniciar el progreso no borra la biblioteca ni los guardados.

## Exportar e importar progreso

En la vista **Mi progreso** puedes descargar un backup en JSON con las lecciones completadas, los guardados, la biblioteca personal (los recursos base ya forman parte del catálogo y no se incluyen) y las tarjetas de repaso de la repetición espaciada. El archivo se llama `nexo-backup-<fecha>.json`.

**Importar backup** lee ese archivo y lo fusiona con el estado actual: las lecciones completadas y los guardados se combinan sin duplicar, los recursos se integran en la biblioteca siguiendo la regla de fuente y título, y las tarjetas de repaso se fusionan por pregunta conservando la más avanzada (mayor caja; a igual caja, la que antes vence). La importación nunca borra datos: para restaurar una copia limpia, reinicia el progreso primero y después importa. Los backups antiguos sin tarjetas siguen siendo válidos y se importan con el progreso existente. Un archivo corrupto, de otra aplicación o con una versión desconocida se rechaza sin cambiar nada.

## Repetición espaciada

Cada respuesta actualiza una tarjeta de repaso por pregunta: acertar sube la tarjeta una caja (máximo 5) y fallar la devuelve a la primera. Los intervalos por caja son 10 minutos, 1 día, 3 días, 7 días y 21 días. Las tarjetas se guardan en `localStorage` (`nexo-srs-cards`) y "Reiniciar progreso" también las vacía. Las tarjetas viajan en el backup JSON: se exportan con el progreso y al importar se fusionan conservando la más avanzada de cada pregunta.

En Practicar, **Repaso inteligente** arma una sesión con las tarjetas vencidas primero (la más atrasada al principio), después preguntas nunca vistas y por último las que aún no tocan, para que siempre haya repaso disponible.

## Modo examen

En Practicar, **Modo examen** arma una simulación con 10 preguntas aleatorias de todo el banco (sin repeticiones, sorteo nuevo en cada examen) y un cronómetro de 10 minutos visible durante el test. Cuando el tiempo se agota, el examen termina con la puntuación acumulada hasta ese momento. La pantalla de resultados marca el examen como **Apto** con un 60% o más de aciertos. Las respuestas del examen también alimentan las tarjetas de repaso.

## Catálogo de lecturas y prácticas

La biblioteca carga `Nexo-recursos.json` como catálogo. `Nexo-recursos.md` es su versión para lectura y no se indexa de nuevo. Los títulos son los de cada recurso; el módulo, la semana y el idioma aparecen en la ficha.

## Nota sobre el generador

El generador local selecciona extractos y ejercicios de la biblioteca según el tema y sirve como fallback. Si Strata está configurado, `/api/strata/generate` genera lecciones, resúmenes, laboratorios y tests a partir de hasta cuatro extractos acotados. La respuesta se valida y las citas se reconstruyen exclusivamente con metadatos de las fuentes suministradas; el modelo no puede introducir URLs arbitrarias. Si Strata no está disponible o devuelve una respuesta inválida, se utiliza el generador local.

## IA local con Strata (opcional)

1. Copia `.env.example` a `.env.local`.
2. Ajusta `NEXO_STRATA_BASE_URL` a la URL base OpenAI-compatible de tu servidor (normalmente termina en `/v1`) y `NEXO_STRATA_MODEL` al identificador que acepta en `/chat/completions`. Si el servidor pide autenticación, rellena `NEXO_STRATA_API_KEY` **solo** en `.env.local`.
3. Reinicia `npm run dev`. No introduzcas la clave en el navegador ni uses variables `VITE_` para ella.

- **Escanear documentos → Sugerir módulos con Strata**: envía el título y hasta 600 caracteres por sección. Las sugerencias sustituyen los módulos anteriores solo cuando hay una asignación válida; revisa los cambios antes de importar. Si cambia un módulo, debes volver a elegir la semana.
- **Biblioteca → Buscar material con Strata**: envía el tema y devuelve consultas que puedes abrir manualmente. No rastrea la web ni verifica resultados.
- **Generar → Generar contenido**: envía tema, formato, nivel y extractos de hasta cuatro recursos. Devuelve contenido estructurado con fuentes y, si falla, muestra el fallback local.

La opción funciona con el servidor Vite en desarrollo o en `npm run preview`; publicar únicamente `dist/` no incluye la API. Nexo escucha solo en localhost por defecto. Si habilitas acceso desde la red, no expongas el servidor sin controlar quién puede usar el modelo. Si Strata es otro equipo de la LAN, usa una red de confianza (o HTTPS) para la comunicación.

## Autenticación básica (opcional)

Para proteger la aplicación y `/api/strata` con HTTP Basic Auth, define las dos credenciales en `.env.local`:

```bash
NEXO_AUTH_USERNAME=tu-usuario
NEXO_AUTH_PASSWORD=tu-contraseña
```

Reinicia `npm run dev` o `npm run preview`. El navegador pedirá usuario y contraseña al abrir la aplicación. Si ambas variables están vacías, la autenticación queda desactivada; si solo se define una, el servidor no arranca.

HTTP Basic Auth codifica las credenciales, pero no las cifra. Úsala solo en una red de confianza o con HTTPS si el servidor se expone fuera de localhost. Publicar únicamente `dist/` no incluye esta protección.

## Estructura

- `src/App.tsx`: estado y flujos de la aplicación.
- `src/courseProgress.ts`: cálculo del progreso a partir de lecciones completadas.
- `src/libraryStorage.ts`: persistencia de biblioteca y guardados.
- `src/backup.ts`: construcción, validación y fusión de backups de progreso.
- `tests/`: pruebas automatizadas de la lógica local.
- `src/data.ts`: contenido, recursos, documentos y banco de preguntas.
- `src/contentGenerator.ts`: generador local y selección de preguntas.
- `src/srs.ts`: tarjetas de repetición espaciada y construcción de sesiones de repaso.
- `src/exam.ts`: sorteo de sesiones de examen y constantes del modo examen.
- `src/aiGenerator.ts`: generación con Strata y fallback local.
- `src/useModalFocus.ts`: foco inicial, trampa de teclado y retorno de foco en modales.
- `server.mjs`: servidor Node de producción para `dist/`, API y rate limiting.
- `rateLimit.mjs`: límite de peticiones por cliente y ventana de tiempo.
- `src/LinkModal.tsx`: inserción directa de uno o varios enlaces en la biblioteca.
- `strata-api.mjs`: API local de Strata y validación de respuestas.
- `src/*.tsx`: pantallas y componentes.
- `src/*.css`: sistema visual y adaptación responsive.
