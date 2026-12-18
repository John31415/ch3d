# Pruebas

Vitest 5 con jsdom (configurado en `vite.config.js`). Los tests viven junto al código (`*.test.js` / `*.test.jsx`); hay unos 113 archivos.

## Comandos

```bash
npm run lint
npm run test:run        # toda la suite
npm run test:ci         # como CI: --pool=forks --maxWorkers=2
```

Para un archivo, con límites de memoria y tiempo y fuera de VS Code:

```bash
NODE_OPTIONS="--max-old-space-size=1024" DEBUG_PRINT_LIMIT=0 timeout 60 \
  npx vitest run <archivo> --pool=forks --maxWorkers=1 </dev/null
```

## Reglas (aprendidas por incidentes)

1. **Nunca pasar nodos DOM a `assert.equal/deepEqual/strictEqual`.** Si el assert falla, Node intenta serializar el grafo circular de jsdom y cuelga el sistema. Comparar booleanos, números o strings: `assert.ok(el === null)`, `assert.equal(lista.length, 1)`.
2. `cleanup()` tras cada test.
3. Los mocks de `@react-three/fiber` devuelven una cámara estable (el mismo objeto en cada llamada) y se mockean los componentes de la escena 3D.
4. Los textos de UI se importan del módulo `strings` de su feature; los tests no deben depender de literales dispersos.
5. No se testean tiempos absolutos (JIT y GC los hacen inestables).
6. Cambiar un selector o texto del que dependen tests exige avisar.

## Qué se comprueba

| Capa | Estrategia |
|---|---|
| Geometría | Predicado robusto contra el signo exacto en casos casi coplanares (k = 30…53); el predicado plano se mide solo en Foundations 08 |
| Algoritmo | `validateHull` y `validateConflictGraph` con aritmética exacta como oráculo, sobre entradas aleatorias con **semillas fijas** y sobre clases degeneradas |
| Teoría vs. código | Teorema 11.1 (F ≤ 2n − 4, E ≤ 3n − 6) con el algoritmo real; media de caras creadas ≤ 6n − 20 con margen sobre semillas fijas; Σ\|P(e)\| contra su definición |
| Fases del reproductor | Cada fase emitida mapea a ≥ 1 línea del pseudocódigo (`pseudocodeMap`), sobre ejecuciones reales |
| Páginas | Enlaces `?s=` a ids existentes (`sectionLinks.test.jsx`); bibliografía (`bibliographyData.test.jsx`): claves citadas existen, tabla de uso = citas renderizadas |
| Experimentos | Métricas validadas frente a definiciones; semilla = base + 1000·n + repetición |

## Comprobación de capas

El núcleo no debe importar de la interfaz. Salida esperada: vacía.

```bash
grep -rnE "from '(\.\./)+(components|features|hooks|pages)" src/algorithms --include=*.js | grep -v "\.test\."
```

## Límites

Los tests de renderizado cubren estructura y accesibilidad básica, no la apariencia: la revisión visual (ambos temas, tres anchos, `prefers-reduced-motion`) es manual.
