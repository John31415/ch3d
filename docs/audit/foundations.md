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