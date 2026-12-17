function renderProductDetail() {
  const s = getState().product;
  if (s.status === "loading") return "<section><h1>Product details</h1><p class='loading'>Loading product…</p></section>";
  if (s.status === "error") return `<section><h1>Product not found</h1><p class="error">${escapeHTML(s.error)}</p><a href="#/shop">Back to shop</a></section>`;
  const p = s.item;
  if (!p) return '<section><h1>Product details</h1><p>Loading…</p></section>';
  const images = p.images?.length ? p.images : [p.thumbnail];
  const price = p.price * (1 - (p.discountPercentage || 0) / 100);
  return `<section><a href="#/shop">← Back to shop</a><div class="grid-2" style="margin-top:1rem"><article class="panel">
    <img class="product-image" style="height:320px" src="${escapeHTML(images[s.imageIndex] || images[0])}" alt="${escapeHTML(p.title)}">
    <div class="row">${images.map((img, i) => `<button data-action="gallery-image" data-index="${i}" aria-label="Show image ${i + 1}">${i + 1}</button>`).join("")}</div>
  </article><article class="panel"><h1>${escapeHTML(p.title)}</h1><p>${escapeHTML(p.description)}</p><p class="price">${formatPrice(price)} <span class="old-price">${formatPrice(p.price)}</span></p>
    <p>Brand: ${escapeHTML(p.brand || "—")}</p><p>Rating: ${p.rating} · Stock: ${p.stock}</p>
    <div class="form-field"><label for="product-quantity">Quantity (minimum ${p.minimumOrderQuantity || 1})</label><input id="product-quantity" type="number" min="${p.minimumOrderQuantity || 1}" max="${p.stock}" value="${p.minimumOrderQuantity || 1}"></div>
    <button data-action="add-detail-cart" ${p.stock < 1 ? "disabled" : ""}>Add to cart</button></article></div>
    <h2>Reviews</h2>${(p.reviews || []).length ? p.reviews.map((r) => `<article class="card list-item"><strong>${escapeHTML(r.reviewerName)}</strong> · ${r.rating}/5<p>${escapeHTML(r.comment)}</p></article>`).join("") : '<p class="empty">No reviews available.</p>'}</section>`;
}

function mountProductDetail({ id }) {
  const cached = getState().product;
  if (cached.item?.id === Number(id) && cached.status === "success") return;
  updateSlice("product", { status: "loading", item: null, error: null, imageIndex: 0 });
  getProduct(id).then((item) => updateSlice("product", { status: "success", item })).catch((error) => updateSlice("product", { status: "error", error: error.message }));
  document.getElementById("app").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (button.dataset.action === "gallery-image") updateSlice("product", { imageIndex: Number(button.dataset.index) });
    if (button.dataset.action === "add-detail-cart") {
      const p = getState().product.item;
      const input = document.getElementById("product-quantity");
      const quantity = Number(input.value);
      if (!p || !Number.isInteger(quantity) || quantity < (p.minimumOrderQuantity || 1) || quantity > p.stock) return;
      const old = getState().cart.find((item) => item.id === p.id);
      setState({ cart: old ? getState().cart.map((item) => item.id === p.id ? { ...item, quantity: Math.min(item.quantity + quantity, p.stock) } : item) : [...getState().cart, { ...p, quantity }] });
    }
  });
}


// Make these functions available to the other classic JavaScript files.
window.renderProductDetail = renderProductDetail;
window.mountProductDetail = mountProductDetail;
