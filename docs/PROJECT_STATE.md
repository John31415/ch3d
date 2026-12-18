# CH3D — Estado del proyecto (PROJECT_STATE)

Última actualización: 2026-12-07 (cierre de la Fase 1).
Se actualiza al final de cada fase con las líneas que entrega el HANDOFF. Plan completo en `docs/ROADMAP.md`.

## 1. Identidad

- Recurso educativo web sobre la construcción incremental aleatorizada de la envolvente convexa 3D con grafo de conflictos. Proyecto final de Diseño y Análisis de Algoritmos.
- Repo: `~/Uni/4to/DAA/ch3d` · remoto `https://github.com/John31415/ch3d.git` · despliegue https://john31415.github.io/ch3d/ (cada push a `main`).
- Fuentes de verdad: de Berg et al., cap. 11 (11.1–11.3); Sacks, `hull3d.pdf`. Variante canónica provisional: de Berg (cuatro puntos no coplanares fijos + permutación del resto; fusión de caras coplanares).

## 2. Stack y convenciones (hechos verificados en la inspección de F0)

- React 19.3 + Vite 8 + Vitest 5 (jsdom), three 0.187, @react-three/fiber 9, drei 10, react-router-dom 7 con **HashRouter**, lucide-react, KaTeX 0.19 (instalado, **sin uso**).
- `vite.config.js`: `base: '/ch3d/'`.
- Scripts actuales: `dev`, `build`, `lint`, `preview`, `test` (= `vitest`, modo watch).
- CI (`.github/workflows/deploy.yml`): checkout → Node 26 → `npm ci` → `npm run build` → Pages. **No ejecuta lint ni tests.**
- Estilos en `src/styles`: tokens, themes, global, typography, layout, laboratory (1279 líneas), conflict-graph. Colores válidos: `tokens.css` + `themes.css` (no `css.md`).
- Tests: 39 archivos, 369 tests en verde (44.8 s; 39 workers con ~1.9 s de arranque cada uno).

## 3. Estado por área

| Área | Estado | Evidencia / nota |
|---|---|---|
| Algoritmo (`src/algorithms/convex-hull`) | Completo, testeado | 12 módulos + tests colocados |
| Geometría (`src/algorithms/geometry`) | Completo, testeado | vector3, orientation, halfEdge, pointCloud |
| Experimentos (lógica) | Funcional, testeado | batch, stats, scaling, CSV |
| Visualización (`src/components/visualization`) | Completa, testeada | `StepInspector.jsx` 634 líneas (test 823) |
| Laboratory | Completa | 171 líneas; huecos vs. prompt.md en F7 |
| Experiments (página) | Funcional, a revisar | 374 líneas, sin tests de página |
| Foundations | Borrador estático | 177 líneas; solo se vieron encabezados |
| Algorithm | Borrador estático | 205 líneas; solo se vieron encabezados |
| Home / Analysis / Bibliography | Placeholders | 13 líneas c/u |
| KaTeX | Sin uso | 0 referencias |
| README | Plantilla de Vite | 16 líneas |
| `docs/` | Creado en F0 (este archivo y ROADMAP) | — |

## 4. Deuda técnica y riesgos conocidos

1. **`package-lock.json` no aparece en `git ls-files`** pero el CI usa `npm ci` y `cache: npm` (ambos lo requieren). Verificar el último run de Actions. *(F1)*
2. CI sin lint ni tests: un push roto se despliega. *(F1)*
3. PDFs versionados: dos copias del libro (`ideas/books/` e `ideas/context/`) + `hull3d.pdf`. Posible redistribución de material con copyright en repo público; quitarlos del índice no limpia el historial. *(F1, Q5)*
4. `index.html`: `lang="en"`, título fijo "ch3d", favicon con ruta absoluta (comprobar reescritura con `base` en `dist/`). *(F1)*
5. Sin evidencia de carga de Inter/JetBrains Mono (solo fallbacks de `tokens.css`). *(F1)*
6. HashRouter: `href="#sección"` rompe la navegación; usar `?s=` + scroll programático. *(F1)*
7. Sin code splitting aparente: three.js en el bundle inicial. *(F1)*
8. UI mayormente en inglés. *(Q1, F2.5)*
9. Restos de plantilla (`hero.png`, `react.svg`, `vite.svg`, `public/icons.svg`): uso sin comprobar. *(F1)*
10. `ideas/prompts/css.md` tiene colores obsoletos (válido solo para estructura y principios).
11. Sin tests de páginas ni de `AppLayout`, `ThemeToggle`, `MetricChart`, `ConceptSection`.
12. Node 26 solo fijado en CI; sin `.nvmrc`/`engines`. *(F8)*

