# Especificación del algoritmo implementado

Variante canónica: de Berg et al., cap. 11.2, algoritmo CONVEXHULL [Citado: deBerg2008]. Las líneas 1–21 del pseudocódigo del libro son la numeración de referencia (la página *Algorithm* muestra una adaptación propia, no el texto literal).

## Entrada y salida

Entrada: n puntos de R³ con coordenadas finitas (H1). Salida: una triangulación de la frontera de CH(P) en half-edge, orientada en sentido antihorario vista desde fuera, más el historial de snapshots de cada paso.

## Resumen

1. Se toman cuatro puntos a, b, c, d no coplanares → tetraedro inicial C.
2. Se ordenan los puntos restantes en permutación aleatoria.
3. Se inicializa el grafo de conflictos: arco (pₜ, f) si pₜ ve la cara f.
4. Para cada pᵣ en orden: si F_conflict(pᵣ) = ∅, no hay cambio (el punto está dentro o sobre la frontera). Si no: se borran las caras visibles, se recorre el horizonte, se crea una cara triangular por arista del horizonte y se calcula su lista de conflictos como subconjunto de P(e) = P_conflict(f₁) ∪ P_conflict(f₂), donde f₁ y f₂ eran las caras incidentes en e.
5. Visible: pᵣ está en el semiespacio abierto positivo del plano orientado de la cara (`orient3d > 0`). Un punto coplanar **no** ve la cara.

## Diferencias con otras fuentes

| Aspecto | de Berg (canónica) | Sacks | Este código |
|---|---|---|---|
| Inicialización | Fija 4 puntos no coplanares y permuta el resto | Permuta todos los puntos | Permuta todos y toma a, b, c, d válidos |
| Degeneraciones | Fusiona caras coplanares (líneas 12–13) | Caras no triangulares | No fusiona; triangula |
| Borrado de pᵣ en el grafo | Al final (línea 20) | Primero | Antes de calcular los conflictos nuevos; pᵣ se descarta de P(e) |

La equivalencia del orden con el de de Berg en posición general y la equivalencia de borrar pᵣ antes o después son razonamiento propio, marcado así en la página [Estatus: razonado, no está en las fuentes].

Otras variantes leídas, no implementadas: Mulzer usa un único puntero de conflicto por punto [Citado: mulzerRandinc3d]; CGAL usa quickhull [Citado: cgalConvexHull3].

## Invariantes (se demuestran en Analysis)

Tras procesar pᵣ: C = CH(Pᵣ); el grafo de conflictos es exacto para los puntos no insertados; las caras nuevas reconstruyen la frontera; C es convexa. Ver `docs/CORRECTNESS.md`.

## Dónde está en el código

`src/algorithms/convex-hull/` (algoritmo, inserción, grafo de conflictos, `validateHull`, `pseudocodeMap`, `horizonConflicts`, `graphForPhase`) y `src/algorithms/geometry/` (predicados, half-edge, nubes de puntos).
