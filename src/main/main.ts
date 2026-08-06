import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JsonFileStore } from "../store.js";
import { Component } from "../types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const store = new JsonFileStore();

function registerIpcHandlers(): void {
  ipcMain.handle("components:list", () => store.listComponents());
  ipcMain.handle("components:search", (_event, query: string) =>
    store.searchComponents(query)
  );
  ipcMain.handle("components:add", (_event, data: Omit<Component, "id">) =>
    store.addComponent(data)
  );
  ipcMain.handle(
    "components:update",
    (_event, id: number, data: Partial<Omit<Component, "id">>) =>
      store.updateComponent(id, data)
  );
  ipcMain.handle("components:remove", (_event, id: number) =>
    store.removeComponent(id)
  );
  ipcMain.handle("sales:sell", (_event, componentId: number, quantity: number) =>
    store.sell(componentId, quantity)
  );
  ipcMain.handle("sales:list", () => store.listSales());
  ipcMain.handle("store:info", () => store.storageInfo);
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 860,
    minHeight: 560,
    title: "PC Marketplace",
    backgroundColor: "#f5f6fa",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.loadFile(path.join(__dirname, "..", "..", "renderer", "index.html"));
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