## 5. Lo que la inspección de F0 NO permitió comprobar

- Contenido y corrección del texto de Foundations y Algorithm.
- Predicado de orientación (exacto, épsilon o adaptativo) y tratamiento de degeneraciones.
- Qué variante implementa el código (selección del tetraedro, fusión de caras coplanares, permutación).
- Estado de `npm run lint` y cobertura de tests.
- Carga de fuentes, contenido de `.gitignore`, resultado del último despliegue, tamaño del bundle.
- Qué hace exactamente el retroceso de pasos en el Laboratorio.

## 6. Notas sobre las fuentes (para F3–F4)

- Sacks y de Berg difieren en: inicialización (Sacks permuta todos los puntos; de Berg fija cuatro no coplanares y permuta el resto), degeneraciones (Sacks: caras no triangulares; de Berg: fusión) y detalle del argumento de 6n−20 (de Berg trata los cuatro primeros como fijos y obtiene `E[deg] ≤ 6`).
- El libro acota Σ|P(e)| ≤ 96 n ln n usando el Teorema 9.15 (cap. 9), **no incluido** en los materiales adjuntos.
- Peor caso O(n³) y equivalencia de definiciones de envolvente: Ejercicios 11.2 y 11.1 del libro (no demostrados en el texto).
- La cota inferior Ω(n log n) no está en las fuentes adjuntas: buscar y citar en F4.

## 7. Decisiones vigentes

- HashRouter se mantiene (`/ch3d/#/ruta`).
- Un solo `Canvas` WebGL activo por página; mini-visualizaciones 2D en SVG.
- Etiquetas de estatus en toda afirmación teórica (`[Demostrado aquí]`, `[Citado: clave]`, `[Ejercicio del libro, demostrado aquí]`, `[Experimental]`).
- Citas centralizadas en `src/content/references.js`.

## 8. Decisiones abiertas

Q1 idioma de la UI · Q2 alcance de edición de puntos · Q3 profundidad de la demostración de Σ|P(e)| · Q4 variante ante degeneraciones · Q5 repo público y PDFs en el historial. Detalle y recomendaciones en `docs/ROADMAP.md` §4.

## 9. Historial de fases

| Fase | Estado | Fecha | Resumen |
|---|---|---|---|
| F0 | Hecha | 2026-12-06 | Diagnóstico, cobertura de prompt.md, arquitectura de información, backlog F1–F8 (+F2.5, F3.5) |
| F1 | Hecha | 2026-12-07 | Repo/CI, shell, code splitting, Home (hero SVG B) |


## Decisiones resueltas (2026-12-06, tras la Fase 0) — prevalecen sobre el resto del documento
- Q1: la interfaz web va en INGLÉS. Se cancela F2.5. F3 depende de F2. docs/ del repo y el chat siguen en español.
- Q2: sin edición de puntos en el Laboratory. F7 eliminada; solo queda en F8 verificar el retroceso de pasos y el reinicio con semilla. Documentar el hueco frente a prompt.md §3.C en el README.
- Q3: la demostración de Σ|P(e)| irá en un componente Proof plegable en Analysis. Se necesitan las páginas del cap. 9 de de Berg (configuration spaces, Teorema 9.15) y/o ric3d.pdf de Mulzer; el usuario las subirá al Project antes de F4.
- Q4: se describen las degeneraciones pero se evitan: hipótesis de posición general documentada, detección con mensaje claro, sin fusión de caras coplanares.
- Q5: repo público. Quitar todos los PDFs del índice, añadirlos a .gitignore y purgar el historial (git filter-repo + force push, con copia de seguridad previa).


