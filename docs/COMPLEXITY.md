# Complejidad: enunciados y estatus

Demostraciones en la página *Analysis*. Estatus según `src/features/analysis/resultsMap.js`. Cada afirmación distingue **peor caso** de **esperanza sobre la permutación aleatoria**.

| Id | Resultado | Estatus | Hipótesis |
|---|---|---|---|
| `worst-case` | Teorema A.4: peor caso O(n³) | Ejercicio 11.2, demostrado aquí | ninguna |
| `worst-case-lower` | Teorema A.5: peor caso Ω(n³) | Ejercicio 11.2, demostrado aquí | una entrada y un orden; **no** está en posición general |
| `lemma-11-3` | E[caras creadas] ≤ 6n − 20 | Demostrado aquí (análisis hacia atrás) | posición general (H8). Corrige al libro: los cuatro iniciales pueden ser interiores |
| `thm-9-15` | Cota de espacios de configuración | Citado: deBerg2008 §9.5 | permutación uniforme |
| `lemma-11-6` | E[Σ_e \|P(e)\|] ≤ 48 n ln n | Demostrado aquí, desde Thm 9.15 | posición general (H8). El libro da 96 con *flaps* |
| `thm-11-7` | Tiempo esperado O(n log n) | Demostrado aquí | posición general (H8) |
| `lower-bound` | Teorema A.6: Ω(n log n) | Demostrado sobre la cota citada de grigoriev1996 | árboles de decisión algebraicos aleatorizados de grado acotado |

## Matices

- Espacio: O(n log n) esperado con esta presentación; Clarkson–Shor lo reducen a lineal [Citado: deBerg2008 §11.6, que atribuye a clarksonShor1989; esta fuente está *Listed*].
- La cota inferior es sobre el tiempo en el modelo indicado y **no** es sensible a la salida (no cubre n log h).
- Con degeneraciones, el libro usa *flaps*; este sitio no analiza esa variante (H8).

## Métricas experimentales

- Caras creadas totales = 4 + `createdFaces` (convención del Lema 11.3).
- Σ|P(e)| = `conflictChecks` − 4(n − 4) + `createdFaces`, verificado por test contra la definición.
- [Experimental] Σ|P(e)|/(n ln n), 10 semillas, n = 25…400: bola 5,20 → 8,00; esfera 6,38 → 12,89, aún creciendo. Consistente con la cota 48, no la demuestra.
- [Experimental] La implementación es Ω(n²) con todos los puntos extremos (escanea todas las caras, reconecta half-edges y copia estado): el tiempo medido no valida O(n log n) ni el O(n) del Ejercicio 11.4.
