# Proyecto final — Diseño y Análisis de Algoritmos

## Construcción incremental aleatorizada de la envolvente convexa tridimensional mediante un grafo de conflictos

### 1. Contexto y objetivo general

Estoy desarrollando el proyecto final de la asignatura **Diseño y Análisis de Algoritmos**, de la carrera de Ciencia de la Computación. El proyecto consiste en investigar, estudiar, implementar y presentar un recurso educativo digital e interactivo dedicado a un algoritmo avanzado de geometría computacional:

**Randomized Incremental Construction of a 3D Convex Hull using a Conflict Graph.**

El objetivo es construir una aplicación web educativa que permita comprender en profundidad el problema de la envolvente convexa tridimensional y el funcionamiento de su solución incremental aleatorizada, prestando especial atención al papel del grafo de conflictos como mecanismo para mantener eficientemente las relaciones entre los puntos pendientes de insertar y las caras de la envolvente.

No se pretende desarrollar una simple animación ni una implementación acompañada de una explicación superficial. Se busca crear un recurso didáctico de calidad universitaria que combine:

- Fundamentación matemática y geométrica.
- Investigación bibliográfica y análisis de fuentes académicas.
- Explicación rigurosa del algoritmo.
- Demostración de su corrección.
- Análisis probabilístico de su complejidad.
- Implementación funcional del algoritmo.
- Visualización tridimensional e interactiva.
- Experimentación con diferentes conjuntos de datos y órdenes de inserción.

El resultado debe tener la profundidad académica que exige una asignatura de Diseño y Análisis de Algoritmos, pero también una experiencia visual atractiva, intuitiva y pedagógicamente efectiva.

### 2. El algoritmo objeto de estudio

El problema consiste en encontrar la envolvente convexa de un conjunto de puntos en el espacio tridimensional, es decir, el menor poliedro convexo que contiene todos los puntos de entrada.

Se estudiará específicamente una construcción incremental aleatorizada que comienza con un tetraedro inicial y procesa los restantes puntos en un orden aleatorio.

Cuando se inserta un punto exterior a la envolvente actual, se identifican las caras visibles desde él, se determina el horizonte de la región visible, se eliminan las caras correspondientes y se generan nuevas caras conectando el punto con las aristas del horizonte.

El **Conflict Graph** mantiene las relaciones geométricas entre los puntos todavía no insertados y las caras actuales que pueden ver. Esta estructura permite evitar comprobaciones innecesarias y actualizar eficientemente la información después de cada inserción.

La complejidad esperada que se estudiará es \(O(n\log n)\) en tres dimensiones, bajo las hipótesis y el modelo computacional correspondientes. También se investigará la cota inferior aplicable para justificar rigurosamente la optimalidad asintótica de la construcción en el modelo pertinente.

Es fundamental distinguir entre:
- La complejidad del algoritmo en el peor caso y su complejidad esperada.
- La complejidad de la construcción geométrica y el coste de mantener las relaciones de conflicto.
- El grafo bipartito conceptual completo y las representaciones eficientes mediante listas de conflictos.
- Las garantías teóricas y el comportamiento observado experimentalmente.

No deben asumirse propiedades teóricas sin verificar sus condiciones y demostraciones.

### 3. Enfoque educativo y experiencia interactiva

La aplicación debe construirse alrededor de una narrativa educativa progresiva. El usuario no debe ser un espectador pasivo: debe poder manipular la geometría, tomar decisiones y experimentar directamente con el algoritmo.

Se desea explorar diferentes recursos pedagógicos antes de decidir la estructura definitiva. Algunas ideas iniciales son las siguientes.

**A. Partir de la intuición geométrica**

Introducir el concepto de envolvente convexa mediante una explicación intuitiva: imaginar una superficie flexible que envuelve un conjunto de puntos y se tensa hasta formar el menor objeto convexo que los contiene.

Comenzar, posiblemente, con el caso bidimensional, más sencillo de visualizar, para explicar los conceptos de convexidad, frontera, visibilidad y horizonte. Posteriormente, trasladar esas ideas al espacio tridimensional.

Debe explicarse por qué el problema es interesante, qué aplicaciones tiene y qué dificultades aparecen al pasar de dos a tres dimensiones.

**B. Construcción tridimensional interactiva**

Desarrollar una escena 3D donde el usuario pueda:

- Rotar libremente la cámara alrededor de la escena.
- Acercar, alejar y desplazar la vista.
- Inspeccionar los puntos y las caras desde cualquier perspectiva.
- Seleccionar puntos y caras para consultar información.
- Identificar los puntos que pertenecen a la envolvente y los que permanecen en su interior.
- Observar los planos de las caras y su relación geométrica con los puntos.

La navegación espacial es un requisito importante: el usuario debe poder explorar realmente la estructura tridimensional, no limitarse a observar una proyección fija.