## Cierre de F1 (2026-12-07)

- Estado: F1 hecha. Salvo revisión visual manual pendiente de confirmar.
- Tests: 48 archivos, 409 tests en verde. CI: `verify` (lint + test:ci + build) → `deploy`.
- Historial reescrito (PDFs purgados, hashes nuevos). Copias fuera del repo: ../ch3d-pre-purge.bundle, ../ch3d-origin-mirror.git, ../ch3d-ideas-backup (contienen los PDFs; no subir). No se pidió purga de caché a GitHub Support.
- JS inicial 293 kB (94 kB gzip); three.js solo en el chunk de Laboratory (989 kB / 262 kB gzip).
- Nuevo: src/routes.js (fuente única de menú y títulos), hooks usePageTitle / useSectionScroll (+ sectionPath) / useReducedMotion, src/features/home/* (homeData, heroProjection, HeroHull, ResultsTable, strings), src/styles/home.css.
- Convención: deep links = `sectionPath(path, id)` → `#/ruta?s=id`. Nunca `href="#id"`.
- Los snapshots son datos planos ({id, vertexIds}, {id, position}); `result.hull.faces` es half-edge con referencias circulares (no JSON.stringify).
- Métrica "caras creadas" = 4 + Σ createdFaceIds (convención del Lema 11.3).
- Home: n=30, semilla 42 → h=16, 28 caras, 42 aristas, 95 creadas (cota 160). Faces y edges cumplen 2h−4 y 3h−6 con igualdad (simplicial). Tabla de una sola semilla, etiquetada [Experimental] / [Cited].
- Riesgos corregidos: #1 (lockfile) era falso, #2, #3, #4, #5, #6, #7 resueltos. #8 UI en inglés: ThemeToggle y Home hechos; revisar el resto en F2.
- Deuda nueva: (a) Foundations y Algorithm usan clases sin CSS (page-header, section-index, foundations-page, concept-content, section-number) → F2; (b) la insignia "Cited: de Berg et al., ch. 11" de Home no usa clave de references.js → migrar a Cite en F2; (c) al navegar sin ?s= se conserva el scroll de la página anterior; (d) chunk obsoleto tras un despliegue falla al navegar a una ruta lazy → error boundary en F8; (e) cabecera doble th colSpan/scope=colgroup en la tabla de Home → auditoría de accesibilidad en F8; (f) `.home-table td:nth-child(5)` asume 8 columnas; (g) el Laboratory no lee la semilla de la URL (el botón "View in 3D" asume los valores por defecto 30/42); (h) README sigue siendo la plantilla de Vite (F6).
- Historial de fases: F1 | Hecha | 2026-12-07 | Repo/CI, shell, code splitting, Home (hero SVG B).

## Cierre de F2a (2026-12-09)

- Estado: F2a hecha (infraestructura + auditoría + secciones 01–04). F2b pendiente: horizonte, half-edge, cotas (Teorema 11.1), predicados.
- Edición del libro: 3ª ed. (Springer 2008, ISBN 978-3-540-77973-5). El nombre de archivo "…2e…" es erróneo.
- Nuevo: `src/content/references.js` (+`formatCitation`), `components/ui/{Tex,Cite,StatusBadge,statusLabels,Callout,Figure,Proof}`, `ConceptSection` con props `status/why/aside/wide`, `styles/{content,foundations,figures}.css`.
- Foundations: módulos puros `hull2d`, `insert2d`, `orientation3d`, `visibility3d`, `figureGrid`; figuras 1.1–4.1 (`HullVisibilityFigure` admite `showHorizon`). Ids: convex-hull, incremental-2d, orientation, visibility, horizon, data-structures.
- Convención verificada por test sobre hulls reales: positivo = exterior = visible (orient3d < 0 para los demás vértices de cada cara).
- Hull de referencia de la figura 4.1: n=30, semilla 42, 16 vértices, 28 caras; q = centroide + 2·(1,0,0) ve 7 caras.
- Tests: 56 en foundations/sectionLinks en verde; suite completa pendiente de ejecutar.
- Pendiente: (a) afirmar/verificar que el 3D no fusiona caras coplanares (F3.5); (b) Sacks vs de Berg en el caso coplanar (F3.5, Mulzer); (c) contigüidad de la región visible: [Citado], demostrar en F4; (d) Bibliography debe usar las claves de references.js como ids (F6); (e) secciones 05 y 06 con texto antiguo; (f) revisión móvil/táctil de las figuras; (g) Algorithm.jsx con marcado a mano (F3).
- Lecciones: `<output>` tiene rol status; grid sin columnas desborda (usar minmax(0,1fr)); sticky solo con ≥900 px de alto.
- Historial: F2a | Hecha | 2026-12-09 | Infraestructura KaTeX/citas, auditoría, secciones 01–04 con figuras.

## Cierre de F2b (2026-12-09)

- Estado: F2 hecha (F2a + F2b). Secciones 01–08 de Foundations con figuras 1.1–8.1.
- Tests: 78 archivos, 566 tests en verde (suite completa, 165 s). ESLint limpio. Build OK (Foundations 362 kB / 108 kB gzip).
- Nuevo: horizonCycle, horizonRing, halfEdgeMesh, halfEdgeLayout, boundsData, doubleCount, exactOrient, degeneracyData (módulos puros con test); componentes HullVisibilityFigure(showHorizon), HalfEdgeFigure, BoundsFigure, PredicateFigure; Figure con Enlarge (portal); fitScale/hullRadius.
- Ids: horizon, half-edge, bounds, predicates (data-structures renombrado).
- HALLAZGO: Q4 no se cumple. Solo se detecta la degeneración global. Cubo → 12 triángulos/8 vértices; punto sobre cara/arista → salida dependiente del orden (F6V5/F4V4); predicado sin tolerancia falla desde k≈48 (0,10 %), 4,55 % en k=52 (semilla 1). Todo en docs/audit/foundations.md filas 24–26. Decidir en F3.5: detectar y avisar, o documentar como comportamiento definido.
- Pendiente: (a) Cite en la insignia de Home; (b) revisión táctil; (c) ids de marcadores SVG globales; (d) contigüidad de la región visible y ciclo completo de salientes (demostrar en F4); (e) peso del chunk Foundations en F8.
- Lecciones: literales de malla 2^-20 con 17 dígitos; heredoc en /tmp para scripts con "!"; validar el comparador antes de medir.
- Historial: F2b | Hecha | 2026-12-09 | Secciones 05–08, figuras 5.1–8.1, Enlarge, mediciones del predicado.
## Cierre de F3a (2026-12-14)

- Estado: F3a hecha (auditoría, texto, PseudocodeBlock, tabla de variantes). F3b pendiente: graphForPhase, ExecutionPlayer (lazy), widget P(e), enlace al Laboratory con ?n=&seed=. Pendiente de confirmar: revisión visual manual.
- Tests: 83 archivos, 588 tests en verde (suite completa, 112 s). ESLint limpio. Build OK (JS inicial 295 kB; Algorithm 20 kB; chunk de KaTeX compartido con Foundations 261 kB; Laboratory 988 kB).
- Nuevo: docs/audit/algorithm.md; algorithms/convex-hull/{pseudocodeMap,horizonConflicts}.js (+tests); features/algorithm/{activeLines,pseudocodeLines,strings,variantRows}.js, components/{PseudocodeBlock,VariantTable}; styles/algorithm.css; etiqueta de estatus `stated`; Algorithm.jsx reescrito (ids: overview, variant, initialization, insertion, conflict-graph, update, pseudocode, invariants); el hook exporta EXTERIOR_PHASES e INTERIOR_PHASES.
- Hallazgos del código: permuta todos los puntos y toma a,b,c,d como primeros válidos (tests exactos en coma flotante); no hay fase para la línea 21; la línea 20 del libro se aplica antes de calcular los conflictos nuevos; el código descarta pᵣ de P(e). n=30, semilla 42: 33 snapshots (7 de inicialización, 26 pasos: 19 exteriores, 7 interiores); primera inserción exterior p7: 2 caras visibles, 4 aristas de horizonte, 4 caras nuevas (|P(f)| = 6, 8, 8, 10).
- Convención: la página Algorithm usa la clase `foundations-page` por su layout (renombrar a una clase común en F8). El pseudocódigo es una adaptación con la numeración del libro, no el texto literal (Q5).
- Afirmaciones con razonamiento propio (marcadas en la página y en la auditoría): equivalencia del orden aleatorio con el de de Berg en posición general; equivalencia de borrar pᵣ antes o después de calcular conflictos.
- Pendiente: (a) revisión visual en ambos temas y tres anchos; (b) ExecutionPlayer con React.lazy y fallback sin WebGL; (c) graphForPhase extraído de Laboratory.jsx (aviso previo); (d) Laboratory lee ?n=&seed= (deuda g), límites 4..100; (e) ConflictGraphViewer trae su propio h2: revisar jerarquía al embeberlo; (f) completar docs/audit/algorithm.md con el texto final; (g) el invariante 3 remite a Foundations 06 en prosa, sin enlace.
- Historial: F3a | Hecha | 2026-12-14 | Auditoría, pseudocodeMap, horizonConflicts, PseudocodeBlock, VariantTable, Algorithm.jsx.

## Cierre de F3b (2026-12-15)

- Estado: F3 hecha (F3a + F3b). Reproductor embebido en Algorithm (sección 07), widget P(e), enlace al Laboratory con ?n=&seed=. Revisión visual manual aprobada.
- Tests: 87 archivos, 608 tests en verde (suite completa, 122 s). ESLint limpio. Build OK: JS inicial 295,30 kB (sin cambios), Algorithm 21,12 kB, ExecutionPlayer 6,83 kB; three.js en un chunk compartido con Laboratory (985 kB / 261 kB gzip, nombre `labParams-*.js`).
- Nuevo: algorithms/convex-hull/graphForPhase.js (extraído de Laboratory.jsx), features/laboratory/labParams.js (parseLabParams, labPath; límites 4..100, por defecto 30 y 42), features/algorithm/{webgl.js, components/ExecutionPlayer, components/HorizonConflictsWidget}, PseudocodeNotes y prop showNotes en PseudocodeBlock, prop headingLevel (por defecto 2) en ConflictGraphViewer, StepInspector y PlaybackControls.
- Laboratory lee ?n=&seed= solo al montar (cierra la deuda g de F1).
- Maquetación de Algorithm: en ≥1100 px el índice pasa a ser horizontal y la rejilla de foundations-page se desactiva (solo `.algorithm-page`); el reproductor ocupa el ancho completo. En ≥1280×720 los controles y la escena flotan abajo a la derecha (botón "Floating windows" para apagarlo; se ocultan fuera de la sección con IntersectionObserver). Graph, Inspector y P(e) son pestañas; las notas por línea van al final.
- Hallazgo: en el estado inicial el grafo llega vacío y ConflictGraphViewer muestra "not available"; causa sin investigar.
- Lecciones: `position: static` no quita el z-index heredado (usar `z-index: auto` e `isolation: isolate`); un ancho reservado fijo se suma al margen de la página (medir el espacio libre con getBoundingClientRect); no dar CSS de paneles reutilizados sin haber visto sus reglas (laboratory.css fija alturas, sticky y áreas de rejilla).
- Pendiente: (a) montar el reproductor solo al entrar en pantalla (el chunk de three.js se descarga al abrir Algorithm); (b) mensaje útil para el grafo en el estado inicial; (c) jerarquía de h3 embebidos (F8); (d) error boundary para chunks obsoletos (F8); (e) renombrar foundations-page a una clase común y limitar el ancho de texto en Algorithm (F8); (f) "predice antes de ver" no hecho (opcional); (g) F3.5.
- Historial: F3b | Hecha | 2026-12-15 | graphForPhase, labParams, headingLevel, ExecutionPlayer, widget P(e), maquetación a ancho completo con ventana flotante.

## Cierre de F3.5 (2026-12-15)

- Estado: F3.5 hecha. Revisión visual manual aprobada.
- Tests: 95 archivos, 660 tests en verde. ESLint limpio. Build OK.
- Predicado: `orient3d` = determinante + filtro de error (2^-49 · permanente) + recurso a BigInt exacto; solo el signo está garantizado. `orient3dFloat` = determinante plano, solo para medir en Foundations 08. Cota del filtro SIN VERIFICAR frente a Shewchuk 1997 (DCG 18(3):305-363, doi:10.1007/PL00009321); comprobada solo empíricamente (10 500 casos k=30..53 sin discrepancias).
- Nuevo: algorithms/geometry/exactOrientation.js (exactOrientSign, exactCollinear), algorithms/convex-hull/validateHull.js (validateHull, validateConflictGraph: oráculo exacto), features/laboratory/{presets.js, strings.js, PresetPanel.jsx}, components/visualization/SceneErrorBoundary.jsx, clearHighlights en hullPhaseSnapshot.js, docs/ROBUSTNESS.md (borrador, H1..H8).
- Tetraedro inicial: la colinealidad de `c` usa exactCollinear.
- Q4 REVISADA (pendiente de confirmación): se aceptan y documentan las degeneraciones exactas; las globales (idénticos, colineales, coplanares) siguen siendo error. Salida con degeneraciones: triangulación de la frontera, sin fusión de coplanares; F = 2V-4.
- Medido (alcance limitado): punto sobre cara/arista es vértice ⇔ está entre los cuatro iniciales (300 órdenes, 2 entradas; no demostrado en general). Nube casi plana: con el predicado plano 200/200 errores; con el robusto, hulls válidos según validateHull.
- Laboratory: selector de presets (`?preset=<id>&seed=<k>`), nota con lo medido y la ejecución actual, aviso sin WebGL con error boundary, estado final sin resaltados (`final={playback.isLast}` en HullViewer; también en ExecutionPlayer).
- Incidente: 19950cd perdió el error "All points are collinear"; corregido en 8b57461.
- Pendiente: (a) contrastar la cota del filtro con el artículo; (b) revisar docs/audit/algorithm.md y variantRows (decían "tests exactos en coma flotante" para el tetraedro); (c) H6 duplicados razonado, no medido; (d) test del cableado de `final`; (e) StatusBadge en la nota de presets; (f) F8: visor 2D sin WebGL; (g) F4: H8, backwards analysis bajo posición general.
- Historial: F3.5 | Hecha | 2026-12-15 | Predicado robusto, oráculo exacto, comportamiento por clase degenerada, ROBUSTNESS.md, presets.

## Cierre de F4a (2026-12-16)

- Estado: F4a hecha (N.0–N.3 del ROADMAP: mapa de resultados, corrección, peor caso, cambio estructural esperado). F4b pendiente: Σ|P(e)| (Teorema 9.15), ensamblado O(n log n), cota inferior Ω(n log n), teoría vs. experimento. Revisión visual manual pendiente de confirmar.
- Tests: 106 archivos, 693 tests en verde. ESLint limpio. Build OK (JS inicial 297,26 kB; Analysis 41,74 kB).
- Nuevo: components/ui/{Result,Theorem,Lemma}; features/analysis/{resultsMap,sectionPaths,strings,verifyInvariants,worstCaseInput,worstCaseMeasure,expectedStructure}.js (+tests) y components/{ResultsTable,InvariantsFigure,WorstCaseFigure,ExpectedFacesFigure}; styles/analysis.css; `onStep` opcional en computeConvexHull3D; claves listed shewchuk1997, clarksonShor1989, mulmuley1994.
- Analysis.jsx ids: results-map, correctness, worst-case, expected-structure. Resultados en la página: Lemma N.1 (región visible, cited), N.2 (cuña), Thm N.3 (corrección, por inducción), N.4 (peor caso, cota superior), N.5 (cota inferior Θ(n³)), Lemma 11.3 (6n−20).
- Hipótesis: N.3 y Lemma 11.3 bajo posición general; N.1 sin ella (evidencia en cubo+centro, 40 órdenes). Lemma 11.3 corrige al libro: los cuatro iniciales pueden ser interiores (cuenta con k).
- Hallazgos: findVisibleFaces escanea todas las caras (no lee F_conflict); stats.createdFaces excluye las 4 iniciales (total = 4 + createdFaces); la entrada mala de N.5 no está en posición general y fuerza ≈ 2n³/27 pruebas.
- Pendiente: (a) revisión visual; (b) resultsMap sin lema de la cuña ni matiz en `correctness`; (c) "Shape" de N.5 sin demostrar; (d) embebidez de C_r sin demostrar; (e) renumerar teoremas provisionales N.1–N.5; (f) ROBUSTNESS.md H8, audit/algorithm.md y variantRows; (g) verificar claves listed; (h) colSpan (F8).
- Historial: F4a | Hecha | 2026-12-16 | Result/Theorem/Lemma, mapa N.0, corrección, peor caso Θ(n³), Lemma 11.3.
## Cierre de F4b (2026-12-16)

- Estado: F4 hecha (F4a + F4b). Analysis con secciones 00–07. Revisión visual de 00–07 pendiente de confirmar.
- Tests: 110 archivos, 703 tests en verde (suite completa, 224 s). ESLint limpio. Build OK.
- Nuevo: features/analysis/{sortByHull,conflictMeasure}.js (+test de sortByHull); components/{ConflictCostSection,AssemblySection,LowerBoundSection,SortingFigure,EmpiricalSection,ConflictRatioFigure} (+tests); referencia `grigoriev1996` (read: versión STOC 1996).
- Resultados: Thm 9.15 (cited, demostración reproducida; corrige "y ∈ D(Δ)" por "x_r ∈ D(Δ)"), Lemma 11.6 (proved, 48 n ln n en posición general; el libro da 96 con flaps), Thm 11.7 (proved), Thm A.6 (Ω(n log n), proved sobre cota citada; árboles de decisión aleatorizados de grado acotado). Resultados propios numerados A.1–A.6.
- Hallazgos: la implementación es Ω(n²) con todos los puntos extremos (escanea caras, reconecta half-edges y copia estado). Σ|P(e)| = conflictChecks − 4(n−4) + createdFaces.
- [Experimental] Σ|P(e)|/(n ln n), 10 semillas, n=25..400: bola 5.20→8.00; esfera 6.38→12.89, aún creciendo.
- Pendiente: (a) revisión visual, incluido n=400 en la figura 7.1; (b) embebidez de C_r sin demostrar y Lemma A.1 solo citado; (c) cota del filtro de orient3d sin contrastar (shewchuk1997 sigue listed); (d) revisar docs/audit/algorithm.md sobre los tests del tetraedro; (e) el texto de la sección 07 fija cifras medidas; (f) F8: colSpan.
- Historial: F4b | Hecha | 2026-12-16 | Teorema 9.15, Lemma 11.6, Thm 11.7, cota inferior, teoría vs. experimento.

## Cierre de F5 (2026-12-16)

- Estado: F5 hecha (F5a métricas, F5b worker, F5c figuras).
- Tests: 112 archivos, 721 tests en verde. ESLint limpio. Build OK.
- Nuevo: algorithms/geometry/distributions.js; features/experiments/{config,figures,strings,useExperimentRunner,experiment.worker}.js y components/{ExperimentForm,RunStatus,SeriesChart,FigurePanel,ResultsTable}; styles/experiments.css.
- Eliminado: components/experiments/MetricChart.jsx, algorithms/experiments/analyzeScaling.js (y su test).
- computeConvexHull3D admite `recordSnapshots` (por defecto true).
- Métricas: totalCreatedFaces = 4 + createdFaces; conflictSum = Σ|P(e)| = conflictChecks − 4(n−4) + createdFaces (test contra la definición).
- Semilla: baseSeed + 1000·n + repetición. Cada repetición cambia nube y orden.
- Límites: n 4..1600, 8 tamaños, 30 repeticiones. Esfera n=800: 3,0 s y 149 MB (antes 11,3 s y 852 MB).
- [Experimental] La implementación es cuadrática en la esfera (escanea todas las caras). h/n no permite afirmar el O(n) del Ejercicio 11.4.
- Pendiente: (a) revisar ambos temas y tres anchos; (b) el enlace del panel Σ|P(e)| va a /analysis sin ?s=; (c) exp-* usa estilos propios de botón y tabla (unificar en F8).
- Historial: F5 | Hecha | 2026-12-16 | Distribuciones, worker, métricas validadas, figuras normalizadas.

## Cierre de F6 (2026-12-17)

- Estado: F6 hecha. Revisión visual de /bibliography pendiente de confirmar.
- Tests: bibliography y references en verde (9). Suite completa y build pendientes de confirmar tras el cierre. 113 archivos de test.
- Nuevo: pages/Bibliography.jsx, features/bibliography/{ReferenceEntry,bibliographyData,bibtex,strings}, styles/bibliography.css; README formal; docs/{ALGORITHM,CORRECTNESS,COMPLEXITY,DESIGN_DECISIONS,DEPLOYMENT,ARCHITECTURE,TESTING}.md; ROBUSTNESS.md actualizado.
- Referencias: read = deBerg2008, sacks, grigoriev1996, mulzerRandinc3d, mulzerRic3d, cvutConvexHull3d, cgalConvexHull3. listed = clarksonShor1989, mulmuley1994, shewchuk1997 (solo datos bibliográficos; de shewchuk1997 solo se consultó el código público de predicados).
- Hallazgos de fuentes: Mulzer usa un único puntero de conflicto por punto (otra variante); CGAL usa quickhull; ric3d.pdf da un análisis alternativo (Clarkson). Autor de las diapositivas CTU: P. Felkel (2019).
- Filtro de orient3d: misma estructura que la etapa A de orient3d de Shewchuk (expansión transpuesta); su cota (7+56ε)ε < 2⁻⁴⁹. Razonado a partir de predicates.c, NO contrastado con el artículo.
- Decisión: las demostraciones viven solo en la app; docs/ recoge enunciados, hipótesis e ids de resultsMap.js.
- Convención: bibliographyData.js (usage) debe coincidir con los <Cite> renderizados (lo verifica un test); la página usa las claves de references.js como ids de entrada.
- Pendiente: (a) revisión visual de /bibliography; (b) verificar clarksonShor1989, mulmuley1994 y shewchuk1997 con el texto; (c) LICENSE si el curso lo exige; (d) Cite en la insignia de Home; (e) deuda F8 anterior.
- Historial: F6 | Hecha | 2026-12-17 | Bibliography, referencias verificadas, README y docs/.

## Cierre de F8 (2026-12-18)

- Estado: F8 hecha salvo la verificación en vivo y la revisión táctil (manuales, pendientes de confirmar tras el push).
- Tests: 116 archivos, 734 tests en verde. ESLint limpio. Build OK (JS inicial 299,6 kB; chunk de three.js 989 kB, solo al acercarse al reproductor o en Laboratory).
- Nuevo: .nvmrc (26) y engines; RouteErrorBoundary; MountWhenNear; listener vite:preloadError; token --color-text-on-primary; test useHullPlayback.roundtrip; D14–D18 en DESIGN_DECISIONS.
- Cambios visibles: vértices de la envolvente octaédricos; text-muted y colores geometry-* ajustados (contraste medido con script, proxy del render real); botón Run experiments con .secondary-button.is-primary.
- Corregido: selección del Laboratory ligada a su ejecución; ids SVG únicos; enlace Σ|P(e)| con ?s=; scope=colgroup en Home; mensaje del grafo vacío (los snapshots de inicialización previos a "initialize conflict graph" no llevan grafo).
- Decisión: sin visor 2D; WebGL requisito del navegador (README, D18).
- Pendiente: verificación en vivo y táctil; cota del filtro de orient3d y claves listed sin contrastar con las fuentes; foundations-page sin renombrar; h3 embebidos; peso del chunk Foundations.
- Historial: F8 | Hecha | 2026-12-18 | Accesibilidad, error handling de chunks, rendimiento del reproductor, docs.