const defaultProducts = [
  { id: 1, name: "Essential Tee", category: "Apparel", sku: "APP-001", price: 24, stock: 148, reorder: 30, icon: "◒", color: "#e5f3f0", emoji: "👕" },
  { id: 2, name: "Classic Hoodie", category: "Apparel", sku: "APP-004", price: 68, stock: 36, reorder: 25, icon: "◒", color: "#f1ecfd", emoji: "🧥" },
  { id: 3, name: "Canvas Backpack", category: "Accessories", sku: "ACC-012", price: 52, stock: 8, reorder: 15, icon: "▱", color: "#fff2dc", emoji: "🎒" },
  { id: 4, name: "Ceramic Mug", category: "Home goods", sku: "HOM-003", price: 18, stock: 67, reorder: 20, icon: "◴", color: "#e8f3fb", emoji: "☕" },
  { id: 5, name: "Linen Notebook", category: "Stationery", sku: "STA-008", price: 16, stock: 0, reorder: 12, icon: "▤", color: "#ffebe8", emoji: "📓" },
  { id: 6, name: "Glass Water Bottle", category: "Home goods", sku: "HOM-011", price: 29, stock: 42, reorder: 20, icon: "◯", color: "#e5f6f1", emoji: "🫙" },
  { id: 7, name: "Wool Beanie", category: "Accessories", sku: "ACC-021", price: 22, stock: 13, reorder: 18, icon: "⌒", color: "#eeeafd", emoji: "🧶" }
];

let products = JSON.parse(localStorage.getItem("stockly-products") || "null") || defaultProducts;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function getStatus(product) {
  if (product.stock === 0) return "Out of stock";
  if (product.stock <= product.reorder) return "Low stock";
  return "In stock";
}

function formatNumber(number) { return new Intl.NumberFormat("en-US").format(number); }
function formatMoney(number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(number); }
function productSwatch(product) { return `<span class="product-swatch" style="background:${product.color || "#e5f3f0"}">${product.emoji || "◈"}</span>`; }

function saveProducts() { localStorage.setItem("stockly-products", JSON.stringify(products)); }

function renderDashboard() {
  const totalStock = products.reduce((total, product) => total + product.stock, 0);
  const low = products.filter((product) => getStatus(product) === "Low stock");
  const out = products.filter((product) => getStatus(product) === "Out of stock");
  $("#totalProducts").textContent = String(products.length).padStart(2, "0");
  $("#totalStock").textContent = formatNumber(totalStock);
  $("#lowStock").textContent = String(low.length).padStart(2, "0");
  $("#outOfStock").textContent = String(out.length).padStart(2, "0");
  $("#productsTrend").innerHTML = `↑ ${products.length > 6 ? "12" : "4"}% <em>from last month</em>`;

  const categoryTotals = [...new Set(products.map((product) => product.category))].slice(0, 5).map((category) => ({
    category,
    total: products.filter((product) => product.category === category).reduce((sum, product) => sum + product.stock, 0),
    reorder: products.filter((product) => product.category === category).reduce((sum, product) => sum + product.reorder, 0)
  }));
  const maximum = Math.max(...categoryTotals.map((item) => item.total), 1);
  $("#barChart").innerHTML = categoryTotals.map((item) => `
    <div class="bar-item">
      <div class="bar-columns"><i class="bar current" style="height:${Math.max(3, item.total / maximum * 100)}%"></i><i class="bar reorder" style="height:${Math.max(3, item.reorder / maximum * 100)}%"></i></div>
      <span>${item.category}</span>
    </div>`).join("");

  $("#recentProducts").innerHTML = products.slice(-4).reverse().map((product) => `
    <div class="recent-item">
      ${productSwatch(product)}
      <div class="product-details"><strong>${product.name}</strong><span>${product.sku}</span></div>
      <div class="recent-stock"><strong>${product.stock} units</strong><span>${product.category}</span></div>
    </div>`).join("");

  const alerts = [...low, ...out];
  $("#alertList").innerHTML = alerts.length ? alerts.slice(0, 4).map((product) => {
    const isOut = getStatus(product) === "Out of stock";
    return `<div class="alert-item ${isOut ? "out" : ""}">
      <span class="product-swatch">${isOut ? "×" : "!"}</span>
      <div class="alert-text"><strong>${product.name}</strong><span><b>${isOut ? "Out of stock" : `${product.stock} left`}</b> · Reorder at ${product.reorder} units</span></div>
      <button class="text-button adjust-button" data-product-id="${product.id}">${isOut ? "Restock" : "Adjust"} <span>→</span></button>
    </div>`;
  }).join("") : `<div class="no-alerts">All stocked up — no alerts right now.</div>`;
}

