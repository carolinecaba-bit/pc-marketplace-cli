# PC Marketplace CLI

App de consola para un marketplace de componentes de PC (CPU, GPU, RAM, etc.).

## Fase 1 — almacenamiento en RAM (rama `feat/ram-only`)

En esta fase, **todo el catálogo y el historial de ventas viven en variables
del proceso** (`MemoryStore`, en [`src/store.ts`](src/store.ts)). No se lee ni
se escribe ningún archivo. Cuando el proceso termina, el sistema operativo
libera esa memoria y los datos desaparecen para siempre.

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

### Cómo comprobar que los datos solo viven en RAM

1. Ejecuta `npm run dev`.
2. Agrega uno o más componentes (por ejemplo, una GPU).
3. Usa "Listar componentes" y confirma que aparece.
4. Selecciona "Salir" (o `Ctrl+C`) para cerrar la app.
5. Vuelve a ejecutar `npm run dev`.
6. Usa "Listar componentes" de nuevo: el catálogo está vacío. El componente
   que agregaste en el paso 2 no sobrevivió porque nunca se guardó en disco.

## Fase 2 — almacenamiento en disco (rama `main`)

Pendiente: se agregará persistencia en un archivo JSON para que el catálogo
sobreviva entre ejecuciones.
