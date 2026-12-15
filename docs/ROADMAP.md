# CH3D — Hoja de ruta (ROADMAP)

Última actualización: 2026-12-07 (cierre de la Fase 1).
Fuente de verdad del plan. Se revisa al cerrar cada fase. El estado real vive en `docs/PROJECT_STATE.md`.

## 0. Cómo se usa

- **Una fase = un chat del Project.** Al abrirlo: leer `PROJECT_STATE.md` y este archivo, ejecutar solo la "Inspección mínima" de la fase y esperar la salida.
- **Tamaños:** S = chat corto; M = un chat completo; L = riesgo de agotar contexto (se indica un punto de corte para dividirla en dos chats).
- **Definición de hecho (DoD) común a toda fase:**
  1. `npx eslint .` sin errores.
  2. Tests en verde con el comando seguro de las instrucciones del Project (nunca nodos DOM en `assert.*`).
  3. `npm run build && npm run preview` y revisión manual bajo `/ch3d/` (todas las rutas, recarga en una ruta interna).
  4. Ambos temas, los tres breakpoints (>1100, 760–1100, <760 px) y `prefers-reduced-motion`.
  5. Bloque `HANDOFF` + líneas para `PROJECT_STATE.md` + prompt del chat siguiente.

## 1. Principios transversales

1. **Variante canónica = de Berg et al., cap. 11** (provisional hasta cerrar F3.5). Las diferencias con Sacks se anotan, no se mezclan.
2. **Etiqueta de estatus en toda afirmación teórica:** `[Demostrado aquí]`, `[Citado: clave]`, `[Ejercicio del libro, demostrado aquí]`, `[Experimental]`.
3. **HashRouter:** prohibido `href="#sección"` (colisiona con el hash de ruta). Los enlaces a sección usan `?s=` + scroll programático (utilidad creada en F1).
4. **Subruta `/ch3d/`:** nada de rutas absolutas `/algo` en JSX/CSS/`fetch`; usar `import` o `import.meta.env.BASE_URL`.
5. **WebGL:** como máximo un `Canvas` activo por página (límite de contextos del navegador). Las mini-visualizaciones 2D son SVG.
6. **Citas:** toda cita pasa por `src/content/references.js` (clave estable). La página de Bibliografía se alimenta de ese archivo.
7. **Textos de UI en módulos `strings`**, para que los tests no dependan de literales dispersos.
8. **Sin dependencias nuevas sin justificar.**

## 2. Resumen de fases

| Fase | Título | Tam. | Depende de |
|---|---|---|---|
| F1 | Shell, Home y chores de repo/CI | M | Q1, Q5 |
| F2 | Foundations (+ infraestructura KaTeX/citas) | L | F1 |
| F2.5 | Localización de componentes compartidos *(condicional a Q1 = español)* | M | F2 |
| F3 | Algorithm (ejecución embebida) | L | F2.5 |
| F3.5 | Robustez numérica y degeneraciones | M | F3, Q4 |
| F4 | Analysis (corrección y complejidad) | L | F3.5, Q3 |
| F5 | Experiments (revisión) | M | F4 |
| F6 | Bibliography, README y documentación | M | F4 |
| F7 | Laboratory (huecos imprescindibles) | M | F3.5, Q2 |
| F8 | Pulido final y verificación de despliegue | M | todas |

Cambios respecto a la propuesta inicial: ver sección 5.

## 3. Fases

### F1 — Shell, Home y chores de repo/CI (M)

**Objetivo.** Dejar una base de navegación e identidad sólida, la landing narrativa y resolver los riesgos baratos de repo/CI antes de construir contenido.

