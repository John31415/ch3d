# Especificación visual, de experiencia de usuario e interacción

## 1. Identidad visual y concepto de diseño

Diseñar una aplicación web educativa, interactiva y tridimensional dedicada a la construcción incremental aleatorizada de la envolvente convexa en tres dimensiones mediante un grafo de conflictos (*Randomized Incremental 3D Convex Hull with Conflict Graph*).

La interfaz debe transmitir precisión geométrica, sofisticación técnica, exploración y descubrimiento. Debe sentirse como una herramienta científica interactiva contemporánea, capaz de presentar conceptos matemáticos complejos mediante experiencias visuales intuitivas.

La identidad visual combinará tres dimensiones:

- **Entorno de exploración:** una representación tridimensional amplia, limpia e inmersiva, en la que el usuario pueda observar y manipular libremente la geometría.
- **Instrumento analítico:** paneles, controles y representaciones auxiliares que permitan examinar el estado interno del algoritmo y comprender sus operaciones.
- **Experiencia educativa:** explicaciones progresivas, anotaciones, demostraciones y recursos visuales que conecten las operaciones geométricas con sus fundamentos matemáticos.

La aplicación no debe parecer una plantilla administrativa, un dashboard empresarial ni una página académica convencional. Tampoco debe adoptar una estética tecnológica futurista basada en neones, fondos negros absolutos o efectos decorativos excesivos.

La sofisticación debe surgir de la composición, la calidad de la representación 3D, la coherencia cromática, la precisión de los controles y la integración de las explicaciones con la visualización.

La experiencia debe tener como protagonista absoluto al espacio tridimensional. Los paneles auxiliares deben complementar la exploración sin competir visualmente con él.

**Principio fundamental:** la interfaz no debe limitarse a mostrar cómo funciona el algoritmo; debe permitir que el usuario experimente su funcionamiento, intervenga en él y comprenda por qué se producen sus transformaciones.

## 2. Paleta cromática

Utilizar una paleta inspirada en los colores de la imagen de referencia, conservando su combinación característica de azul verdoso, carbón, amarillo dorado y ocres.

La paleta debe adaptarse a una herramienta científica moderna, priorizando la legibilidad, la diferenciación de elementos geométricos y la claridad de los estados interactivos.

Se establecerán dos temas visuales alternativos, uno claro y otro oscuro. Ambos compartirán exactamente la misma semántica cromática, cambiando únicamente los valores de las superficies, los textos y los colores necesarios para mantener el contraste.

### 2.1. Colores fundamentales

| Color | HEX | Función |
|---|---|---|
| Carbón verdoso | `#3A3E3D` | Estructura oscura y texto principal |
| Azul petróleo | `#506668` | Superficies profundas y elementos estructurales |
| Teal | `#59807F` | Identidad principal y geometría |
| Gris oliva | `#757660` | Elementos secundarios y anotaciones |
| Mostaza dorado | `#EEB960` | Interacción, selección y énfasis |
| Marrón ocre | `#966D40` | Referencias y elementos auxiliares |
| Arena | `#B3915B` | Detalles y diferenciación secundaria |
| Blanco cálido | `#DEDCCF` | Texto claro y superficies luminosas |

Estos valores constituyen la paleta cromática de referencia. Pueden realizarse pequeños ajustes de luminosidad y saturación en los colores destinados a elementos pequeños, especialmente para garantizar su visibilidad sobre los diferentes fondos.

### 2.2. Tema claro — Mineral

El tema claro debe proporcionar un entorno luminoso, limpio y de baja fatiga visual, especialmente apropiado para leer explicaciones, consultar propiedades matemáticas y examinar datos.

- Fondo principal: `#DEDCCF`.
- Superficie principal: `#F0EFE6`.
- Superficie elevada y tarjetas: `#F7F5EC`.
- Superficie secundaria y controles: `#E5E4D9`.
- Texto principal: `#3A3E3D`.
- Texto secundario: `#506668`.
- Bordes y separadores: `#506668`, con aproximadamente 16 % de opacidad.
- Color de identidad: `#59807F`.
- Acento interactivo: `#966D40` o una variante más luminosa de `#EEB960`.
- Dorado destacado: `#966D40`.
- Azul auxiliar: `#506668`.
- Rojo de alerta: un coral apagado, aproximadamente `#B96650`.

