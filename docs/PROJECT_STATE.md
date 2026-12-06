# CH3D — Estado del proyecto (PROJECT_STATE)

Última actualización: 2026-12-06 (cierre de la Fase 0).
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
| F1 | Pendiente | — | — |


## Decisiones resueltas (2026-12-06, tras la Fase 0) — prevalecen sobre el resto del documento
- Q1: la interfaz web va en INGLÉS. Se cancela F2.5. F3 depende de F2. docs/ del repo y el chat siguen en español.
- Q2: sin edición de puntos en el Laboratory. F7 eliminada; solo queda en F8 verificar el retroceso de pasos y el reinicio con semilla. Documentar el hueco frente a prompt.md §3.C en el README.
- Q3: la demostración de Σ|P(e)| irá en un componente Proof plegable en Analysis. Se necesitan las páginas del cap. 9 de de Berg (configuration spaces, Teorema 9.15) y/o ric3d.pdf de Mulzer; el usuario las subirá al Project antes de F4.
- Q4: se describen las degeneraciones pero se evitan: hipótesis de posición general documentada, detección con mensaje claro, sin fusión de caras coplanares.
- Q5: repo público. Quitar todos los PDFs del índice, añadirlos a .gitignore y purgar el historial (git filter-repo + force push, con copia de seguridad previa).