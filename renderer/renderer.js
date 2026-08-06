const CATEGORIES = [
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

const api = window.marketplace;

const state = {
  components: [],
  editingId: null,
  buyComponentId: null,
  pendingDeleteId: null,
};

const els = {
  grid: document.getElementById("component-grid"),
  emptyCatalog: document.getElementById("empty-catalog"),
  search: document.getElementById("search-input"),
  addBtn: document.getElementById("add-btn"),
  navItems: document.querySelectorAll(".nav-item"),
  views: document.querySelectorAll(".view"),
  storageInfo: document.getElementById("storage-info"),

  componentDialog: document.getElementById("component-dialog"),
  componentForm: document.getElementById("component-form"),
  dialogTitle: document.getElementById("dialog-title"),
  cancelBtn: document.getElementById("cancel-btn"),

  buyDialog: document.getElementById("buy-dialog"),
  buyForm: document.getElementById("buy-form"),
  buyComponentName: document.getElementById("buy-component-name"),
  buyError: document.getElementById("buy-error"),
  buyCancelBtn: document.getElementById("buy-cancel-btn"),

  confirmDialog: document.getElementById("confirm-dialog"),
  confirmForm: document.getElementById("confirm-form"),
  confirmMessage: document.getElementById("confirm-message"),
  confirmCancelBtn: document.getElementById("confirm-cancel-btn"),

  salesTable: document.getElementById("sales-table"),
  salesTbody: document.querySelector("#sales-table tbody"),
  emptySales: document.getElementById("empty-sales"),

  toast: document.getElementById("toast"),
};

function formatMoney(n) {
  return `$${n.toFixed(2)}`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

let toastTimer = null;
function showToast(message, isError = false) {
  els.toast.textContent = message;
  els.toast.classList.toggle("error", isError);
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2500);
}

function switchView(view) {
  els.navItems.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.view === view)
  );
  els.views.forEach((section) =>
    section.classList.toggle("active", section.id === `view-${view}`)
  );
  if (view === "sales") renderSales();
}

els.navItems.forEach((btn) =>
  btn.addEventListener("click", () => switchView(btn.dataset.view))
);

function componentCard(c) {
  const card = document.createElement("div");
  card.className = "component-card";
  card.innerHTML = `
    <div class="card-top">
      <div>
        <p class="card-name">${escapeHtml(c.name)}</p>
        <p class="card-brand">${escapeHtml(c.brand)}</p>
      </div>
      <span class="badge">${escapeHtml(c.category)}</span>
    </div>
    <div class="card-price">${formatMoney(c.price)}</div>
    <div class="card-stock ${c.stock <= 2 ? "low" : ""}">Stock: ${c.stock}</div>
    ${
      c.description
        ? `<p class="card-description">${escapeHtml(c.description)}</p>`
        : ""
    }
    <div class="card-actions">
      <button class="btn btn-secondary" data-action="edit" data-id="${c.id}">Editar</button>
      <button class="btn btn-primary" data-action="buy" data-id="${c.id}" ${
    c.stock === 0 ? "disabled" : ""
  }>Comprar</button>
      <button class="btn btn-danger" data-action="delete" data-id="${c.id}">Eliminar</button>
    </div>
  `;
  return card;
}

function renderComponents(list) {
  els.grid.innerHTML = "";
  if (list.length === 0) {
    els.emptyCatalog.classList.remove("hidden");
    els.grid.classList.add("hidden");
    return;
  }
  els.emptyCatalog.classList.add("hidden");
  els.grid.classList.remove("hidden");
  list.forEach((c) => els.grid.appendChild(componentCard(c)));
}

function applyFilter() {
  const q = els.search.value.trim().toLowerCase();
  const filtered = q
    ? state.components.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.brand.toLowerCase().includes(q)
      )
    : state.components;
  renderComponents(filtered);
}

async function refreshComponents() {
  state.components = await api.listComponents();
  applyFilter();
}