El fondo principal no debe ser blanco puro. El tono cálido de la referencia aporta personalidad y evita que la interfaz adquiera la apariencia de una herramienta genérica.

### 2.3. Tema oscuro — Profundidad

El tema oscuro debe ser especialmente atractivo durante la exploración tridimensional. Debe ofrecer una experiencia visual inmersiva sin utilizar negro absoluto.

- Fondo principal: `#303938`.
- Superficie principal: `#3A3E3D`.
- Superficie elevada: `#465352`.
- Superficie secundaria y controles: `#506668`.
- Texto principal: `#DEDCCF`.
- Texto secundario: `#B6BCB3`.
- Bordes y separadores: `#DEDCCF`, con aproximadamente 14 % de opacidad.
- Color de identidad: `#78A5A0`.
- Acento interactivo: `#EEB960`.
- Dorado destacado: `#B3915B`.
- Azul auxiliar: `#86ACB1`.
- Rojo de alerta: aproximadamente `#D47C66`.

El fondo debe mantener una tonalidad ligeramente verdosa, relacionada con los colores de la imagen original. Las superficies deben diferenciarse mediante variaciones moderadas de luminosidad, sin recurrir a sombras pronunciadas.

### 2.4. Semántica cromática de la visualización 3D

Los colores de la interfaz y los colores utilizados en la representación geométrica deben responder a un sistema semántico coherente.

Se propone la siguiente asignación:

| Elemento geométrico | Color | Significado |
|---|---|---|
| Envolvente convexa establecida | Teal | Estructura geométrica principal |
| Caras visibles desde el nuevo punto | Coral | Región que será eliminada |
| Horizonte | Dorado | Frontera de reconstrucción |
| Punto que se inserta | Mostaza | Elemento activo de la iteración |
| Puntos interiores | Gris oliva | Elementos que no pertenecen a la envolvente |
| Puntos exteriores pendientes | Azul claro | Elementos todavía no procesados |
| Aristas seleccionadas | Dorado | Elemento bajo inspección |
| Elementos inactivos | Gris neutro | Contexto geométrico |

Los colores deben permanecer consistentes durante toda la ejecución. Un elemento no debe cambiar de significado cromático dependiendo de la pantalla o del panel desde el que se observe.

Las caras visibles deben distinguirse mediante rellenos semitransparentes y contornos definidos. El horizonte debe ser especialmente reconocible, sin ocultar la geometría subyacente.

El color no debe ser el único mecanismo de diferenciación. Utilizar también patrones de contorno, transparencia, grosor de aristas y etiquetas cuando sea necesario.

### 2.5. Aplicación y proporciones cromáticas

La paleta debe utilizarse con moderación.

- Los tonos carbón y petróleo constituyen la base estructural.
- El teal identifica la geometría y los elementos fundamentales de la aplicación.
- El dorado se reserva para la interacción, los elementos activos y los momentos importantes del algoritmo.
- Los ocres y tonos arena se utilizan como complementos.
- Los colores coral y azul se reservan para diferenciar estados geométricos concretos.

No utilizar el amarillo como color de fondo dominante ni extender los colores de acento a todos los componentes.

Los colores de la escena 3D deben poder distinguirse de los colores de la interfaz, incluso cuando ambos pertenezcan a la misma familia cromática.

## 3. Tipografía

La tipografía debe equilibrar personalidad, legibilidad y precisión técnica.

Se recomienda utilizar dos familias principales:

- **Inter:** tipografía principal para navegación, explicaciones, controles, descripciones, botones, tablas y contenido general.
- **JetBrains Mono:** tipografía monoespaciada para coordenadas, expresiones matemáticas, valores numéricos técnicos, identificadores de vértices y datos del grafo de conflictos.