**Entregables.**
- Chores (commits separados): comprobar/arreglar `package-lock.json`; dejar de versionar `ideas/books/*.pdf` y `ideas/context/*.pdf` (`git rm --cached` + `.gitignore`); scripts `test:run` (`vitest run`) y `test:ci`; retirar restos de plantilla Vite si no se usan.
- CI: job `verify` (lint + tests + build) y `deploy` con `needs: verify`.
- `usePageTitle` ("Sección · CH3D"), `<html lang>` y meta description según idioma.
- Menú móvil (<760 px): botón accesible (`aria-expanded`), se cierra al navegar y con Esc.
- Fuentes Inter y JetBrains Mono autoalojadas (`@fontsource-variable/*`) si hoy no se cargan.
- `useSectionScroll` (deep link `?s=`) documentado.
- Code splitting por ruta (`React.lazy` + `Suspense`).
- Home: 2–3 propuestas visuales con datos reales → elección → implementación. Contenido: hero con mini-envolvente (carga diferida, estática con reduced-motion), recorrido en tres niveles (intuición, algoritmo, rigor), enunciado de los resultados centrales (6n−20, O(n log n)), acceso al laboratorio con semilla.
- Idioma de shell y Home según Q1.

**Aceptación.** El JS inicial no incluye three.js (verificar en la salida del build); cada ruta carga y recarga bajo `/ch3d/`; el CI falla si lint o tests fallan; título distinto por ruta; menú móvil operable por teclado; tests de `AppLayout` (ruta activa, menú) y `usePageTitle`.

**Archivos probables.** `index.html`, `src/App.jsx`, `src/components/layout/*`, `src/pages/Home.jsx`, `src/hooks/usePageTitle.js`, `src/hooks/useSectionScroll.js`, `src/styles/layout.css`, `src/styles/home.css` (nuevo), `.gitignore`, `package.json`, `.github/workflows/deploy.yml`.

**Dependencias.** Q1 (idioma), Q5 (repo público / historial).

**Riesgos.** Regenerar el lockfile puede cambiar versiones (validar build y tests); el lint actual puede tener errores no vistos; idioma mixto hasta F2.5; hero 3D pesado en móvil.

**Fuentes.** de Berg cap. 11 (introducción, aplicaciones), Sacks (aplicaciones), `css.md` §4.2, §14, §17.

**Inspección mínima.**
```
cd ~/Uni/4to/DAA/ch3d
git ls-files | grep -i -E 'lock|npmrc|nvmrc'; git check-ignore -v package-lock.json; cat .gitignore
node -v && npm -v
cat src/components/layout/AppLayout.jsx src/components/layout/ThemeToggle.jsx src/pages/Home.jsx src/components/ui/SectionPlaceholder.jsx
grep -n -i "font-face\|fonts\|@import" src/styles/*.css index.html src/index.css
grep -rn "hero.png\|react.svg\|vite.svg\|icons.svg" src index.html | head
npx eslint . 2>&1 | tail -20
```

---

### F2 — Foundations (L)

**Objetivo.** Auditar el texto actual contra las fuentes y convertir la página en un recorrido interactivo de los fundamentos.

**Entregables.**
- Infraestructura: componente `Math` (KaTeX, `throwOnError:false`, importa `katex/dist/katex.min.css`, salida HTML+MathML), `Figure`, `Callout` ("por qué importa"), `references.js` + `Cite`. `ConceptSection` generalizado (fórmula, figura, "por qué importa", fuente), compatible con los usos actuales.
- `docs/audit/foundations.md`: tabla afirmación → fuente → veredicto (correcta / corregir / sin fuente).
- Secciones (orden narrativo):
  1. Qué es la envolvente convexa: las dos definiciones (intersección de convexos; combinaciones convexas). *Interactivo:* puntos arrastrables en SVG, banda elástica. La equivalencia es el Ejercicio 11.1 del libro: se demuestra aquí y se etiqueta.
  2. De 2D a 3D: algoritmo incremental 2D (Sacks), aristas visibles, horizonte = 2 vértices. *Interactivo:* insertar un punto en SVG.
  3. Orientación y planos orientados: determinante 4×4. *Interactivo:* deslizar un punto a través de un plano y ver el signo.
  4. Visibilidad cara–punto: semiespacio abierto; un punto coplanar no ve la cara (de Berg 11.2).
  5. Horizonte: ciclo de aristas; recorrido antihorario.
  6. Representación: half-edge, orientación antihoraria vista desde fuera. *Interactivo:* navegar `next`/`twin`.
  7. Cotas combinatorias (Teorema 11.1): Euler, 3n−6 aristas, 2n−4 caras; exactas si es simplicial. *Interactivo:* n variable, envolvente real, contadores frente a las cotas.
  8. Predicados y robustez (resumen; detalle en F3.5).

