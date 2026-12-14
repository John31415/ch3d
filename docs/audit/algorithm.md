# Auditoría de Algorithm (texto previo a F3)

Fecha: 2026-12-14. Fuentes leídas: de Berg et al., 3ª ed. (2008), cap. 11 (11.2, líneas 1-21 del pseudocódigo); Sacks, `hull3d.pdf`; código de `algorithm.js`, `updateConflictGraph.js`, `tetrahedron.js`, `useHullPlayback.js` (fragmentos). No se leyeron `insertion.js`, `horizon.js` ni `conflictGraph.js`.
Veredictos: **correcta** · **corregir** · **ambigua** · **experimental** · **derivación propia**.

| # | Afirmación (texto actual) | Fuente | Veredicto | Acción |
|---|---|---|---|---|
| 1 | "Randomly permute P; the first four points initialize the hull" | de Berg 11.2 (cuatro puntos no coplanares y permutación del resto); Sacks (permuta todo, CH(P4)); código (permuta todo, toma a, b, c, d con tests exactos) | **corregir** | Reescribir sobre de Berg y declarar la variante del código en el recuadro. En posición general los cuatro son los primeros de la permutación y, condicionado a ellos, el resto es uniforme (razonamiento propio; no está en las fuentes). Con degeneraciones no comparado |
| 2 | "Assuming these four points are not coplanar..." | de Berg 11.2; código | correcta | De Berg usa el algoritmo plano si todo es coplanar; el código lanza error (Q4, F3.5) |
| 3 | Visible = pᵣ en el semiespacio positivo | de Berg 11.2 (semiespacio abierto); Foundations filas 8 y 17 | correcta | Remitir a Foundations 04 |
| 4 | "If no facet is visible, the point is inside the hull" | de Berg 11.2: dentro o sobre la frontera | **corregir** | Decir "inside or on the boundary" |
| 5 | Horizonte = ciclo de aristas entre caras visibles y no visibles | de Berg 11.2 | correcta | `[Citado]`; la conexidad no se demuestra en la fuente (Foundations filas 12 y 18) |
| 6 | Horizonte ordenado alrededor de pᵣ | de Berg línea 9; Sacks (antihorario) | correcta | Remitir a Foundations 05 |
| 7 | "Para cada arista del horizonte se crea una cara triangular" | de Berg líneas 12-13 (fusión); Sacks; código | **corregir** | Vale en posición general. El código no fusiona (foundations.md fila 24) |
| 8 | Grafo de conflictos bipartito, arco si el punto ve la cara | de Berg 11.2; Sacks | correcta | Añadir Pconflict y Fconflict con la notación del libro |
| 9 | Inicialmente: 4 caras y p₅..pₙ | de Berg línea 4; código (restantes en el orden de la permutación) | correcta en posición general | Con degeneraciones, los restantes pueden incluir puntos coplanares con a, b, c situados antes de d |
| 10 | Actualización en 5 pasos, quitando pᵣ primero | Sacks (Conflict Graph Update); de Berg líneas 15-20 (borrado al final) | **ambigua** | Explicar que el orden difiere. El código guarda los candidatos de cada arista, borra pᵣ y las caras visibles, y después calcula los conflictos nuevos. Equivalencia: razonamiento propio |
| 11 | "Si un punto ve la cara nueva, ve la arista del horizonte, luego una de las dos caras" | de Berg 11.2; Sacks (demostración de corrección) | correcta | `[Citado]`; demostrar en F4. De Berg usa "flaps" por los casos coplanares |
| 12 | Pseudocódigo de `Algorithm.jsx` | de Berg líneas 1-21 | **corregir** | Omite 1, 3 y 12-13 y borra pᵣ al principio. Sustituir por una adaptación con la numeración del libro, sin copiar el texto literal (Q5) |
| 13 | P(e) = Pconflict(f₁) ∪ Pconflict(f₂) | de Berg línea 17; `updateConflictGraph.js` (`candidates.delete(insertedPoint)`) | diferencia menor | En el libro P(e) contiene a pᵣ (está en la lista de toda cara visible hasta la línea 20); el código lo descarta antes de probar. Anotar en la línea 17 |
| 14 | Nombre RANDOMIZED-3D-CONVEX-HULL | de Berg: CONVEXHULL | **corregir** (menor) | Usar CONVEXHULL(P) y citar |
| 15 | Fases del reproductor frente a líneas del libro | `algorithm.js`, `useHullPlayback.js` | derivación propia | `pseudocodeMap.js` con test sobre ejecuciones reales. No hay fase para la línea 21: se resalta en el último estado. La línea 20 se resalta en `remove-visible-faces` (el grafo de esa fase ya está sin pᵣ ni caras visibles) |
| 16 | Ejecución n=30, semilla 42 | sonda `/tmp/f3probe.mjs` | experimental | 33 snapshots (7 de inicialización y 26 pasos; 19 con `inserted` y 7 sin). Primera inserción exterior: p7, caras visibles f2 y f3, horizonte de 4 aristas, caras nuevas f4-f7 con \|P(f)\| = 6, 8, 8, 10 y \|P(f₁)∪P(f₂)\| = 11, 12, 20, 17 (con pᵣ). Cada arista une una cara visible y una no visible. Una semilla |