Puede utilizarse una serif moderna de forma muy puntual en títulos de secciones educativas, pero no debe constituir la tipografía dominante.

Configuración general:

- Texto base: 15–16 px, peso 400, altura de línea 1.5.
- Títulos principales: 26–32 px, peso 600.
- Encabezados secundarios: 17–20 px, peso 600.
- Títulos de paneles: 14–16 px, peso 600.
- Valores numéricos destacados: 22–30 px, peso 600.
- Etiquetas y metadatos: 11–13 px, peso 500.
- Coordenadas y expresiones: 12–14 px, JetBrains Mono.
- Texto auxiliar: 12–13 px.

Los títulos pueden utilizar un espaciado ligeramente ampliado, pero sin recurrir a una apariencia excesivamente editorial.

Las cifras deben utilizar caracteres tabulares cuando se presenten métricas, coordenadas o valores que cambien durante la ejecución. Esto evita desplazamientos visuales al actualizar los datos.

La jerarquía tipográfica debe facilitar la distinción inmediata entre explicaciones, información contextual, instrucciones y datos técnicos.

## 4. Arquitectura general de la interfaz

La aplicación debe organizarse alrededor de un espacio de trabajo tridimensional central, acompañado de herramientas de control y paneles de análisis.

No se recomienda adoptar una distribución convencional de dashboard con una barra lateral permanente de gran tamaño y una cuadrícula de tarjetas como estructura dominante.

La arquitectura debe favorecer la exploración espacial y permitir que el usuario consulte simultáneamente diferentes representaciones del mismo estado algorítmico.

### 4.1. Estructura principal

La interfaz se organizará en cuatro regiones funcionales:

1. **Barra superior:** identidad de la aplicación, navegación general, selección de tema y acceso a recursos educativos.
2. **Área de visualización:** escena tridimensional principal, con controles de cámara y herramientas de inspección.
3. **Panel de análisis:** información sobre la iteración actual, propiedades geométricas y grafo de conflictos.
4. **Panel inferior de ejecución:** reproducción, navegación entre pasos, control de velocidad y acceso al historial.

La distribución debe ser flexible. El usuario debe poder ampliar el área 3D, contraer paneles y modificar la distribución según la actividad que esté realizando.

### 4.2. Barra superior

Debe ser compacta y funcional.

Incluir:

- Logotipo o identificador de la aplicación.
- Nombre del algoritmo o sección actual.
- Acceso a introducción y fundamentos teóricos.
- Acceso a experimentación.
- Selector de tema claro/oscuro.
- Acceso a ayuda y controles de navegación.

La barra debe tener una altura aproximada de 52–60 px.

Su fondo debe integrarse con la superficie principal, separado mediante un borde fino.

Evitar una navegación excesivamente cargada o múltiples niveles de menús.

### 4.3. Área principal de visualización

Es el componente más importante de toda la aplicación.

Debe ocupar la mayor parte del espacio disponible y permanecer visualmente dominante.

La escena tridimensional debe tener suficiente superficie para observar la envolvente desde diferentes perspectivas y comprender las relaciones espaciales entre puntos, caras y aristas.

La representación debe incluir:

- Nube de puntos tridimensionales.
- Caras triangulares de la envolvente.
- Aristas y vértices.
- Identificación del punto actual.
- Caras visibles desde el punto que se inserta.
- Horizonte de reconstrucción.
- Elementos geométricos seleccionados.
- Indicadores espaciales cuando sean necesarios.

La escena debe utilizar un fondo discreto, preferiblemente una variante del fondo principal del tema, con una iluminación suave que facilite la percepción de profundidad.

Evitar fondos con cuadrículas excesivamente visibles, ejes dominantes o elementos decorativos que dificulten la lectura de la geometría.

### 4.4. Paneles auxiliares

Los paneles deben complementar la escena sin competir con ella.

Se recomienda utilizar paneles laterales flotantes o integrados en los extremos del área de visualización.

Deben poder:

- Expandirse y contraerse.
- Modificar su anchura.
- Ocultarse temporalmente.
- Mostrar información contextual del elemento seleccionado.
- Mantener su contenido sincronizado con la ejecución.

La aplicación debe evitar presentar demasiada información simultáneamente. Los detalles matemáticos y las propiedades avanzadas pueden aparecer bajo demanda.

### 4.5. Panel inferior de ejecución

El control de la ejecución debe estar siempre accesible durante la experimentación.

Debe incluir:

- Ejecutar o reanudar.
- Pausar.
- Avanzar un paso.
- Retroceder un paso.
- Reiniciar.
- Velocidad de ejecución.
- Indicador de iteración actual.
- Progreso global.

Debe distinguirse claramente entre la reproducción automática y la ejecución manual.

El panel debe permitir detener la animación en cualquier estado intermedio y examinarlo con libertad.

## 5. Visualización tridimensional e interacción espacial

La experiencia 3D debe constituir el principal elemento diferenciador del producto.

No debe ser una animación decorativa ni una representación estática del resultado final. Debe ser una herramienta de exploración geométrica en la que cada operación algorítmica pueda observarse y comprenderse.

### 5.1. Navegación por el espacio

Permitir manipular la cámara de forma intuitiva:

- Rotación alrededor de la geometría.
- Zoom mediante rueda o gestos.
- Desplazamiento de la cámara.
- Centrado automático de la escena.
- Restablecimiento de la vista inicial.
- Vistas predefinidas cuando sean útiles.

Los movimientos deben ser fluidos y mantener una respuesta inmediata.

La cámara no debe cambiar de posición inesperadamente durante la ejecución del algoritmo.

### 5.2. Inspección de elementos

Los puntos, vértices, aristas y caras deben ser seleccionables.

Al seleccionar un elemento, mostrar información contextual:

- Identificador.
- Coordenadas.
- Tipo de elemento.
- Relaciones geométricas relevantes.
- Estado dentro del algoritmo.
- Información relacionada con el grafo de conflictos, cuando corresponda.

Los elementos seleccionados deben destacar mediante un cambio de contorno, iluminación o color.

La información debe presentarse en un panel contextual sin ocultar innecesariamente la escena.

### 5.3. Representación de la envolvente

La envolvente convexa debe representarse mediante caras triangulares claramente diferenciables.

Es importante que la representación permita comprender:

- Qué puntos pertenecen a la envolvente.
- Qué puntos permanecen en el interior.
- Qué caras forman la superficie.
- Cómo se conectan los vértices.
- Cómo cambia la estructura después de cada inserción.

Las caras deben tener suficiente transparencia para facilitar la percepción de profundidad, pero no tanta como para dificultar su identificación.

Las aristas deben permanecer visibles incluso cuando existan caras superpuestas desde la perspectiva de la cámara.

### 5.4. Representación de las transformaciones

Durante cada iteración, las operaciones geométricas deben representarse mediante transiciones visuales comprensibles.

La secuencia visual debe permitir identificar:

1. El punto que se va a insertar.
2. Las caras visibles desde dicho punto.
3. La eliminación de las caras correspondientes.
4. La identificación del horizonte.
5. La creación de nuevas caras.
6. La actualización de la envolvente.
7. La actualización del grafo de conflictos.

Las transformaciones deben tener animaciones breves y controladas.

La animación debe servir para explicar la operación, no para dificultar la inspección. El usuario debe poder pausarla y observar cada estado intermedio.

## 6. Panel de ejecución y control algorítmico

El usuario debe poder intervenir directamente en la ejecución del algoritmo.

El sistema debe ofrecer dos modalidades principales:

**Modo paso a paso**

Permite avanzar y retroceder entre las operaciones del algoritmo, observando los cambios producidos en cada estado.

Es la modalidad principal para el aprendizaje.

**Modo automático**

Ejecuta las iteraciones de manera continua, respetando las transiciones visuales y permitiendo modificar la velocidad.

Debe existir la posibilidad de detener la ejecución en cualquier momento.

### 6.1. Información de la iteración

Mostrar información contextual sobre la iteración actual:

- Número de iteración.
- Punto insertado.
- Cantidad de caras actuales.
- Cantidad de caras visibles.
- Número de aristas del horizonte.
- Número de caras creadas.
- Estado de actualización del grafo de conflictos.

Los valores deben actualizarse sincronizadamente con la escena.

No todos los indicadores necesitan mostrarse permanentemente. La información prioritaria debe ser visible y los datos secundarios pueden consultarse en paneles desplegables.

### 6.2. Explicación contextual

Cada operación importante debe acompañarse de una explicación breve y precisa.

La explicación debe responder:

- ¿Qué está haciendo el algoritmo?
- ¿Por qué necesita hacerlo?
- ¿Qué elementos geométricos intervienen?
- ¿Qué cambia respecto al estado anterior?
- ¿Qué propiedad matemática justifica la operación?

La explicación debe estar vinculada al estado visual correspondiente.

No presentar bloques extensos de texto durante la animación. El desarrollo formal completo debe estar disponible en una sección educativa independiente.

## 7. Grafo de conflictos

El grafo de conflictos es uno de los conceptos fundamentales del algoritmo y merece una representación visual propia.

No debe limitarse a una tabla de relaciones ni a una lista de puntos y caras.

Debe existir una representación que permita comprender cómo se relacionan los puntos exteriores con las caras de la envolvente.

### 7.1. Representación visual

Mostrar el grafo mediante una estructura de nodos y conexiones.

Los elementos deben diferenciarse visualmente según su naturaleza:

- Nodos correspondientes a puntos.
- Nodos correspondientes a caras.
- Aristas que representan relaciones de conflicto.

La disposición debe facilitar la identificación de las relaciones sin producir cruces excesivos ni una representación visual saturada.

Se recomienda utilizar una distribución organizada y estable, evitando que los nodos cambien de posición arbitrariamente después de cada actualización.

### 7.2. Sincronización con la geometría

La representación del grafo debe estar sincronizada con la escena tridimensional.

Cuando se seleccione una cara, deben poder identificarse sus puntos en conflicto.

Cuando se seleccione un punto, deben resaltarse las caras con las que mantiene relaciones de conflicto.

Durante la inserción de un nuevo punto, deben visualizarse las modificaciones que afectan al grafo.

La selección en una representación debe reflejarse en las demás.

Esta sincronización constituye una de las características educativas más importantes de la aplicación: permite conectar directamente las relaciones combinatorias del algoritmo con su interpretación geométrica.

### 7.3. Nivel de detalle

Ofrecer distintos niveles de visualización:

- Vista general del grafo.
- Relaciones correspondientes a un punto.
- Relaciones correspondientes a una cara.
- Cambios producidos en la iteración actual.

Cuando el grafo sea demasiado grande, priorizar la legibilidad y permitir filtrar o aislar subconjuntos.

## 8. Paneles de información y análisis

Los paneles informativos deben estar diseñados para presentar información técnica de manera clara y contextual.

No deben organizarse como una colección indiscriminada de tarjetas estadísticas.

Se recomienda agruparlos por propósito.

### 8.1. Estado geométrico

Presentar información sobre la estructura actual:

- Número de puntos.
- Número de vértices de la envolvente.
- Número de caras.
- Número de aristas.
- Características de la estructura actual.

### 8.2. Estado algorítmico

Presentar información sobre la ejecución:

- Iteración actual.
- Punto procesado.
- Operación en curso.
- Caras visibles identificadas.
- Modificaciones realizadas.
- Estado del grafo de conflictos.

### 8.3. Información matemática

Permitir consultar propiedades y expresiones relacionadas con la operación actual.

Utilizar una presentación matemática cuidada, con fórmulas correctamente renderizadas y notación consistente.

Las expresiones deben aparecer acompañadas de explicaciones cuando sea necesario.

No convertir el panel en un documento matemático estático: debe presentar el contenido relevante para el estado que el usuario está explorando.

## 9. Entorno educativo y narrativa progresiva

