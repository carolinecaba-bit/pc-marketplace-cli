# PC Marketplace

App de escritorio (Electron) para un marketplace de componentes de PC (CPU,
GPU, RAM, etc.): catálogo con búsqueda, alta/edición/eliminación de
componentes, compra con descuento de stock, e historial de ventas.

## Fase 1 — almacenamiento en RAM (rama `feat/ram-only`, versión actual)

Todo el catálogo y el historial de ventas viven en variables del proceso
(`MemoryStore`, en [`src/store.ts`](src/store.ts)). No se lee ni se escribe
ningún archivo. La ventana (proceso "renderer", en [`renderer/`](renderer))
habla con ese store a través de IPC, expuesto de forma segura desde el
proceso principal ([`src/main/main.ts`](src/main/main.ts) y
[`src/main/preload.ts`](src/main/preload.ts)). Cuando cierras la app, el
proceso termina, el sistema operativo libera esa memoria y los datos
desaparecen para siempre.

> La versión que persiste en disco (archivo JSON) está en la rama `main`.

### Instalación

```bash
npm install
```

### Uso

```bash
npm start
```

Se abre una ventana con:

- **Catálogo**: buscar, agregar, editar, eliminar y comprar componentes
  (comprar descuenta stock y registra la venta).
- **Ventas**: historial de todas las compras realizadas.

### Cómo comprobar que los datos solo viven en RAM

1. Ejecuta `npm start`.
2. Agrega uno o más componentes (por ejemplo, una GPU).
3. Confirma que aparece en el catálogo.
4. Cierra la ventana de la app.
5. Vuelve a ejecutar `npm start`: el catálogo está vacío. El componente que
   agregaste no sobrevivió porque nunca se guardó en disco.

## Estructura del proyecto

```
src/
  types.ts          Tipos compartidos (Component, Sale)
  store.ts          Lógica de negocio en memoria (sin persistencia)
  main/
    main.ts         Proceso principal de Electron (ventana + IPC)
    preload.ts       Puente seguro entre el proceso principal y la ventana
renderer/
  index.html        Estructura de la ventana
  styles.css        Estilos
  renderer.js        Lógica de la interfaz (catálogo, formularios, ventas)
```