els.search.addEventListener("input", applyFilter);

els.grid.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const component = state.components.find((c) => c.id === id);
  if (!component) return;
  if (action === "edit") openComponentDialog(component);
  if (action === "delete") openConfirmDialog(component);
  if (action === "buy") openBuyDialog(component);
});

// --- Add / edit dialog ---

function populateCategorySelect(select) {
  select.innerHTML = CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join(
    ""
  );
}
populateCategorySelect(els.componentForm.category);

function openComponentDialog(component) {
  state.editingId = component ? component.id : null;
  els.dialogTitle.textContent = component ? "Editar componente" : "Agregar componente";
  const form = els.componentForm;
  form.name.value = component ? component.name : "";
  form.category.value = component ? component.category : CATEGORIES[0];
  form.brand.value = component ? component.brand : "";
  form.price.value = component ? component.price : "";
  form.stock.value = component ? component.stock : "";
  form.description.value = component ? component.description : "";
  els.componentDialog.showModal();
}

els.addBtn.addEventListener("click", () => openComponentDialog(null));
els.cancelBtn.addEventListener("click", () => els.componentDialog.close());

els.componentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const payload = {
    name: form.name.value.trim(),
    category: form.category.value,
    brand: form.brand.value.trim(),
    price: Number(form.price.value),
    stock: Number(form.stock.value),
    description: form.description.value.trim(),
  };
  if (!payload.name || !payload.brand || payload.price <= 0 || payload.stock < 0) {
    showToast("Revisa los campos: nombre, marca, precio y stock son requeridos.", true);
    return;
  }
  if (state.editingId) {
    await api.updateComponent(state.editingId, payload);
    showToast("Componente actualizado.");
  } else {
    await api.addComponent(payload);
    showToast("Componente agregado.");
  }
  els.componentDialog.close();
  await refreshComponents();
});

// --- Delete confirmation ---

function openConfirmDialog(component) {
  state.pendingDeleteId = component.id;
  els.confirmMessage.textContent = `"${component.name}" se eliminará del catálogo.`;
  els.confirmDialog.showModal();
}
els.confirmCancelBtn.addEventListener("click", () => els.confirmDialog.close());
els.confirmForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await api.removeComponent(state.pendingDeleteId);
  els.confirmDialog.close();
  showToast("Componente eliminado.");
  await refreshComponents();
});

// --- Buy ---

function openBuyDialog(component) {
  state.buyComponentId = component.id;
  els.buyComponentName.textContent = component.name;
  els.buyForm.quantity.value = 1;
  els.buyForm.quantity.max = component.stock;
  els.buyError.classList.add("hidden");
  els.buyDialog.showModal();
}
els.buyCancelBtn.addEventListener("click", () => els.buyDialog.close());
els.buyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const quantity = Number(els.buyForm.quantity.value);
  const result = await api.sell(state.buyComponentId, quantity);
  if (result && result.error) {
    els.buyError.textContent = result.error;
    els.buyError.classList.remove("hidden");
    return;
  }
  els.buyDialog.close();
  showToast(`Venta registrada: ${result.quantity}x por ${formatMoney(result.total)}.`);
  await refreshComponents();
});

// --- Sales ---

async function renderSales() {
  const sales = await api.listSales();
  if (sales.length === 0) {
    els.emptySales.classList.remove("hidden");
    els.salesTable.classList.add("hidden");
    return;
  }
  els.emptySales.classList.add("hidden");
  els.salesTable.classList.remove("hidden");
  els.salesTbody.innerHTML = sales
    .map(
      (s) => `
      <tr>
        <td>${new Date(s.date).toLocaleString()}</td>
        <td>${escapeHtml(s.componentName)}</td>
        <td>${s.quantity}</td>
        <td>${formatMoney(s.total)}</td>
      </tr>`
    )
    .join("");
}

// --- Init ---

(async function init() {
  els.storageInfo.textContent = await api.getStorageInfo();
  await refreshComponents();
})();
