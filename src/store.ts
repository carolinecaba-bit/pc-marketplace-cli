import { Component, Sale } from "./types.js";

/**
 * Fase 1: todo vive en variables de este proceso.
 * Al cerrar la app (o reiniciarla), este estado desaparece.
 */
export class MemoryStore {
  private components: Component[] = [];
  private sales: Sale[] = [];
  private nextComponentId = 1;
  private nextSaleId = 1;

  get storageInfo(): string {
    return "En memoria (RAM):\nse perderá todo al cerrar la app.";
  }

  listComponents(): Component[] {
    return [...this.components];
  }

  findComponent(id: number): Component | undefined {
    return this.components.find((c) => c.id === id);
  }

  searchComponents(query: string): Component[] {
    const q = query.toLowerCase();
    return this.components.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.brand.toLowerCase().includes(q)
    );
  }

  addComponent(data: Omit<Component, "id">): Component {
    const component: Component = { id: this.nextComponentId++, ...data };
    this.components.push(component);
    return component;
  }

  updateComponent(
    id: number,
    data: Partial<Omit<Component, "id">>
  ): Component | undefined {
    const component = this.findComponent(id);
    if (!component) return undefined;
    Object.assign(component, data);
    return component;
  }

  removeComponent(id: number): boolean {
    const index = this.components.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.components.splice(index, 1);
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
      id: this.nextSaleId++,
      componentId: component.id,
      componentName: component.name,
      quantity,
      unitPrice: component.price,
      total: component.price * quantity,
      date: new Date().toISOString(),
    };
    this.sales.push(sale);
    return sale;
  }

  listSales(): Sale[] {
    return [...this.sales];
  }
}
