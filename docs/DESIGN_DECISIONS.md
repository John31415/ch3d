# Decisiones de diseño e implementación

| Id | Decisión | Motivo |
|---|---|---|
| D1 | Variante canónica = de Berg cap. 11; diferencias anotadas, no mezcladas | Consistencia entre texto, pseudocódigo y código |
| D2 | Etiqueta de estatus en toda afirmación teórica | Separar demostración, cita, ejercicio y evidencia experimental |
| D3 | Citas solo por clave de `src/content/references.js`; test de que toda clave citada existe | Bibliografía verificable |
| D4 | Fuente única del texto formal: las demostraciones viven solo en la app; `docs/` tiene enunciados, hipótesis y ids | No mantener dos copias de cada prueba |
| D5 | `HashRouter` y base `/ch3d/`; enlaces a sección con `?s=` | GitHub Pages sin backend; el hash ya lo usa la ruta |
| D6 | Un solo `Canvas` WebGL por página; mini-visualizaciones 2D en SVG | Límite de contextos del navegador |
| D7 | Interfaz en inglés, documentación en español (Q1) | Decisión del autor |
| D8 | Sin edición de puntos en el Laboratory (Q2) | Alcance; hueco documentado en el README |
| D9 | Predicado `orient3d` robusto: determinante + filtro de error + BigInt exacto | Evitar salidas inválidas con puntos casi coplanares (medido en Foundations 08) |
| D10 | Degeneraciones exactas locales aceptadas, sin fusión de caras coplanares; globales (idénticos, colineales, coplanares) son error (Q4 revisada) | Cambio mínimo sobre el núcleo validado; F = 2V − 4 |
| D11 | Experimentos en un Web Worker, sin snapshots en lotes (`recordSnapshots: false`) | No bloquear la interfaz; esfera n = 800: de 11,3 s y 852 MB a 3,0 s y 149 MB |
| D12 | Semilla de experimento = baseSeed + 1000·n + repetición | Reproducibilidad con nube y orden distintos por repetición |
| D13 | Code splitting por ruta; three.js solo en el chunk del Laboratory/reproductor | JS inicial pequeño |

Las decisiones abiertas y resueltas completas están en `docs/ROADMAP.md` §4 y "Decisiones resueltas".
