# Corrección: enunciados y estatus

Las demostraciones están en la página *Analysis* (sección `correctness`). Aquí solo enunciados. La fuente de verdad del estatus es `src/features/analysis/resultsMap.js`.

| Id | Resultado | Estatus | Hipótesis |
|---|---|---|---|
| `euler` | Fórmula de Euler | Citado: deBerg2008 §11.1 | grafo plano conexo |
| `thm-11-1` | E ≤ 3n − 6, F ≤ 2n − 4 | Demostrado aquí, a partir de Euler | politopo convexo |
| `visible-region` | Lema A.1: la región visible es un disco acotado por el ciclo del horizonte | Citado, enunciado sin demostración en el libro | pᵣ fuera; visibilidad estricta |
| `wedge` | Lema A.2: lema de la cuña | Demostrado aquí | arista del horizonte; sin posición general |
| `correctness` | Teorema A.3: invariantes y corrección (inducción sobre r) | Demostrado aquí | sin fusión coplanar (H7); embebido tomado de A.1 |

Pendiente (anotado en la página): la embebidez de C_r no se demuestra; A.1 solo se cita.

## Verificación ejecutable

`validateHull` y `validateConflictGraph` usan aritmética exacta como oráculo (convexidad, Euler, consistencia half-edge, grafo de conflictos). Se ejecutan en tests con semillas fijas y en la sección *Correctness* sobre una ejecución real. Es evidencia **experimental**, no demostración.

Convención verificada por test: positivo = exterior = visible.
