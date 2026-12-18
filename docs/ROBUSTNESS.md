# Robustez numérica y degeneraciones (F3.5)

Estado: F3.5 y revisión de F6. Etiquetas: [Demostrado aquí] · [Citado: clave] · [Experimental] · [Decisión].

## 1. Predicado de orientación

`orient3d(a, b, c, p)` calcula el determinante 3×3 en coma flotante y una "permanente" (suma de valores absolutos de los productos). Si |det| > 2⁻⁴⁹ · permanente, devuelve det. Si no, o si la permanente no es finita o es menor que 2⁻⁹⁰⁰, recalcula el signo con BigInt (`exactOrientSign`) sobre los mismos doubles. Todo double finito es racional diádico, así que el cálculo entero es exacto [Demostrado aquí: cada double es m·2⁻ᵉ].

- Solo se garantiza el **signo**. La magnitud no es el volumen cuando se usa el cálculo exacto.
- Estructura del filtro: la misma que la primera etapa de `orient3d` de Shewchuk (cada entrada es una resta redondeada; tres menores 2×2; suma de tres términos de izquierda a derecha), pero expandida por las componentes de `w` y no por la columna z. La matriz es la transpuesta, lo que no cambia el análisis de errores [razonamiento propio]. Su cota para esa etapa es (7+56ε)ε con ε = 2⁻⁵³, según el código público del autor (`predicates.c`) [Citado: shewchuk1997, solo el código; el artículo no se ha leído]. La constante usada, 2⁻⁴⁹ = 16ε, es mayor, así que es conservadora **si** el razonamiento anterior es correcto. Supone ausencia de desbordamiento inferior, de ahí el umbral 2⁻⁹⁰⁰ [Decisión].
- Evidencia: 10 500 casos a distancia 2⁻ᵏ del plano (k = 30…53) sin ningún desacuerdo con el signo exacto, donde el predicado plano falla [Experimental].
- `orient3dFloat` conserva el determinante plano, solo para medirlo en Foundations 08.

## 2. Hipótesis

- **H1** Coordenadas finitas. Se comprueba y se lanza error si no.
- **H2** Ids únicos. Se comprueba y se lanza error si no. Los duplicados se refieren a coordenadas, no a ids (H6).
- **H3** Los signos del predicado son los verdaderos. Se cumple por construcción si la cota del filtro es válida (§1: razonada a partir del código del autor, no contrastada con el artículo).
- **H4** Al menos cuatro puntos no coplanares. Si todos son idénticos, colineales o coplanares se lanza un error con mensaje (la prueba de colinealidad es exacta). Para el caso coplanar, de Berg indica usar el algoritmo plano; este sitio no lo implementa [Decisión].
- **H5** Posición general **no se exige**. Las degeneraciones locales se aceptan (§3). Esto revisa Q4, que preveía detectarlas.
- **H6** Duplicados por coordenadas: solo una de las copias llega a ser vértice; cuál es, depende de la permutación (razonado: como mucho una copia entra entre los cuatro iniciales; no comprobado).
- **H7** Salida con degeneraciones: una triangulación de la frontera de CH(P), sin fusión de caras coplanares (líneas 12–13 de de Berg sin implementar). Puede tener caras vecinas coplanares y vértices en el interior de una faceta o arista. Como todas las caras son triángulos, F = 2V − 4 y E = 3V − 6 (de 3F = 2E y V − E + F = 2) [Demostrado aquí, a partir de Euler].
- **H8** Los resultados probabilísticos (Lema 11.3, Lema 11.6, Teorema 11.7) suponen posición general (sin cuatro puntos coplanares). Con degeneraciones, el libro usa *flaps* (Lema 11.6); este sitio no analiza esa variante. La cota inferior (Teorema A.6) se demuestra con entradas en posición general.

## 3. Comportamiento por clase (medido con el código actual)

| Clase | Resultado | Evidencia |
|---|---|---|
| Idénticos / colineales / coplanares | Error con mensaje | `degenerate.test.js`, `degeneracyData.test.js` |
| Cubo, cubo + centro | Válida; 12 caras, 8 vértices, 6 pares coplanares | `degenerateClasses.test.js` |
| Duplicado de un vértice | Válida; la copia no es vértice | ídem |
| Coplanar con una cara, fuera de ella | Válida; es un vértice real | ídem |
| Punto sobre cara / arista | Válida; **depende del orden**: vértice ⇔ está entre los cuatro iniciales (300 órdenes, dos casos) | ídem |
| Casi plano (ruido de coma flotante) | Válida con el predicado robusto; antes daba errores o salida inválida | `orientation.robust.test.js` |

"Válida" significa que `validateHull` (aritmética exacta) no encuentra puntos fuera, caras de área cero ni errores de half-edge o de Euler. Es comprobación sobre las entradas probadas, no demostración.

## 4. Límites conocidos

- Cota del filtro: razonada, no contrastada con el artículo (§1).
- Con coordenadas de magnitud extrema, el recurso al BigInt es más lento.
- La explicación de la dependencia del orden se comprobó en dos entradas.
- No hay fusión de caras coplanares: la salida no es la envolvente "facetada" del libro.

## 5. Referencias

- `shewchuk1997`: J. R. Shewchuk, *Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates*, Discrete & Computational Geometry 18(3):305–363, 1997. doi:10.1007/PL00009321 (estado *Listed*).
- de Berg et al., cap. 11, 11.2 (líneas 12–13, búsqueda del tetraedro).
- Sacks, *Degenerate Cases*.
