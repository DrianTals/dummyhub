function renderShop() {
  const s = getState().shop;
  const cards = s.items.filter((p) => !s.inStockOnly || p.stock > 0).map((p) => `<article class="card">
    <a href="#/shop/${p.id}"><img class="product-image" src="${escapeHTML(p.thumbnail)}" alt="${escapeHTML(p.title)}"><h2>${escapeHTML(p.title)}</h2></a>
    <p class="price">${formatPrice(p.price * (1 - (p.discountPercentage || 0) / 100))}</p><p class="muted">Rating ${p.rating ?? "—"} · Stock ${p.stock ?? 0}</p>
    <button data-action="quick-add" data-id="${p.id}" ${p.stock < 1 ? "disabled" : ""}>Add to cart</button></article>`).join("");
  return `<section><h1>Shop</h1><div class="panel stack">
    <div class="grid-2"><div class="form-field"><label for="product-search">Search products</label><input id="product-search" value="${escapeHTML(s.q)}" placeholder="Search products…"></div>
    <div class="form-field"><label for="product-category">Category</label><select id="product-category"><option value="">All categories</option>${s.categories.map((c) => `<option value="${escapeHTML(c.slug || c)}" ${(s.category === (c.slug || c) ? "selected" : "")}>${escapeHTML(c.name || c)}</option>`).join("")}</select></div></div>
    <div class="row"><label><input id="stock-only" type="checkbox" style="width:auto" ${s.inStockOnly ? "checked" : ""}> In stock only</label><label>Sort <select id="product-sort"><option value="title">Title</option><option value="price">Price</option><option value="rating">Rating</option></select></label><select id="product-order" aria-label="Sort order"><option value="asc">Ascending</option><option value="desc">Descending</option></select></div>
  </div>
  ${s.status === "loading" ? '<p class="loading">Loading products…</p>' : ""}
  ${s.status === "error" ? `<p class="error">${escapeHTML(s.error)}</p><button data-action="retry-shop">Retry</button>` : ""}
  ${s.status === "success" ? (cards ? `<div class="grid" style="margin-top:1rem">${cards}</div>` : '<p class="empty">No products match your filters.</p>') : ""}
  <div class="pagination"><button data-action="prev-page" ${s.page <= 1 ? "disabled" : ""}>Previous</button><span>Page ${s.page} of ${Math.max(1, Math.ceil(s.total / 12))}</span><button data-action="next-page" ${s.page * 12 >= s.total ? "disabled" : ""}>Next</button></div>
  </section>`;
}

function mountShop() {
  const s = getState().shop;
  if (s.categories.length === 0) getProductCategories().then((categories) => updateSlice("shop", { categories })).catch(() => {});
  if (s.status === "idle") loadProducts();
  const app = document.getElementById("app");
  const searchHandler = debounce((value) => { updateSlice("shop", { q: value, page: 1, status: "idle" }); loadProducts(); }, 350);
  app.addEventListener("input", (event) => {
    if (event.target.id === "product-search") searchHandler(event.target.value);
    if (event.target.id === "stock-only") updateSlice("shop", { inStockOnly: event.target.checked });
  });
  app.addEventListener("change", (event) => {
    const id = event.target.id;
    if (id === "product-category") { updateSlice("shop", { category: event.target.value, page: 1, status: "idle" }); loadProducts(); }
    if (id === "product-sort" || id === "product-order") { updateSlice("shop", { [id === "product-sort" ? "sortBy" : "order"]: event.target.value, status: "idle" }); loadProducts(); }
  });
  app.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (button.dataset.action === "retry-shop") loadProducts();
    if (button.dataset.action === "prev-page" || button.dataset.action === "next-page") {
      const page = getState().shop.page + (button.dataset.action === "next-page" ? 1 : -1);
      updateSlice("shop", { page, status: "idle" }); loadProducts();
    }
    if (button.dataset.action === "quick-add") {
      const product = getState().shop.items.find((item) => item.id === Number(button.dataset.id));
      if (product) {
        const old = getState().cart.find((item) => item.id === product.id);
        setState({ cart: old ? getState().cart.map((item) => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item) : [...getState().cart, { ...product, quantity: 1 }] });
      }
    }
  });
}

async function loadProducts() {
  const s = getState().shop;
  updateSlice("shop", { status: "loading", error: null });
  try {
    const options = { limit: 12, skip: (s.page - 1) * 12, sortBy: s.sortBy, order: s.order };
    let result;
    if (s.category) result = await getProductsByCategory(s.category, options);
    else if (s.q.trim()) result = await searchProducts(s.q.trim(), options);
    else result = await getProducts(options);
    updateSlice("shop", { status: "success", items: result.products || [], total: result.total || 0 });
  } catch (error) { updateSlice("shop", { status: "error", error: error.message }); }
}


// Make these functions available to the other classic JavaScript files.
window.renderShop = renderShop;
window.mountShop = mountShop;