**Aceptación.** Toda fórmula renderiza con KaTeX en ambos temas; toda afirmación tiene clave de cita; mini-visualizaciones operables con teclado y con alternativa textual; un solo `Canvas` activo; tests de `Math`, `ConceptSection` y del widget de cotas (aserta f ≤ 2n−4 y e ≤ 3n−6 con el algoritmo real).

**Archivos probables.** `src/pages/Foundations.jsx`, `src/features/foundations/components/*`, `src/components/ui/{Math,Figure,Callout,Cite}.jsx`, `src/content/references.js`, `docs/audit/foundations.md`.

**Dependencias.** F1.

**Riesgos.** Contextos WebGL; Euler solo es exacto para el caso simplicial; las definiciones formales de "faceta" del libro (maximal coplanar) vs. caras triangulares de la implementación; tamaño de la fase (L).

**Punto de corte si hace falta dividir.** F2a: infraestructura + auditoría + secciones 1–4. F2b: secciones 5–8.

**Fuentes.** de Berg 11.1 y 11.2, cap. 1 (definición de envolvente), Sacks (Teorema 11.1, 2D incremental).

**Inspección mínima.**
```
cat src/pages/Foundations.jsx src/features/foundations/components/ConceptSection.jsx
sed -n '1,60p' src/algorithms/geometry/orientation.js
grep -n "export" src/algorithms/geometry/*.js src/algorithms/convex-hull/model.js
```

---

### F2.5 — Localización de componentes compartidos (M) *(solo si Q1 = español)*

**Objetivo.** Que los componentes que se reutilizarán en Foundations/Algorithm/Analysis y el Laboratorio hablen el mismo idioma que el resto.

**Entregables.** Módulos `strings` por componente; traducción de `StepInspector`, `PlaybackControls`, `ConflictGraphViewer`, `PointCloudControls` y `Laboratory.jsx`; actualización de tests para importar las cadenas del módulo en lugar de literales.

**Aceptación.** Los 369 tests existentes (o sus equivalentes actualizados) pasan; no quedan cadenas de UI en inglés salvo términos técnicos acordados; ningún cambio de lógica.

**Archivos probables.** `src/components/visualization/*.jsx` y `*.test.jsx`, `src/pages/Laboratory.jsx`, `src/hooks/useHullPlayback.js` (solo si emite textos).

**Riesgos.** `StepInspector.test.jsx` (823 líneas) depende de literales: avisar de cada selector que cambie; riesgo de regresión silenciosa si se cambian roles/aria.

**Inspección mínima.**
```
grep -c "getByText\|getByRole\|getByLabelText\|findBy\|queryBy" src/components/visualization/*.test.jsx src/hooks/*.test.jsx
grep -rn "aria-label" src/components/visualization/*.jsx | head -40
```

---

### F3 — Algorithm (L)

**Objetivo.** Que el usuario pase de la explicación a la ejecución real sin salir de la página, con el pseudocódigo del libro resaltado en sincronía.

