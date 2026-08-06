import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Component, Sale } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "marketplace.json");

interface Data {
  components: Component[];
  sales: Sale[];
  nextComponentId: number;
  nextSaleId: number;
}

function emptyData(): Data {
  return { components: [], sales: [], nextComponentId: 1, nextSaleId: 1 };
}

function loadData(): Data {
  if (!fs.existsSync(DATA_FILE)) return emptyData();
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Data;
  } catch {
    return emptyData();
  }
}

function saveData(data: Data): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

/**
 * Fase 2: el catálogo y las ventas se guardan en un archivo JSON en disco
 * (data/marketplace.json). Se cargan al iniciar y se reescriben en cada
 * cambio, así que sobreviven a cerrar y volver a abrir la app.
 */
export class JsonFileStore {
  private data: Data;

  constructor() {
    this.data = loadData();
  }

  private persist(): void {
    saveData(this.data);
  }

  get dataFilePath(): string {
    return DATA_FILE;
  }

  get storageInfo(): string {
    return `Guardado en disco:\n${DATA_FILE}`;
  }

  listComponents(): Component[] {
    return [...this.data.components];
  }

  findComponent(id: number): Component | undefined {
    return this.data.components.find((c) => c.id === id);
  }

  searchComponents(query: string): Component[] {
    const q = query.toLowerCase();
    return this.data.components.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.brand.toLowerCase().includes(q)
    );
  }

  addComponent(data: Omit<Component, "id">): Component {
    const component: Component = { id: this.data.nextComponentId++, ...data };
    this.data.components.push(component);
    this.persist();
    return component;
  }

  updateComponent(
    id: number,
    data: Partial<Omit<Component, "id">>
  ): Component | undefined {
    const component = this.findComponent(id);
    if (!component) return undefined;
    Object.assign(component, data);
    this.persist();
    return component;
  }

  removeComponent(id: number): boolean {
    const index = this.data.components.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.data.components.splice(index, 1);
    this.persist();
    return true;
  }

  sell(componentId: number, quantity: number): Sale | { error: string } {
    const component = this.findComponent(componentId);
    if (!component) return { error: "Componente no encontrado." };
    if (quantity <= 0) return { error: "La cantidad debe ser mayor a 0." };
    if (component.stock < quantity) {
      return { error: `Stock insuficiente. Disponible: ${component.stock}.` };
    }

    component.stock -= quantity;
    const sale: Sale = {
      id: this.data.nextSaleId++,
      componentId: component.id,
      componentName: component.name,
      quantity,
      unitPrice: component.price,
      total: component.price * quantity,
      date: new Date().toISOString(),
    };
    this.data.sales.push(sale);
    this.persist();
    return sale;
  }

  listSales(): Sale[] {
    return [...this.data.sales];
  }
}