La aplicación debe enseñar el algoritmo desde la intuición geométrica hasta su formulación formal.

La experiencia educativa debe organizarse progresivamente.

### 9.1. Introducción intuitiva

Comenzar explicando qué es una envolvente convexa tridimensional y qué problema resuelve.

Permitir observar conjuntos de puntos y comprender visualmente la superficie convexa que los contiene.

La explicación debe apoyarse en la geometría interactiva, no exclusivamente en texto.

### 9.2. Fundamentos geométricos

Introducir progresivamente:

- Convexidad.
- Planos y semiespacios.
- Caras triangulares.
- Visibilidad de caras desde un punto.
- Horizonte.
- Construcción de nuevas caras.

Cada concepto debe estar asociado a una representación interactiva.

### 9.3. Funcionamiento del algoritmo

Explicar el proceso incremental y el papel de la aleatorización.

Mostrar cómo evoluciona la envolvente y cómo se actualiza el grafo de conflictos.

El usuario debe poder pasar de una explicación conceptual a la ejecución real del algoritmo.

### 9.4. Corrección y fundamentos formales

Incluir una sección dedicada a la demostración de corrección.

Presentar las invariantes, los argumentos geométricos y las propiedades que justifican la construcción.

Cuando sea posible, vincular cada afirmación con elementos de la escena 3D.

### 9.5. Análisis de complejidad

Explicar el comportamiento del algoritmo y los fundamentos de su análisis de complejidad esperada.

Utilizar gráficos y representaciones que permitan relacionar el número de puntos, las operaciones realizadas y la evolución de las estructuras geométricas.

Distinguir claramente entre resultados experimentales y afirmaciones teóricas.

## 10. Conjuntos de puntos y experimentación

La aplicación debe permitir experimentar con diferentes conjuntos de puntos.

La creación y modificación de datos no debe estar limitada a ejemplos predeterminados.

Ofrecer mecanismos para:

- Cargar conjuntos de puntos de ejemplo.
- Generar conjuntos aleatorios.
- Modificar la cantidad de puntos.
- Ajustar características de la distribución.
- Introducir o modificar puntos manualmente.
- Reiniciar la experimentación.

Los controles deben ser fáciles de comprender y proporcionar información sobre los cambios que producirán.

La generación aleatoria debe permitir explorar cómo diferentes distribuciones afectan a la geometría y a la ejecución.

Los ejemplos predefinidos deben utilizarse como recursos pedagógicos, no como sustitutos de la experimentación libre.

## 11. Componentes, controles y superficies

Los componentes deben compartir un lenguaje visual coherente y discreto.

La prioridad es conseguir una interfaz funcional, precisa y visualmente integrada.

### 11.1. Paneles

- Superficies diferenciadas del fondo principal.
- Bordes de bajo contraste.
- Radios de 10–13 px.
- Padding de 12–16 px.
- Separación interna consistente.
- Ausencia de sombras pronunciadas.
- Posibilidad de contraer y expandir.

### 11.2. Botones

Diferenciar claramente:

- Acciones principales.
- Acciones secundarias.
- Acciones destructivas.
- Controles de navegación.
- Botones de icono.

Los botones principales pueden utilizar el dorado, siempre que exista contraste suficiente con su texto.

Las acciones secundarias deben utilizar superficies discretas y bordes finos.

Los botones de icono deben tener áreas interactivas suficientemente grandes y mostrar información contextual mediante tooltips.

### 11.3. Controles de reproducción

Los controles de ejecución deben tener una presentación especialmente cuidada.

Los botones de avanzar, retroceder, reproducir y pausar deben distinguirse inmediatamente.

La acción principal de reproducción puede utilizar el color dorado.

Los controles secundarios deben mantener una apariencia discreta para no competir con la escena 3D.

### 11.4. Selectores y filtros

- Fondo secundario.
- Bordes finos.
- Radios de 8–10 px.
- Altura aproximada de 36–42 px.
- Tipografía Inter.
- Estados activos claramente diferenciados.

Los controles de generación de puntos y configuración de experimentos deben organizarse en grupos lógicos.