**Entregables.**
- `docs/audit/algorithm.md` (texto y pseudocódigo vs. de Berg 11.2 y Sacks).
- Texto reescrito alrededor de la variante canónica, con recuadro "Variante usada y diferencias con otras fuentes" (inicialización: de Berg fija 4 puntos no coplanares y permuta el resto; Sacks permuta todos).
- `ExecutionPlayer` embebible (reutiliza `useHullPlayback`, `HullViewer`, `ConflictGraphViewer`, `StepInspector`, `PlaybackControls`).
- `PseudocodeBlock` con las líneas 1–21 del libro y `pseudocodeMap.js` (fase → líneas), puro y testeado.
- Explicación por fase (qué / por qué / propiedad), según `css.md` §6.2.
- Widget del grafo de conflictos: elegir una arista del horizonte y ver P(e) = P(f₁) ∪ P(f₂) → lista de la cara nueva.
- Lista de invariantes enunciados (se demuestran en F4).
- Enlace "Abrir en el laboratorio" con la misma semilla.
- Opcional: "predice antes de ver" (el usuario marca las caras que cree visibles).

**Aceptación.** El pseudocódigo coincide línea a línea con el libro (diferencias anotadas); cada fase emitida por el reproductor mapea a ≥1 línea (test); resaltado no solo por color (marcador + `aria-current`); la página no se rompe sin WebGL (mensaje alternativo); un solo `Canvas`.

**Archivos probables.** `src/pages/Algorithm.jsx`, `src/features/algorithm/components/*`, `src/algorithms/convex-hull/pseudocodeMap.js` (+ test).

**Dependencias.** F2.5 (o F2 si el idioma sigue en inglés).

**Riesgos.** Acoplamiento de los componentes del laboratorio a su página; granularidad de fases vs. líneas del libro; peso en móvil.

**Punto de corte.** F3a: auditoría + texto + `PseudocodeBlock`. F3b: `ExecutionPlayer` + widgets.

**Fuentes.** de Berg 11.2 (pseudocódigo CONVEXHULL, líneas 1–21), Sacks (Incremental 3D, Conflict Graph Update).

**Inspección mínima.**
```
cat src/pages/Algorithm.jsx src/pages/Laboratory.jsx
grep -n "export\|phase" src/hooks/useHullPlayback.js src/components/visualization/hullPhaseSnapshot.js | head -60
sed -n '1,80p' src/algorithms/convex-hull/snapshot.js
```

---

### F3.5 — Robustez numérica y degeneraciones (M)

**Objetivo.** Alinear código, documentación y tests con una única variante y con hipótesis de generalidad explícitas (exigido por `prompt.md` §6).

**Entregables.**
- Informe del predicado de orientación (¿exacto, con épsilon, adaptativo?) y de qué variante implementa el código (selección del tetraedro, tratamiento de puntos coplanares con una cara, fusión de caras).
- `docs/ROBUSTNESS.md`: hipótesis H1…Hk, comportamiento ante duplicados, todos coplanares (→ caso 2D), colineales, cuatro iniciales coplanares, punto coplanar con una cara, punto sobre la frontera.
- Comportamiento definido y testeado para cada clase degenerada (detección con mensaje claro, no resultado silenciosamente erróneo).
- `validateHull` (convexidad, Euler, consistencia half-edge, consistencia del grafo de conflictos) usado en tests aleatorios con semillas fijas.
- Presets de "casos especiales" para la UI.

**Aceptación.** 369 tests previos en verde + tests nuevos; cada clase degenerada tiene comportamiento documentado y probado; ninguna ruta devuelve una envolvente inválida sin error.

**Archivos probables.** `src/algorithms/geometry/orientation.js`, `src/algorithms/convex-hull/{tetrahedron,insertion,algorithm}.js`, nuevos tests, `docs/ROBUSTNESS.md`.

**Dependencias.** F3; Q4.

**Riesgos.** Tocar el núcleo ya validado: cambios mínimos; implementar fusión de caras coplanares (variante del libro) queda **fuera** salvo decisión explícita.

**Fuentes.** de Berg 11.2 (búsqueda del tetraedro, caras coplanares, líneas 12–13), Sacks (Degenerate Cases), CGAL Convex_hull_3; fuente externa sobre predicados robustos (candidata, sin verificar: Shewchuk 1997, *Discrete & Computational Geometry*; se verificará con búsqueda).