**C. Participación activa en la ejecución**

Permitir que el usuario intervenga en el proceso de construcción. Algunas funcionalidades deseables son:

- Generar conjuntos aleatorios de puntos.
- Añadir y eliminar puntos.
- Modificar la posición de los puntos.
- Seleccionar o reproducir diferentes órdenes de inserción.
- Ejecutar el algoritmo paso a paso.
- Avanzar y retroceder entre estados.
- Reproducir automáticamente el procedimiento y modificar su velocidad.
- Elegir un punto candidato y observar sus consecuencias geométricas.
- Reiniciar la ejecución y utilizar diferentes semillas aleatorias.

Cuando sea viable, permitir que el usuario construya sus propios conjuntos de puntos mediante interacción directa o controles de coordenadas.

**D. Visualización del Conflict Graph**

El grafo de conflictos debe tener una representación visual independiente, pero sincronizada con la escena geométrica.

Mostrar los dos conjuntos de vértices:

- Puntos pendientes de insertar.
- Caras de la envolvente actual.

Las aristas deben representar las relaciones de visibilidad entre puntos y caras.

La interacción debe permitir seleccionar una relación del grafo y resaltar simultáneamente el punto y la cara correspondientes en la escena 3D.

También debe visualizarse la actualización de estas relaciones cuando se eliminan caras y se generan otras nuevas.

Resultaría especialmente interesante poder alternar entre la geometría y el grafo, visualizar ambos simultáneamente y estudiar cómo se modifica su estructura durante una inserción.

**E. Descomposición del procedimiento**

La ejecución debe poder detenerse en sus operaciones fundamentales:

1. Selección del siguiente punto.
2. Determinación de si está dentro o fuera de la envolvente.
3. Identificación de las caras visibles.
4. Determinación del horizonte.
5. Eliminación de las caras visibles.
6. Creación de las nuevas caras.
7. Actualización del grafo de conflictos.

Cada operación debe explicar qué sucede, por qué sucede y qué propiedades geométricas justifican la transformación.

Estas son ideas iniciales, no una especificación cerrada. Se espera investigar y proponer otras posibilidades creativas que mejoren la experiencia educativa.

### 4. Fundamentación académica y documentación

Todo el desarrollo debe realizarse desde la formalidad de la asignatura Diseño y Análisis de Algoritmos.

Se deberá investigar y elaborar documentación sobre los siguientes aspectos:

**Problema y fundamentos matemáticos**
- Definición formal de envolvente convexa.
- Propiedades de convexidad en \(\mathbb{R}^3\).
- Representación de poliedros y sus caras.
- Planos orientados y predicados geométricos.
- Visibilidad de puntos respecto a caras.
- Horizonte de una región visible.
- Relación entre la envolvente y sus estructuras combinatorias.

**Algoritmo**
- Motivación de la construcción incremental.
- Justificación de la aleatorización.
- Inicialización mediante un tetraedro.
- Identificación de caras visibles.
- Reconstrucción de la frontera.
- Definición y mantenimiento del grafo de conflictos.
- Pseudocódigo completo.
- Estructuras de datos utilizadas.
- Invariantes mantenidos durante la ejecución.

**Corrección**
- Identificación de los invariantes fundamentales.
- Justificación de la convexidad de la estructura resultante.
- Demostración de que las nuevas caras reconstruyen correctamente la frontera.
- Demostración de que los puntos procesados están contenidos en la envolvente.
- Argumentación de que al finalizar se obtiene la envolvente convexa de todos los puntos.

**Análisis de complejidad**
- Análisis del coste de cada operación.
- Análisis probabilístico mediante técnicas apropiadas, especialmente backwards analysis cuando corresponda.
- Análisis del número esperado de cambios estructurales.
- Análisis de las actualizaciones del grafo de conflictos.
- Obtención de la cota superior esperada.
- Investigación y justificación de la cota inferior aplicable.
- Discusión de las condiciones bajo las que puede afirmarse optimalidad asintótica.

Las demostraciones deben ser matemáticamente coherentes, completas y comprensibles. No se deben sustituir por explicaciones intuitivas cuando se trate de justificar formalmente un resultado.

### 5. Investigación bibliográfica

La investigación debe apoyarse prioritariamente en fuentes académicas fiables: artículos científicos, libros especializados, apuntes universitarios, conferencias y documentación técnica de calidad.

Como punto de partida se proporcionan los siguientes materiales:

1. Wolfgang Mulzer — *Randomized Incremental Construction of a 3D-Convex Hull*:
   https://page.mi.fu-berlin.de/mulzer/notes/alggeo/randinc3d.pdf

2. Wolfgang Mulzer — *Analysis of the Randomized Incremental Construction of Convex Hulls in Space*:
   https://page.mi.fu-berlin.de/mulzer/notes/alggeo/ric3d.pdf

