# PC Marketplace CLI

App de consola para un marketplace de componentes de PC (CPU, GPU, RAM, etc.).

## Fase 2 — almacenamiento en disco (rama `main`, versión actual)

El catálogo y el historial de ventas se guardan en un archivo JSON
(`data/marketplace.json`) mediante `JsonFileStore`, en
[`src/store.ts`](src/store.ts). Al iniciar, la app carga ese archivo si
existe; en cada cambio (agregar, editar, eliminar, comprar), lo vuelve a
escribir. Por eso los datos sobreviven a cerrar y volver a abrir la app.

> La versión anterior, que guardaba todo solo en memoria (RAM) y perdía los
> datos al cerrar la app, está congelada en la rama `feat/ram-only`.

### Instalación

```bash
npm install
```

### Uso

```bash
npm run dev
```

Verás un menú interactivo para:

- Listar componentes
- Agregar componente
- Buscar componente
- Editar componente
- Eliminar componente
- Comprar componente (descuenta stock y registra la venta)
- Ver historial de ventas
- Salir

### Cómo comprobar que los datos persisten en disco

1. Ejecuta `npm run dev`.
2. Agrega uno o más componentes (por ejemplo, una GPU).
3. Usa "Listar componentes" y confirma que aparece.
4. Selecciona "Salir" (o `Ctrl+C`) para cerrar la app.
5. Revisa `data/marketplace.json`: ahí está el componente que agregaste.
6. Vuelve a ejecutar `npm run dev` y usa "Listar componentes" de nuevo: el
   componente sigue ahí, porque esta vez sí se guardó en disco.

El archivo `data/marketplace.json` no se versiona en git (ver
[`.gitignore`](.gitignore)), igual que cualquier dato generado en tiempo de
ejecución de una app real.