**Inspección mínima.**
```
cat src/algorithms/geometry/orientation.js
sed -n '1,100p' src/algorithms/convex-hull/tetrahedron.js
grep -rn -i -E "epsilon|EPS|coplanar|degenerate|duplicate|general position" src/algorithms --include=*.js | grep -v "\.test\." | head -40
```

---

### F4 — Analysis (L)

**Objetivo.** Corrección y complejidad con rigor: cada resultado con enunciado, hipótesis, demostración, fuente y estatus.

**Entregables.**
- Componentes `Theorem`, `Lemma`, `Proof` (plegable), insignias de estatus.
- Secciones:
  - N.0 Mapa de resultados (tabla resultado / estatus / fuente).
  - N.1 Invariantes y corrección: C = CH(P_r); el grafo de conflictos es exacto; nuevas caras reconstruyen la frontera; convexidad; resultado final. *Interactivo:* "verificar invariantes" sobre una ejecución real (usa `validateHull`).
  - N.2 Coste por operación y peor caso O(n³) (Ejercicio 11.2 del libro: se demuestra aquí, incluida la construcción de la entrada mala).
  - N.3 Cambio estructural esperado: análisis hacia atrás, 6n−20 caras (`E[deg] ≤ (6r−12−12)/(r−4) = 6`, con los cuatro primeros fijos). *Interactivo:* muestreo de eliminación aleatoria de vértices y histograma de grados.
  - N.4 Coste de mantener conflictos: Σ_e |P(e)| ≤ 96 n ln n (de Berg Lema 11.6, vía configuration spaces, Teorema 9.15). *Interactivo:* medida real vs. curva de la cota.
  - N.5 Ensamblado: O(n log n) esperado; espacio O(n log n) esperado (el original de Clarkson–Shor lo reduce a lineal, según de Berg 11.6).
  - N.6 Cota inferior Ω(n log n) y optimalidad: modelo (árboles de decisión algebraicos), reducción, condiciones; matiz: no es sensible a la salida (n log h).
  - N.7 Teoría vs. experimento (enlace a Experiments).

**Aceptación.** Ninguna afirmación sin fuente o demostración; E[·] vs. peor caso siempre explícito; coherencia con la variante fijada en F3.5; revisión con lista de verificación (hipótesis usadas, casos degenerados, constantes).

**Archivos probables.** `src/pages/Analysis.jsx`, `src/features/analysis/components/*`, `src/content/references.js`, `docs/{CORRECTNESS,COMPLEXITY}.md`.

**Dependencias.** F3.5; Q3.

**Riesgos.** El Teorema 9.15 (cap. 9) **no está** en las fuentes adjuntas; el libro deja el peor caso y la equivalencia de definiciones como ejercicios; la aplicabilidad de la cota inferior a algoritmos aleatorizados en esperanza debe verificarse en una fuente; el análisis del libro usa "flaps" para manejar degeneraciones, mientras la implementación puede asumir posición general.

**Fuentes.** de Berg 11.3 (Lemas 11.3–11.6, Teorema 11.7); Sacks (Lema 11.3); de Berg cap. 9 (pendiente de obtener); apuntes de Mulzer `ric3d.pdf` (pendiente de leer); cota inferior: **buscar y citar** (candidatas sin verificar: Yao 1981, Ben-Or 1983, Preparata–Shamos 1985); Clarkson–Shor 1989 y Mulmuley 1994 (citados por de Berg como [133] y [290]).

**Punto de corte.** F4a: N.0–N.3. F4b: N.4–N.7.

---

### F5 — Experiments (revisión) (M)

**Objetivo.** Que la experimentación conecte con la teoría sin confundir evidencia con demostración.

**Entregables.**
- Validación de métricas frente a definiciones (caras creadas incluyendo las 4 iniciales; Σ|P(e)|; conflictos).
- Referencias teóricas superpuestas y etiquetadas como tales: 6n−20, n ln n (escalada), 96 n ln n.
- Media ± desviación sobre varias semillas; mediana para tiempos (JIT, GC).
- Distribuciones comparables (esfera, bola, cubo, etc.) y su efecto en h; relación con el Ejercicio 11.4.
- Panel "cómo leer estos resultados"; estados de carga, error y vacío; evitar bloquear la UI (valorar Web Worker).
- `Experiments.jsx` (374 líneas) dividido en componentes.

