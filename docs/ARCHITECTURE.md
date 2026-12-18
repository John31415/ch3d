# Arquitectura

Principio: **el algoritmo es independiente de la interfaz** y se prueba sin la escena 3D. Las páginas consumen un estado algorítmico único (los snapshots), de modo que geometría, grafo de conflictos e indicadores siempre corresponden al mismo paso.

## Capas

```
src/algorithms/   núcleo puro (sin React, sin three.js)
src/features/     módulos por página: datos, cadenas de UI y lógica propia de cada una
src/components/   interfaz compartida (ui, layout, visualization, experiments)
src/hooks/        useHullPlayback, usePageTitle, useReducedMotion, useSectionScroll
src/pages/        una página por ruta, cargada con React.lazy
src/content/      references.js: única fuente de citas
src/styles/       tokens.css y themes.css (variables), más CSS por área
```

Dirección de dependencias: `pages` → `features`/`components`/`hooks` → `algorithms`. Ningún módulo de `algorithms` importa de las demás capas (regla de diseño; se comprueba con `grep`, ver `docs/TESTING.md`).

## Núcleo (`src/algorithms`)

| Directorio | Módulos |
|---|---|
| `geometry/` | `vector3`, `orientation` (predicado robusto), `exactOrientation` (BigInt), `halfEdge`, `pointCloud`, `distributions` |
| `convex-hull/` | `algorithm` (CONVEXHULL), `tetrahedron`, `visibility`, `horizon`, `insertion`, `conflictGraph`, `updateConflictGraph`, `model`, `snapshot`, `playback`, `validateHull` |
| `convex-hull/` (apoyo a la interfaz) | `pseudocodeMap` (fase → líneas del libro), `horizonConflicts` (P(e) por arista), `graphForPhase` (grafo que muestra cada fase) |
| `experiments/` | `hullExperiment`, `batchExperiment`, `operationStats`, `exportExperiments` |

`computeConvexHull3D` admite `recordSnapshots` (por defecto `true`; los lotes de experimentos lo desactivan) y un `onStep` opcional.

## Flujo de datos

1. `computeConvexHull3D` produce el resultado y la lista de **snapshots** (datos planos: `{id, vertexIds}`, `{id, position}`; `result.hull.faces` es half-edge con referencias circulares y no se serializa).
2. `useHullPlayback` recorre los snapshots (paso, retroceso, reproducción, velocidad).
3. `HullViewer` (escena 3D), `ConflictGraphViewer`, `StepInspector` y `PlaybackControls` leen el mismo snapshot.
4. El Laboratory y el reproductor de *Algorithm* reutilizan esos componentes; `graphForPhase` decide qué grafo corresponde a cada fase.

## Interfaz

- **Rutas:** `src/routes.js` es la única fuente de menú y títulos. `HashRouter`, base `/ch3d/`.
- **Enlaces a sección:** `sectionPath(path, id)` → `#/ruta?s=id`; `useSectionScroll` hace el scroll. Nunca `href="#id"`.
- **WebGL:** un solo `Canvas` por página; `SceneErrorBoundary` y `features/algorithm/webgl.js` cubren la ausencia de WebGL. Las mini-visualizaciones 2D son SVG.
- **Experimentos:** `experiment.worker.js` ejecuta los lotes fuera del hilo principal; `useExperimentRunner` gestiona progreso y cancelación.
- **Contenido formal:** `Result`, `Theorem`, `Lemma`, `Proof`, `StatusBadge`, `Cite` y `Tex` (KaTeX). La tabla de resultados sale de `features/analysis/resultsMap.js`.
- **Temas:** variables semánticas en `tokens.css` y `themes.css` (`depth` oscuro, `mineral` claro). Ningún componente asigna HEX directamente.

## Dónde cambiar qué

| Quiero… | Tocar |
|---|---|
| Añadir una fuente | `src/content/references.js` y, si se cita, `features/bibliography/bibliographyData.js` (un test avisa si no coinciden) |
| Añadir un resultado teórico | su sección en `pages/Analysis.jsx` y una fila en `resultsMap.js` |
| Añadir una ruta | `src/routes.js` y `App.jsx` |
| Cambiar un texto de UI | el módulo `strings.js` de su feature |