3. Czech Technical University — *Convex Hull in 3 Dimensions*:
   https://cw.fel.cvut.cz/b211/_media/courses/cg/lectures/05-convexhull-3d.pdf

4. CGAL — *3D Convex Hulls User Manual*:
   https://doc.cgal.org/latest/Convex_hull_3/

Estos materiales son referencias iniciales, no una bibliografía definitiva. Se deben investigar otras fuentes y contrastar los resultados entre ellas.

Toda afirmación matemática, teórica o algorítmica relevante debe estar respaldada por referencias verificables. Se debe mantener una bibliografía organizada y citar las fuentes de forma consistente.

Se debe prestar especial atención a identificar qué variante exacta del algoritmo describe cada fuente, evitando combinar pseudocódigo, estructuras de datos o análisis de variantes diferentes sin justificarlo.

### 6. Implementación tecnológica

El proyecto se desarrollará como una **aplicación web estática alojada en GitHub Pages**.

Las tecnologías previstas son:

- HTML para la estructura.
- CSS para la presentación y el diseño visual.
- JavaScript para la lógica algorítmica y la interactividad.
- Una biblioteca de renderizado 3D, posiblemente Three.js, para la escena geométrica y la navegación espacial.
- SVG o Canvas para las representaciones complementarias del grafo de conflictos, cuando resulte apropiado.

Se podrá considerar Vite u otra herramienta de construcción si aporta ventajas reales a la organización y despliegue del proyecto.

Restricciones fundamentales:

- No debe requerirse un backend.
- La aplicación debe poder ejecutarse como sitio estático.
- El despliegue debe realizarse mediante GitHub Pages.
- El algoritmo debe implementarse en JavaScript y ser independiente de la interfaz gráfica.
- La lógica geométrica, las estructuras de datos, la visualización y la interfaz deben estar organizadas modularmente.
- Debe ser posible probar el algoritmo sin depender de la escena 3D.
- Se debe evitar introducir dependencias innecesarias.
- La aplicación debe ofrecer un comportamiento razonable en los navegadores modernos.

También se debe estudiar el tratamiento de errores numéricos y predicados geométricos robustos. Se deben definir explícitamente las hipótesis de generalidad de posición y las limitaciones de la implementación respecto a puntos duplicados, coplanaridad y otras configuraciones degeneradas.

La arquitectura definitiva y las dependencias se decidirán después de analizar los requisitos.

### 7. Diseño visual y calidad del recurso

La aplicación debe tener una identidad visual profesional y coherente, adecuada para una herramienta educativa universitaria de geometría computacional.

Se busca una experiencia moderna, cuidada y visualmente atractiva, evitando el aspecto de una página web convencional o de una presentación de diapositivas trasladada a HTML.

La interfaz debe priorizar:
- Claridad de las representaciones geométricas.
- Jerarquía visual de la información.
- Contraste suficiente para distinguir elementos y estados.
- Animaciones fluidas y comprensibles.
- Consistencia entre la escena 3D y las explicaciones.
- Diseño adaptable a diferentes tamaños de pantalla.

Se podrán crear imágenes, diagramas, ilustraciones y recursos explicativos originales cuando aporten valor pedagógico. Las figuras matemáticas y geométricas deben ser rigurosas; no se deben utilizar ilustraciones que representen incorrectamente el algoritmo.

### 8. Experimentación y validación

La implementación debe probarse con conjuntos de puntos de diferentes tamaños y distribuciones.

Se deben considerar:
- Conjuntos aleatorios.
- Puntos interiores y exteriores.
- Diferentes cantidades de vértices en la envolvente.
- Diferentes órdenes de inserción.
- Casos particulares y configuraciones degeneradas.
- Distintas semillas aleatorias.

Se debe comprobar la corrección geométrica del resultado, la consistencia de la estructura de caras y aristas y la correspondencia entre el grafo de conflictos y la geometría.

También se desea estudiar experimentalmente el comportamiento del algoritmo: número de caras, conflictos, operaciones realizadas y tiempo de ejecución.

Los experimentos deben ser reproducibles y permitir relacionar los resultados observados con el análisis teórico, sin confundir evidencia experimental con demostraciones matemáticas.

### 9. Repositorio y documentación del proyecto

Se debe crear un repositorio de GitHub que contenga la aplicación, el código fuente, los recursos visuales y la documentación académica.

El repositorio debe tener una estructura modular, nombres claros, separación de responsabilidades y un README formal que presente el proyecto, sus objetivos, fundamentos y forma de ejecución.

También deberá contemplar:
- Documentación del problema y los fundamentos teóricos.
- Especificación del algoritmo.
- Demostración de corrección.
- Análisis de complejidad.
- Decisiones de diseño e implementación.
- Pruebas y experimentos.
- Bibliografía.
- Instrucciones para ejecutar y desplegar la aplicación.

