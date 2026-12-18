# CH3D — Envolvente convexa 3D incremental aleatorizada

Recurso educativo interactivo sobre la **construcción incremental aleatorizada de la envolvente convexa en R³ con grafo de conflictos**. Proyecto final de Diseño y Análisis de Algoritmos (Ciencia de la Computación).

- Sitio: https://john31415.github.io/ch3d/
- Repositorio: https://github.com/John31415/ch3d
- Idioma: la interfaz está en inglés; este README y `docs/` están en español.

## Objetivo

Que el usuario pueda *estudiar* el algoritmo, no solo verlo ejecutarse: fundamentos geométricos, la variante exacta del algoritmo, el grafo de conflictos sincronizado con la escena 3D, corrección, análisis de complejidad esperada y contraste con experimentos reproducibles. Cada afirmación teórica del sitio lleva una etiqueta de estatus (`Proved here`, `Cited`, `Exercise`, `Experimental`, etc.) y una cita con clave de `src/content/references.js`.

**Variante canónica:** de Berg, Cheong, van Kreveld y Overmars, *Computational Geometry*, 3ª ed., cap. 11 [`deBerg2008`]. Las diferencias con Sacks y con otras fuentes están en la página *Algorithm* y en [`docs/ALGORITHM.md`](docs/ALGORITHM.md).

## Contenido del sitio

| Ruta | Contenido |
|---|---|
| Overview | Recorrido en tres niveles y resultados centrales (6n − 20, O(n log n)) |
| Foundations | Envolvente convexa, de 2D a 3D, orientación, visibilidad, horizonte, half-edge, cotas de Euler, predicados |
| Algorithm | Variante usada, pseudocódigo con numeración del libro, reproductor embebido, widget de P(e), invariantes |
| Laboratory | Escena 3D, grafo de conflictos, inspector de pasos, presets de casos especiales (`?n=&seed=`, `?preset=`) |
| Analysis | Mapa de resultados, corrección, peor caso Θ(n³), cambio estructural esperado, coste de conflictos, cota inferior |
| Experiments | Distribuciones, medias ± desviación sobre semillas, cotas teóricas superpuestas, export CSV |
| Bibliography | Fuentes con estado *Read* / *Listed*, dónde se usa cada una y BibTeX |

## Ejecutar

Requisitos: Node 26 (fijado en `.nvmrc`; el CI lo lee de ahí) y npm.

Para usar la aplicación hace falta un navegador moderno con **WebGL**: la escena 3D del Laboratory y el reproductor de Algorithm lo necesitan. Sin WebGL la escena se oculta con un aviso (ver «Limitaciones conocidas»).

```bash
git clone https://github.com/John31415/ch3d.git
cd ch3d
npm ci
npm run dev        # desarrollo
npm run build      # produce dist/
npm run preview    # sirve dist/ bajo /ch3d/
```

Las URLs usan `HashRouter` (`/ch3d/#/ruta`) y la base es `/ch3d/`. Abre `http://localhost:<puerto>/ch3d/` con `preview`.

## Pruebas

```bash
npm run lint
npm run test:run          # todos los tests
npm run test:ci           # como en CI (forks, 2 workers)
```

Ver [`docs/TESTING.md`](docs/TESTING.md) para el comando acotado en memoria y las reglas de los tests.

## Despliegue

Cada push a `main` ejecuta lint, tests y build; si pasan, despliega en GitHub Pages. Ver [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Estructura

```
src/
  algorithms/   núcleo independiente de la interfaz: convex-hull, geometry,
                data-structures, experiments (se prueba sin la escena 3D)
  components/   interfaz compartida y visualización (three.js / SVG)
  content/      references.js: única fuente de citas
  features/     código por página: foundations, algorithm, analysis, experiments,
                laboratory, bibliography, home, …
  hooks/ pages/ styles/ utils/   routes.js   App.jsx
docs/           documentación académica y de proyecto
```

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/ALGORITHM.md`](docs/ALGORITHM.md) | Especificación de la variante implementada |
| [`docs/CORRECTNESS.md`](docs/CORRECTNESS.md) | Invariantes y resultados de corrección (enunciados) |
| [`docs/COMPLEXITY.md`](docs/COMPLEXITY.md) | Resultados de complejidad (enunciados) |
| [`docs/ROBUSTNESS.md`](docs/ROBUSTNESS.md) | Predicados, hipótesis de posición general, degeneraciones |
| [`docs/DESIGN_DECISIONS.md`](docs/DESIGN_DECISIONS.md) | Decisiones de diseño e implementación |
| [`docs/TESTING.md`](docs/TESTING.md) | Estrategia de pruebas |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | CI y GitHub Pages |
| `docs/PROJECT_STATE.md`, `docs/ROADMAP.md` | Estado del proyecto y plan por fases |
| `docs/audit/` | Auditorías del texto frente a las fuentes |

**Las demostraciones viven solo en la aplicación** (páginas *Foundations* y *Analysis*). Los documentos de `docs/` recogen enunciados, hipótesis y decisiones, y remiten al resultado por su id (`resultsMap.js`).

## Limitaciones conocidas

- **Edición de puntos.** El enunciado original (`prompt.md` §3.C) pedía añadir, eliminar y mover puntos, introducir coordenadas y elegir un orden de inserción manual. El Laboratory **no** lo implementa: trabaja con nubes generadas por semilla, distribuciones y presets, con reproducción paso a paso, retroceso y reinicio con semilla. Fue una decisión de alcance (Q2).
- **Posición general.** Los resultados probabilísticos (Lema 11.3, Lema 11.6, Teorema 11.7) se demuestran bajo posición general. El código acepta degeneraciones locales exactas, pero no fusiona caras coplanares: la salida es una triangulación de la frontera. Ver `docs/ROBUSTNESS.md`.
- **Coste real.** La implementación escanea todas las caras para hallar las visibles, así que su tiempo no refleja la cota O(n log n) del algoritmo del libro [Experimental]. Los contadores de conflictos sí se contrastan con la teoría.
- **Fuentes `Listed`.** Clarkson–Shor, Mulmuley y Shewchuk están verificadas solo bibliográficamente; ninguna afirmación del sitio se apoya en ellas.
- **WebGL es obligatorio.** Sin WebGL, la escena 3D (Laboratory y el reproductor de Algorithm) se oculta con un aviso; el grafo de conflictos, el inspector y los controles de reproducción siguen funcionando, pero no hay visor 2D de respaldo (D18).
- **Material con copyright.** Los PDF del libro y de las diapositivas no están en el repositorio.
