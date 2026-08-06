import { contextBridge, ipcRenderer } from "electron";
import { Component, Sale } from "../types.js";

contextBridge.exposeInMainWorld("marketplace", {
  listComponents: (): Promise<Component[]> =>
    ipcRenderer.invoke("components:list"),
  searchComponents: (query: string): Promise<Component[]> =>
    ipcRenderer.invoke("components:search", query),
  addComponent: (data: Omit<Component, "id">): Promise<Component> =>
    ipcRenderer.invoke("components:add", data),
  updateComponent: (
    id: number,
    data: Partial<Omit<Component, "id">>
  ): Promise<Component | undefined> =>
    ipcRenderer.invoke("components:update", id, data),
  removeComponent: (id: number): Promise<boolean> =>
    ipcRenderer.invoke("components:remove", id),
  sell: (
    componentId: number,
    quantity: number
  ): Promise<Sale | { error: string }> =>
    ipcRenderer.invoke("sales:sell", componentId, quantity),
  listSales: (): Promise<Sale[]> => ipcRenderer.invoke("sales:list"),
  getStorageInfo: (): Promise<string> => ipcRenderer.invoke("store:info"),
});