**Aceptación.** Para semillas fijas, el promedio de caras creadas respeta 6n−20 (test determinista con margen); el análisis de escalado se explica y no afirma más de lo medido; export CSV reproducible (semillas incluidas).

**Riesgos.** Tests de tiempo inestables (no testear tiempos absolutos); lotes grandes bloquean el hilo principal.

**Fuentes.** de Berg 11.3 y Ejercicio 11.4; Sacks (O(n+s)).

**Inspección mínima.**
```
sed -n '1,120p' src/pages/Experiments.jsx
cat src/algorithms/experiments/operationStats.js | head -80
grep -n "export" src/algorithms/experiments/*.js src/algorithms/geometry/pointCloud.js
```

---

### F6 — Bibliography, README y documentación (M)

**Objetivo.** Bibliografía verificable, README formal y documentación coherente con la app.

**Entregables.**
- Página Bibliography alimentada por `references.js`: agrupada (primarias, apuntes, documentación técnica), con "qué aporta" y "usado en" (enlaces a secciones) y BibTeX copiable.
- README formal (objetivos, fundamentos, ejecución, tests, despliegue, estructura, limitaciones).
- `docs/`: `ARCHITECTURE`, `ALGORITHM`, `CORRECTNESS`, `COMPLEXITY`, `ROBUSTNESS`, `DESIGN_DECISIONS`, `TESTING`, `DEPLOYMENT`.
- Decisión sobre **fuente única** del texto formal (ver riesgo).

**Aceptación.** Toda clave citada en la app existe en `references.js` (test); enlaces comprobados; el README funciona desde un clon limpio (`npm ci && npm run build`).

**Riesgos.** Deriva entre `docs/*.md` y las páginas (mitigación: IDs de teorema compartidos y revisión cruzada en F8); confirmar la edición exacta del libro (el archivo se llama `…2e…`).

**Fuentes.** Las citadas en todas las fases + los 4 materiales de `prompt.md` §5.

---

### F7 — Laboratory (huecos imprescindibles) (M)

**Objetivo.** Cubrir solo lo imprescindible de `prompt.md` §3.C (alcance según Q2).

**Entregables (a confirmar con Q2).** Edición de coordenadas con tabla, añadir/eliminar puntos, importar/exportar JSON/CSV, selección de orden de inserción (semilla, presets, manual), verificación de retroceso de pasos, reinicio con semillas.

**Aceptación.** Toda edición dispara reejecución consistente y pasa `validateHull`; entradas degeneradas muestran el aviso de F3.5; tests nuevos sin romper los existentes.

**Riesgos.** Invalidación de snapshots en `useHullPlayback`; arrastre 3D (si se pide) es costoso; `laboratory.css` (1279 líneas).

**Inspección mínima.**
```
cat src/pages/Laboratory.jsx
sed -n '1,80p' src/hooks/useHullPlayback.js
grep -n "export\|props" src/components/visualization/PointCloudControls.jsx | head -30
```

---

### F8 — Pulido final (M)

**Entregables.** Auditoría de accesibilidad (contraste sobre caras 3D, foco, alternativas no cromáticas); responsive en los tres tamaños; rendimiento (tamaño de bundle, WebGL en móvil); huecos de tests de páginas; fijar Node (`.nvmrc`/`engines`); verificación del despliegue en vivo (rutas, recarga, assets bajo `/ch3d/`, tema persistente, consola limpia); revisión cruzada docs ↔ código ↔ páginas.

**Aceptación.** Lista de verificación de despliegue completada sobre https://john31415.github.io/ch3d/; sin errores de consola; DoD común cumplido.

**Inspección mínima.**
```
cat .github/workflows/deploy.yml
npm run build 2>&1 | tail -30
```