### 11.5. Etiquetas y estados

Utilizar etiquetas compactas para identificar estados como:

- Activo.
- Pendiente.
- Procesado.
- Seleccionado.
- Eliminado.
- Conflicto actualizado.

Los estados deben utilizar los colores semánticos definidos para toda la aplicación.

No utilizar colores arbitrarios para diferenciar estados equivalentes en distintos paneles.

## 12. Gráficos y representaciones analíticas

Los gráficos deben mantener la misma identidad visual de la escena tridimensional.

Su función es complementar la comprensión del algoritmo y permitir analizar su comportamiento.

Se pueden utilizar para representar:

- Evolución del número de caras.
- Evolución del tamaño de la envolvente.
- Número de conflictos.
- Operaciones realizadas.
- Comparación entre ejecuciones.
- Resultados experimentales.

Utilizar colores sólidos y discretos.

El teal debe ser el color principal de las series; el dorado debe destacar una serie o referencia importante; el coral debe identificar resultados alternativos o negativos.

Los ejes, las cuadrículas y las leyendas deben ser discretos.

Los gráficos deben tener fondos integrados con las superficies de la interfaz, sin marcos innecesarios ni efectos tridimensionales.

Los valores importantes deben poder consultarse mediante interacción, por ejemplo, al situar el cursor sobre un punto de una serie.

## 13. Geometría y lenguaje visual

Mantener una geometría consistente en toda la aplicación.

- Radios de 7–9 px para controles pequeños.
- Radios de 10–13 px para paneles.
- Radios de 14–16 px para ventanas modales.
- Bordes de 1 px con bajo contraste.
- Separadores discretos.
- Espaciado sistemático.
- Iconografía lineal y coherente.
- Transiciones breves y funcionales.

La interfaz debe evitar tanto la rigidez de un dashboard tradicional como la estética excesivamente redondeada de ciertas aplicaciones de consumo.

Los paneles deben sentirse como instrumentos de trabajo integrados en un mismo entorno.

La escena 3D debe tener una identidad visual propia, pero utilizar los mismos principios cromáticos y de composición.

Los efectos de profundidad deben proceder principalmente de la geometría, la iluminación y la perspectiva de la escena, no de sombras decorativas aplicadas a los componentes de interfaz.

## 14. Diseño adaptable

La aplicación debe adaptarse a diferentes tamaños de pantalla sin perder su funcionalidad principal.

### Escritorio (más de 1100 px)

- Visualización 3D dominante.
- Paneles laterales de análisis.
- Controles de ejecución en la zona inferior.
- Posibilidad de mostrar simultáneamente la escena y el grafo de conflictos.
- Distribución flexible de los paneles.
- Acceso permanente a los controles principales.

Esta es la experiencia de referencia para la aplicación.

### Tablets (760–1100 px)

- Reducir la anchura de los paneles.
- Permitir ocultar paneles secundarios.
- Mantener la escena 3D como elemento prioritario.
- Utilizar pestañas para alternar entre geometría, grafo y análisis cuando sea necesario.
- Mantener accesibles los controles de ejecución.

### Móviles (hasta 760 px)

La experiencia móvil debe reorganizarse en lugar de limitarse a reducir el tamaño de la interfaz.

- Utilizar una cabecera compacta.
- Mantener una visualización 3D amplia.
- Adaptar los controles de cámara a gestos táctiles.
- Presentar los paneles auxiliares mediante pestañas, paneles desplegables o ventanas inferiores.
- Mantener los controles esenciales de reproducción accesibles.
- Permitir consultar información geométrica sin abandonar la escena.
- Presentar tablas y gráficos extensos mediante desplazamiento controlado.

La visualización 3D debe seguir siendo funcional, aunque algunos paneles no puedan mostrarse simultáneamente.

## 15. Accesibilidad, legibilidad y rendimiento visual

La aplicación debe garantizar que la complejidad de la representación no comprometa la facilidad de uso.

Consideraciones:

