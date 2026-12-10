# Auditoría de Foundations (texto previo a F2)

Fecha: 2026-12-08. Fuentes leídas: de Berg et al., 3ª ed. (2008), cap. 11; Sacks, `hull3d.pdf`.
Veredictos: **correcta** · **corregir** · **sin fuente** (no está en las fuentes leídas).

| # | Afirmación (texto actual) | Fuente | Veredicto | Acción |
|---|---|---|---|---|
| 1 | CH(P) es el menor convexo que contiene a P | de Berg cap. 11 (intro) y cap. 1; Sacks | correcta | Mantener con `Tex` |
| 2 | Equivale a la intersección de todos los convexos que contienen a P | de Berg cap. 11 (intro) | correcta | Mantener |
| 3 | Es el conjunto de combinaciones convexas de P | de Berg: "one can show"; Ejercicio 11.1 | correcta, sin demostración en la fuente | Demostrar en 01 `[Ejercicio del libro, demostrado aquí]` |
| 4 | "El hull de un conjunto finito no degenerado es un poliedro convexo" | de Berg 11.1: politopo convexo con vértices en P | **corregir** | "No degenerado" es vago. Decir: politopo convexo cuyos vértices son puntos de P; tiene interior no vacío si y solo si P no es coplanar |
| 5 | Su frontera consta de vértices, aristas y caras | de Berg 11.1 | correcta | Mantener |
| 6 | Producto vectorial y regla de la mano derecha | estándar; no está en las fuentes leídas | sin fuente | Marcar como notación estándar; no etiquetar como citado |
| 7 | Tres puntos no colineales definen un plano; el orden fija la orientación | elemental | correcta | Mantener |
| 8 | Visible = el punto está estrictamente en el lado exterior del plano | de Berg 11.2 (semiespacio abierto) | correcta | Añadir: un punto coplanar NO ve la cara |
| 9 | orient(a,b,c,p) = det(b−a, c−a, p−a) | código: `dot(cross(ab,ac),ap)` | correcta | Añadida la igualdad con el producto mixto |
| 10 | "El signo depende de la convención" | de Berg 11.2 (caras antihorarias vistas desde fuera); Sacks (semiespacio positivo) | **corregir** | Fijar: con caras antihorarias desde fuera, (b−a)×(c−a) apunta hacia fuera y positivo = visible. Verificar con un test del widget |
| 11 | El horizonte son las aristas entre caras visibles y no visibles | de Berg 11.2 | correcta | Mantener |
| 12 | La región visible es conexa y su frontera es una curva cerrada | de Berg 11.2 (afirmado sin demostración) | correcta, no demostrada en la fuente | `[Citado]`, no `[Demostrado aquí]` |
| 13 | "Para cada arista del horizonte se crea una cara triangular" | de Berg 11.2 líneas 11–13; Sacks (degenerados) | **corregir** | Vale en posición general. De Berg fusiona caras coplanares; esta implementación no (Q4). Decirlo |
| 14 | "Se representa con vértices, aristas y caras y adyacencias" | de Berg: DCEL; Sacks: half-edge | **corregir** | Demasiado vago. Describir half-edge con `next`, `twin` y `face` |
| 15 | Definición de conflicto y grafo de conflictos | de Berg 11.2; Sacks | correcta | Se traslada a F3 (Algorithm) |
| 16 | Sacks: «coplanar con f: si f no contiene p, es visible; la nueva faceta no es un triángulo» frente a de Berg: no visible, se fusionan | de Berg 11.2; Sacks (Degenerate Cases) | **ambigua** | Seguimos de Berg (semiespacio abierto). La redacción de Sacks parece contradecirlo; contrastar con Mulzer (`randinc3d.pdf`) en F3.5 |
| 17 | Filas 9 y 10 | código `orient3d`; test de convención sobre hulls reales | resueltas | Signo fijado: positivo = exterior = visible (comprobado por test en F2a) |
| 18 | La región visible es conexa y su frontera un ciclo (sec. 05) | de Berg 11.2 | correcta, no demostrada en la fuente | `[Citado]`; verificación experimental: 792 posiciones de q sobre un hull, un solo ciclo simple (`horizonCycle.test.js`). No es demostración |
| 19 | La cara nueva de a→b es (a,b,q); los triángulos cierran la superficie (sec. 05) | derivación propia | correcta (parte combinatoria) | `[Demostrado aquí]`. La parte geométrica (cada T_i es cara de CH(P_r)) queda para F4 |
| 20 | e.twin.next rota en sentido horario visto desde fuera (sec. 06) | derivación propia; test en los 16 vértices | correcta | `[Demostrado aquí]`; que el ciclo recorre todas las salientes se usa sin demostrar |
| 21 | Estructura half-edge: origin, face, next, prev, twin (sec. 06) | de Berg 11.2 (DCEL); Sacks (boundary representation) | correcta | Módulo `geometry/halfEdge.js`. Quién lo usa (tetraedro, inserción, snapshot) se tomó de un grep, no de leer esos archivos |
| 22 | Teorema 11.1: E ≤ 3h−6, F ≤ 2h−4, exactas si simplicial (sec. 07) | de Berg 11.1; Sacks | correcta | `[Citado]` (Euler no se demuestra). Resto demostrado en la sección |
| 23 | Cotas en n más holgadas que en h; h = 74 y 57 con n = 500 | medición propia, generador del Laboratory | experimental | `[Experimental]`; no se generaliza a otras distribuciones |
| 24 | Degeneraciones locales: duplicado, punto sobre cara/arista, cubo (sec. 08) | medición propia, 300 órdenes por caso | **Q4 incumplida** | Solo se detecta la degeneración global (coplanar/colineal/idéntico). Cubo: 12 triángulos, 8 vértices, estable. Punto sobre cara o arista: salida dependiente del orden (F6 V5 / F4 V4). Sin violaciones según orient3d en coma flotante (coherencia, no exactitud). A F3.5 |
| 25 | Predicado en coma flotante sin tolerancia (sec. 08) | medición propia contra signo exacto en BigInt (comparador validado con 3 casos) | experimental | Puntos exactamente coplanares: signo ≠ 0 en 45,5 % de 100 000 (sin separar + y −). Puntos a 2^-k del plano: 0 fallos hasta k=40; 0,03 % (k=45), 1,2 % (k=50), 4,7 % (k=52), con 12 y 35 de signo opuesto en k=50 y 52. Una semilla, un patrón de perturbación |
| 26 | Ejemplos medidos del predicado y tabla de degeneraciones (sec. 08, Fig. 8.1) | `exactOrient.js` (tests), `degeneracyData.js` (test que repite las 300 ejecuciones) | experimental | Tres caras con desajuste (0 falso, coplanar con signo, signo opuesto) y una de control. Panel B: k=40..52, 2000 caras por k, semilla 1. Explicación de la dependencia del orden (punto dentro o fuera del tetraedro inicial) sin comprobar. Alcance: una familia de entradas |