function renderInventory() {
  const query = $("#productSearch").value.trim().toLowerCase();
  const category = $("#categoryFilter").value;
  const status = $("#statusFilter").value;
  const matches = products.filter((product) => {
    const searchable = `${product.name} ${product.sku} ${product.category}`.toLowerCase();
    return searchable.includes(query) && (category === "all" || product.category === category) && (status === "all" || getStatus(product) === status);
  });
  $("#inventoryTable").innerHTML = matches.map((product) => {
    const itemStatus = getStatus(product);
    const short = itemStatus === "In stock" ? "in" : itemStatus === "Low stock" ? "low" : "out";
    return `<tr>
      <td class="product-cell"><div class="table-product">${productSwatch(product)}<span>${product.name}</span></div></td>
      <td>${product.category}</td><td class="sku">${product.sku}</td><td class="price">${formatMoney(product.price)}</td>
      <td>${product.stock} units</td><td><span class="status ${short}">${itemStatus}</span></td>
      <td><button class="row-menu" data-product-id="${product.id}" aria-label="Adjust ${product.name}">•••</button></td>
    </tr>`;
  }).join("") || `<tr><td colspan="7" class="empty-table">No products match these filters.</td></tr>`;
  $("#inventoryCount").textContent = `Showing ${matches.length} of ${products.length} products`;
}

function renderCategories() {
  const select = $("#categoryFilter");
  const selected = select.value;
  const categories = [...new Set(products.map((product) => product.category))].sort();
  select.innerHTML = `<option value="all">All categories</option>${categories.map((category) => `<option value="${category}">${category}</option>`).join("")}`;
  select.value = categories.includes(selected) ? selected : "all";
}

function renderAll() { renderDashboard(); renderCategories(); renderInventory(); }

function switchView(viewName) {
  $$(".view").forEach((view) => view.classList.remove("active"));
  $$(".nav-item[data-view]").forEach((item) => item.classList.remove("active"));
  $(`#${viewName}View`).classList.add("active");
  $(`.nav-item[data-view="${viewName}"]`)?.classList.add("active");
  const titles = { dashboard: ["OVERVIEW", "Good morning, Alex"], inventory: ["INVENTORY", "Product inventory"], orders: ["ORDERS", "Order management"], reports: ["REPORTS", "Inventory insights"], settings: ["SETTINGS", "Workspace settings"] };
  $(".page-heading p").textContent = titles[viewName][0];
  $("#pageTitle").textContent = titles[viewName][1];
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal() { $("#modalBackdrop").classList.add("open"); $("#modalBackdrop").setAttribute("aria-hidden", "false"); setTimeout(() => $("#productForm [name=name]").focus(), 150); }
function closeModal() { $("#modalBackdrop").classList.remove("open"); $("#modalBackdrop").setAttribute("aria-hidden", "true"); }
let toastTimer;
function showToast(message) { $("#toastText").textContent = message; $("#toast").classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2800); }

function restockProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  product.stock = Math.max(product.reorder * 2, 10);
  saveProducts(); renderAll(); showToast(`${product.name} restocked successfully`);
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest(".nav-item[data-view]");
  if (nav) switchView(nav.dataset.view);
  const viewButton = event.target.closest("[data-view-target]");
  if (viewButton) switchView(viewButton.dataset.viewTarget);
  if (event.target.closest("#openAddModal, .open-add")) openModal();
  if (event.target.closest("#closeModal, #cancelModal")) closeModal();
  if (event.target === $("#modalBackdrop")) closeModal();
  const adjust = event.target.closest(".adjust-button, .row-menu");
  if (adjust?.dataset.productId) restockProduct(Number(adjust.dataset.productId));
});

$("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#productSearch").addEventListener("input", renderInventory);
$("#categoryFilter").addEventListener("change", renderInventory);
$("#statusFilter").addEventListener("change", renderInventory);
$("#productForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.currentTarget));
  const colors = ["#e5f3f0", "#eeeafd", "#fff2dc", "#e8f3fb", "#ffebe8"];
  const icons = ["◈", "□", "◒", "△", "○"];
  const newProduct = { id: Date.now(), name: values.name.trim(), category: values.category.trim(), sku: values.sku.trim().toUpperCase(), price: Number(values.price), stock: Number(values.stock), reorder: Number(values.reorder), color: colors[products.length % colors.length], emoji: icons[products.length % icons.length] };
  products.push(newProduct); saveProducts(); renderAll(); closeModal(); event.currentTarget.reset(); showToast(`${newProduct.name} added to inventory`); switchView("inventory");
});

renderAll();