- Mantener contraste suficiente entre texto y fondo.
- Evitar utilizar exclusivamente el color para transmitir estados.
- Incorporar indicadores visuales alternativos para elementos geométricos.
- Garantizar estados de foco visibles.
- Mantener áreas interactivas cómodas.
- Evitar animaciones excesivamente rápidas.
- Permitir pausar las transiciones.
- Respetar las preferencias de reducción de movimiento.
- Mantener tamaños de texto legibles.

Se debe prestar especial atención al contraste de los colores utilizados sobre las caras tridimensionales, ya que su iluminación y transparencia pueden alterar la percepción cromática.

La aplicación debe mantener una respuesta fluida durante la interacción con la escena y la actualización de los paneles.

Las animaciones deben ser ligeras y evitar bloquear los controles de usuario.

## 16. Arquitectura visual e implementación

La implementación se realizará mediante HTML, CSS y JavaScript, y se publicará como un sitio estático en GitHub Pages.

La arquitectura visual debe favorecer la separación entre:

- Estructura general de la interfaz.
- Sistema de estilos y temas.
- Visualización tridimensional.
- Controles de cámara e interacción espacial.
- Representación del grafo de conflictos.
- Controles de ejecución.
- Paneles informativos.
- Contenido educativo.

La escena 3D debe poder actualizarse independientemente de los componentes de interfaz que muestran información textual y analítica.

Las diferentes representaciones deben consumir un estado algorítmico coherente, de forma que la geometría, el grafo de conflictos y los indicadores siempre correspondan a la misma iteración.

### 16.1. Sistema de diseño mediante variables

Definir variables CSS para:

- Colores de cada tema.
- Colores semánticos.
- Tipografía.
- Tamaños de texto.
- Espaciados.
- Radios.
- Bordes.
- Transiciones.
- Dimensiones de paneles.

Los temas deben implementarse mediante variables semánticas, evitando asignar directamente valores HEX a cada componente.

La modificación del tema debe afectar a toda la aplicación sin alterar la geometría ni la distribución de sus componentes.

### 16.2. Coherencia de estados

Definir estados uniformes para:

- Hover.
- Focus.
- Active.
- Selected.
- Disabled.
- Loading.
- Error.

Las interacciones deben proporcionar retroalimentación inmediata y consistente.

Los estados relacionados con el algoritmo deben diferenciarse de los estados de interacción de la interfaz. Por ejemplo, una cara geométricamente visible no debe confundirse con una cara simplemente seleccionada por el usuario.

### 16.3. Publicación

La aplicación debe poder ejecutarse como sitio estático, sin depender de un servidor backend para su funcionamiento esencial.

La estructura de recursos debe ser compatible con la publicación en GitHub Pages.

Las fuentes, bibliotecas y recursos externos deben utilizarse teniendo en cuenta las limitaciones de conectividad y la necesidad de que la aplicación pueda cargarse de forma razonablemente ligera.

## 17. Criterios generales de diseño y resultado esperado

El resultado debe ser una aplicación educativa moderna, interactiva y visualmente sofisticada, especializada en geometría computacional.

La escena tridimensional debe ser el centro de la experiencia. Los paneles, controles y representaciones auxiliares deben contribuir a explicar lo que sucede en ella.

La interfaz debe permitir pasar naturalmente entre tres niveles de comprensión:

1. **Intuición geométrica:** observar y manipular los objetos tridimensionales.
2. **Comprensión algorítmica:** seguir las operaciones, intervenir en la ejecución y examinar el grafo de conflictos.
3. **Rigor matemático:** estudiar las propiedades, la corrección y la complejidad del algoritmo.

La paleta debe conservar la personalidad de la imagen de referencia: azul verdoso, carbón, mostaza y ocres. Sin embargo, su aplicación debe responder a las necesidades de una herramienta científica interactiva, no a las de una composición editorial.

La interfaz debe sentirse contemporánea, precisa, dinámica y didáctica.

**El objetivo final es que el usuario no perciba que está consultando una explicación sobre un algoritmo, sino que está explorando y experimentando directamente con él.**