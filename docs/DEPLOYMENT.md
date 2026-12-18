# Despliegue

## Flujo

`.github/workflows/deploy.yml`, en cada push a `main` (o manual con `workflow_dispatch`):

1. **verify:** checkout → Node (versión de `.nvmrc`) → `npm ci` → `npm run lint` → `npm run test:ci` → `npm run build` → sube `./dist` como artefacto de Pages.
2. **deploy** (`needs: verify`): publica en GitHub Pages. Si lint o tests fallan, no se despliega.

URL: https://john31415.github.io/ch3d/

## Configuración necesaria

- En el repositorio: *Settings → Pages → Source: GitHub Actions*.
- `vite.config.js`: `base: '/ch3d/'`. Ninguna ruta absoluta `/algo` en JSX, CSS ni `fetch`: usar `import` o `import.meta.env.BASE_URL`.
- `HashRouter`: las rutas son `/ch3d/#/ruta`, así que recargar una ruta interna no necesita reescrituras en el servidor.

## Comprobación local antes de empujar

```bash
npm run lint && npm run test:run
npm run build && npm run preview     # revisar bajo /ch3d/ todas las rutas y recargar en una interna
```

## Limitaciones conocidas

- Node se fija en `.nvmrc` (26) y en `engines` de `package.json` (`>=26`); el CI usa `node-version-file: .nvmrc`.
- Un chunk obsoleto tras un despliegue puede fallar al navegar a una ruta lazy: pendiente un error boundary (F8).
