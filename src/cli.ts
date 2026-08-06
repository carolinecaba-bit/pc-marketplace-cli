import prompts from "prompts";
import { MemoryStore } from "./store.js";
import { Category, Component } from "./types.js";

const CATEGORIES: Category[] = [
  "CPU",
  "GPU",
  "RAM",
  "Motherboard",
  "Storage",
  "PSU",
  "Case",
  "Cooler",
  "Monitor",
  "Peripheral",
  "Other",
];

function formatComponent(c: Component): string {
  return `#${c.id} | ${c.name} | ${c.category} | ${c.brand} | $${c.price.toFixed(
    2
  )} | stock: ${c.stock}`;
}

export async function runCli(store: MemoryStore): Promise<void> {
  console.log("=== Marketplace de Componentes de PC (Fase 1: almacenamiento en RAM) ===");
  console.log("Los datos viven solo en memoria. Si cierras la app, se pierden.\n");

  let running = true;
  while (running) {
    const { action } = await prompts({
      type: "select",
      name: "action",
      message: "¿Qué deseas hacer?",
      choices: [
        { title: "Listar componentes", value: "list" },
        { title: "Agregar componente", value: "add" },
        { title: "Buscar componente", value: "search" },
        { title: "Editar componente", value: "edit" },
        { title: "Eliminar componente", value: "remove" },
        { title: "Comprar componente", value: "buy" },
        { title: "Ver historial de ventas", value: "sales" },
        { title: "Salir", value: "exit" },
      ],
    });

    switch (action) {
      case "list":
        listComponents(store);
        break;
      case "add":
        await addComponent(store);
        break;
      case "search":
        await searchComponents(store);
        break;
      case "edit":
        await editComponent(store);
        break;
      case "remove":
        await removeComponent(store);
        break;
      case "buy":
        await buyComponent(store);
        break;
      case "sales":
        listSales(store);
        break;
      case "exit":
      case undefined:
        running = false;
        break;
    }
    if (running) console.log();
  }

  console.log("\nCerrando la aplicación... toda la información en RAM se perderá.");
}

function listComponents(store: MemoryStore): void {
  const components = store.listComponents();
  if (components.length === 0) {
    console.log("No hay componentes registrados.");
    return;
  }
  components.forEach((c) => console.log(formatComponent(c)));
}

async function addComponent(store: MemoryStore): Promise<void> {
  const answers = await prompts([
    {
      type: "text",
      name: "name",
      message: "Nombre del componente:",
      validate: (v: string) => (v.trim() ? true : "Requerido"),
    },
    {
      type: "select",
      name: "category",
      message: "Categoría:",
      choices: CATEGORIES.map((c) => ({ title: c, value: c })),
    },
    {
      type: "text",
      name: "brand",
      message: "Marca:",
      validate: (v: string) => (v.trim() ? true : "Requerido"),
    },
    {
      type: "number",
      name: "price",
      message: "Precio (USD):",
      validate: (v: number) => (v > 0 ? true : "Debe ser mayor a 0"),
    },
    {
      type: "number",
      name: "stock",
      message: "Stock inicial:",
      validate: (v: number) => (v >= 0 ? true : "No puede ser negativo"),
    },
    { type: "text", name: "description", message: "Descripción (opcional):" },
  ]);

  if (!answers.name) return; // cancelado (Ctrl+C / Esc)

  const component = store.addComponent({
    name: answers.name,
    category: answers.category,
    brand: answers.brand,
    price: answers.price,
    stock: answers.stock,
    description: answers.description ?? "",
  });
  console.log(`Componente agregado: ${formatComponent(component)}`);
}

async function searchComponents(store: MemoryStore): Promise<void> {
  const { query } = await prompts({
    type: "text",
    name: "query",
    message: "Buscar por nombre, categoría o marca:",
  });
  if (!query) return;
  const results = store.searchComponents(query);
  if (results.length === 0) {
    console.log("No se encontraron componentes.");
    return;
  }
  results.forEach((c) => console.log(formatComponent(c)));
}

async function pickComponentId(
  store: MemoryStore,
  message: string
): Promise<number | undefined> {
  const components = store.listComponents();
  if (components.length === 0) {
    console.log("No hay componentes registrados.");
    return undefined;
  }
  const { id } = await prompts({
    type: "select",
    name: "id",
    message,
    choices: components.map((c) => ({ title: formatComponent(c), value: c.id })),
  });
  return id;
}

async function editComponent(store: MemoryStore): Promise<void> {
  const id = await pickComponentId(store, "¿Qué componente deseas editar?");
  if (id === undefined) return;
  const current = store.findComponent(id);
  if (!current) return;

  const answers = await prompts([
    { type: "text", name: "name", message: "Nombre:", initial: current.name },
    {
      type: "select",
      name: "category",
      message: "Categoría:",
      choices: CATEGORIES.map((c) => ({ title: c, value: c })),
      initial: CATEGORIES.indexOf(current.category),
    },
    { type: "text", name: "brand", message: "Marca:", initial: current.brand },
    { type: "number", name: "price", message: "Precio (USD):", initial: current.price },
    { type: "number", name: "stock", message: "Stock:", initial: current.stock },
    {
      type: "text",
      name: "description",
      message: "Descripción:",
      initial: current.description,
    },
  ]);

  if (answers.name === undefined) return; // cancelado

  store.updateComponent(id, answers);
  console.log("Componente actualizado.");
}

async function removeComponent(store: MemoryStore): Promise<void> {
  const id = await pickComponentId(store, "¿Qué componente deseas eliminar?");
  if (id === undefined) return;
  const { confirm } = await prompts({
    type: "confirm",
    name: "confirm",
    message: "¿Confirmas eliminar este componente?",
    initial: false,
  });
  if (!confirm) return;
  store.removeComponent(id);
  console.log("Componente eliminado.");
}

async function buyComponent(store: MemoryStore): Promise<void> {
  const id = await pickComponentId(store, "¿Qué componente deseas comprar?");
  if (id === undefined) return;
  const { quantity } = await prompts({
    type: "number",
    name: "quantity",
    message: "Cantidad:",
    initial: 1,
  });
  if (quantity === undefined) return;
  const result = store.sell(id, quantity);
  if ("error" in result) {
    console.log(`Error: ${result.error}`);
    return;
  }
  console.log(
    `Venta registrada: ${result.quantity}x ${result.componentName} por $${result.total.toFixed(2)}`
  );
}

function listSales(store: MemoryStore): void {
  const sales = store.listSales();
  if (sales.length === 0) {
    console.log("No hay ventas registradas.");
    return;
  }
  sales.forEach((s) =>
    console.log(
      `#${s.id} | ${s.date} | ${s.quantity}x ${s.componentName} | total: $${s.total.toFixed(2)}`
    )
  );
}
