# PC Marketplace

App de escritorio (Electron) para un marketplace de componentes de PC (CPU,
GPU, RAM, etc.): catálogo con búsqueda, alta/edición/eliminación de
componentes, compra con descuento de stock, e historial de ventas.

## Fase 2 — almacenamiento en disco (rama `main`, versión actual)

El catálogo y el historial de ventas se guardan en un archivo JSON
(`data/marketplace.json`) mediante `JsonFileStore`, en
[`src/store.ts`](src/store.ts). La ventana (proceso "renderer", en
[`renderer/`](renderer)) habla con ese store a través de IPC, expuesto de
forma segura desde el proceso principal
([`src/main/main.ts`](src/main/main.ts) y
[`src/main/preload.ts`](src/main/preload.ts)). Al iniciar, la app carga el
archivo si existe; en cada cambio, lo vuelve a escribir. Por eso los datos
sobreviven a cerrar y volver a abrir la app.

> La versión anterior, de consola y que guardaba todo solo en memoria (RAM),
> perdiendo los datos al cerrar la app, está congelada en la rama
> `feat/ram-only`.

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

### Cómo comprobar que los datos persisten en disco

1. Ejecuta `npm start`.
2. Agrega uno o más componentes (por ejemplo, una GPU).
3. Confirma que aparece en el catálogo.
4. Cierra la ventana de la app.
5. Revisa `data/marketplace.json`: ahí está el componente que agregaste.
6. Vuelve a ejecutar `npm start`: el componente sigue ahí, porque esta vez sí
   se guardó en disco.

El archivo `data/marketplace.json` no se versiona en git (ver
[`.gitignore`](.gitignore)), igual que cualquier dato generado en tiempo de
ejecución de una app real.

## Estructura del proyecto

```
src/
  types.ts          Tipos compartidos (Component, Sale)
  store.ts          Lógica de negocio + persistencia en disco
  main/
    main.ts         Proceso principal de Electron (ventana + IPC)
    preload.ts       Puente seguro entre el proceso principal y la ventana
renderer/
  index.html        Estructura de la ventana
  styles.css        Estilos
  renderer.js        Lógica de la interfaz (catálogo, formularios, ventas)
```