## 4. Decisiones abiertas

| ID | Pregunta | Recomendación | Afecta a |
|---|---|---|---|
| Q1 | Idioma de la interfaz | Español; términos en inglés entre paréntesis en su primera aparición | F1, F2.5 |
| Q2 | Alcance de edición de puntos | Tabla de coordenadas + añadir/eliminar + importar/exportar + orden de inserción; arrastre 3D solo si sobra tiempo | F7 |
| Q3 | Profundidad de la demostración de Σ\|P(e)\| | Probar todo lo demás y citar el Teorema 9.15 con enunciado exacto; reproducirlo solo si se aportan el cap. 9 o los apuntes de Mulzer | F4 |
| Q4 | Variante ante degeneraciones | Documentar y detectar la hipótesis de posición general en lugar de implementar la fusión de caras coplanares | F3.5 |
| Q5 | Repo público y PDFs en el historial | Dejar de versionar ya; purgar historial si el repo es público | F1 |

## 5. Ajustes respecto a la propuesta inicial

1. **PDFs y CI a F1 (antes F8):** son baratos y el riesgo existe desde hoy (un push roto se despliega; el libro está en un repo posiblemente público).
2. **Infraestructura KaTeX, `Cite` y `references.js` en F2:** evita citar "de memoria" hasta F6; F6 solo completa y presenta.
3. **F2.5 nueva (condicional):** los componentes del laboratorio se reutilizan en F3; traducirlos después duplicaría el trabajo y mezclaría idiomas en una misma página.
4. **F3.5 nueva:** `prompt.md` §6 exige hipótesis de generalidad y robustez explícitas, y F4 no puede fijar enunciados sin saber qué variante implementa el código.
5. **Tests de páginas:** cada fase añade los suyos; F8 solo cubre huecos.
6. **Utilidad de enlaces a sección con HashRouter en F1:** F2–F5 la necesitan para índices y notas.

## 6. Cobertura de `prompt.md` → fases

| Requisito | Fase |
|---|---|
| Intuición geométrica, 2D → 3D, aplicaciones | F1, F2 |
| Fundamentos matemáticos, visibilidad, horizonte, representación | F2 |
| Funcionamiento, pseudocódigo, estructuras, invariantes | F3 |
| Hipótesis de generalidad, robustez, degeneraciones | F3.5 |
| Corrección | F4 |
| Complejidad (esperada, peor caso, cota inferior) | F4 |
| Experimentación y reproducibilidad | F5 |
| Bibliografía, repositorio, README, documentación | F6 |
| Participación activa (editar puntos, órdenes, retroceder) | F7 |
| Accesibilidad, responsive, despliegue | F8 |


## Decisiones resueltas (2026-12-06, tras la Fase 0) — prevalecen sobre el resto del documento
- Q1: la interfaz web va en INGLÉS. Se cancela F2.5. F3 depende de F2. docs/ del repo y el chat siguen en español.
- Q2: sin edición de puntos en el Laboratory. F7 eliminada; solo queda en F8 verificar el retroceso de pasos y el reinicio con semilla. Documentar el hueco frente a prompt.md §3.C en el README.
- Q3: la demostración de Σ|P(e)| irá en un componente Proof plegable en Analysis. Se necesitan las páginas del cap. 9 de de Berg (configuration spaces, Teorema 9.15) y/o ric3d.pdf de Mulzer; el usuario las subirá al Project antes de F4.
- Q4: se describen las degeneraciones pero se evitan: hipótesis de posición general documentada, detección con mensaje claro, sin fusión de caras coplanares.
- Q5: repo público. Quitar todos los PDFs del índice, añadirlos a .gitignore y purgar el historial (git filter-repo + force push, con copia de seguridad previa).


F1 → Hecha
F2 hecha (F2a + F2b)
F3 hecha (F3a + F3b)

F3.5 hecha (2026-12-15). Q4 revisada: se aceptan y documentan las degeneraciones exactas; ver docs/ROBUSTNESS.md.