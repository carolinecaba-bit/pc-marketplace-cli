import { MemoryStore } from "./store.js";
import { runCli } from "./cli.js";

const store = new MemoryStore();

runCli(store).catch((err) => {
  console.error("Error inesperado:", err);
  process.exit(1);
});