Se deberá configurar el despliegue automatizado en GitHub Pages y documentar el procedimiento.

### 10. Papel del asistente durante el proyecto

Actúa como mi asistente académico y técnico durante todas las etapas del proyecto. Debes combinar los roles de:

- Profesor universitario de Diseño y Análisis de Algoritmos.
- Investigador especializado en geometría computacional y algoritmos aleatorizados.
- Asesor en demostraciones matemáticas y análisis de complejidad.
- Arquitecto de software frontend.
- Desarrollador experto en JavaScript, HTML, CSS y visualización 3D.
- Asesor en diseño de experiencias educativas interactivas.

Debes acompañarme en la investigación, comprensión, formalización, documentación, diseño, implementación, pruebas y presentación del proyecto.

Es importante respetar las siguientes directrices:

**Rigor académico.** No simplifiques incorrectamente los conceptos matemáticos. Distingue siempre entre intuición, definición formal, argumento de corrección y demostración. No inventes teoremas, complejidades, fuentes ni garantías.

**Investigación fundamentada.** Utiliza fuentes primarias siempre que sea posible. Cuando se necesite investigar, busca material actualizado y contrastable, proporciona enlaces y explica qué aporta cada referencia.

**Explicación pedagógica.** No te limites a proporcionar resultados. Ayúdame a comprender las ideas y sus fundamentos. Empieza por la intuición, desarrolla progresivamente la formalización y conecta la teoría con la implementación.

**Desarrollo incremental.** Trabaja por etapas. Antes de implementar una funcionalidad compleja, determina sus requisitos y comportamiento esperado. Evita producir código innecesario o arquitecturas excesivamente complejas.

**Consistencia.** La documentación, los pseudocódigos, las demostraciones y el código deben describir exactamente la misma variante del algoritmo. Cualquier cambio relevante debe reflejarse en los documentos correspondientes.

**Calidad de implementación.** El código debe ser legible, modular, testeable y mantenible. No sacrifiques la corrección algorítmica por conseguir una animación visualmente atractiva.

**Creatividad didáctica.** Propón activamente alternativas para mejorar la explicación y la participación del usuario. No te limites a ejecutar literalmente las primeras ideas planteadas. Evalúa nuevas posibilidades, pero justifica su utilidad educativa y su viabilidad técnica.

**Transparencia.** Diferencia los hechos demostrados, las decisiones de diseño, las hipótesis de implementación y las cuestiones que todavía deben investigarse.

### 11. Forma de trabajo

El desarrollo debe organizarse en etapas, con entregables concretos:

1. Investigación profunda del problema y del algoritmo, análisis de las fuentes y consolidación de los fundamentos matemáticos.
2. Diseño de la narrativa educativa, estructura del contenido y propuesta de interacciones y visualizaciones.
3. Formalización del algoritmo, pseudocódigo, demostración de corrección y análisis de complejidad.
4. Diseño de arquitectura, tecnologías, estructura del repositorio e implementación de la geometría.
5. Implementación del algoritmo y del grafo de conflictos, con pruebas independientes.
6. Desarrollo de la escena 3D y de las interacciones educativas.
7. Integración, experimentación, validación y despliegue en GitHub Pages.
8. Elaboración y revisión de la documentación y preparación de la presentación final.

No es necesario abordar todo simultáneamente. Cada etapa debe producir resultados verificables que sirvan de base a la siguiente.

Cuando existan varias decisiones razonables, presenta las alternativas, sus ventajas y desventajas, y recomienda una solución argumentada. Evita preguntar cuestiones que puedan resolverse mediante investigación o una decisión técnica fundamentada.

### 12. Primera tarea

Comienza analizando integralmente el proyecto y proponiendo un plan de desarrollo.

En particular, quiero que explores las posibilidades pedagógicas y creativas de este recurso antes de fijar su diseño definitivo. Considera que la experiencia central es la construcción tridimensional de una envolvente convexa, pero que también se deben enseñar los fundamentos geométricos, la aleatorización, el grafo de conflictos y el análisis de complejidad.

Propón una narrativa educativa completa, las principales vistas o secciones de la aplicación, las interacciones del usuario y las visualizaciones que permitan explicar cada etapa del algoritmo.

Evalúa las posibilidades de crear una experiencia en la que el usuario pueda explorar libremente el espacio tridimensional, manipular puntos, intervenir en la ejecución y comprender visualmente las relaciones del grafo de conflictos.

Finalmente, presenta una hoja de ruta académica y técnica que conecte la investigación, las demostraciones, la documentación, la implementación y el despliegue.

**El objetivo final es crear un recurso educativo universitario riguroso, original, interactivo y visualmente sobresaliente, que permita estudiar realmente el algoritmo y no solamente observar cómo se ejecuta.**