function renderCart() {
  const state = getState(), items = state.cart;
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = items.reduce((sum, item) => sum + item.price * (item.discountPercentage || 0) / 100 * item.quantity, 0);
  const grandTotal = subtotal - discount;
  const past = state.cartView.pastCarts;
  return `<section><h1>Your Cart</h1>${items.length ? `<div class="panel">${items.map((item) => `<div class="row list-item"><img src="${escapeHTML(item.thumbnail)}" alt="${escapeHTML(item.title)}" style="width:70px;height:70px;object-fit:contain"><div class="grow"><strong>${escapeHTML(item.title)}</strong><p>${formatPrice(item.price)} each</p></div><button data-action="quantity-down" data-id="${item.id}">−</button><span>${item.quantity}</span><button data-action="quantity-up" data-id="${item.id}">+</button><button data-action="remove-cart" data-id="${item.id}">Remove</button></div>`).join("")}
    <p>Subtotal: ${formatPrice(subtotal)}</p><p>Discount: −${formatPrice(discount)}</p><h2>Grand total: ${formatPrice(grandTotal)}</h2><button data-action="checkout">Checkout</button><p id="checkout-message" role="status"></p></div>` : '<p class="empty">Your cart is empty. Visit the <a href="#/shop">shop</a> to add products.</p>'}
    <h2>Past carts</h2>${state.cartView.status === "loading" ? '<p class="loading">Loading past carts…</p>' : ""}
    ${state.cartView.error ? `<p class="error">${escapeHTML(state.cartView.error)}</p>` : ""}
    ${past.length ? past.map((cart) => `<article class="card list-item">Cart #${cart.id} · ${cart.totalProducts} products · ${formatPrice(cart.discountedTotal)}</article>`).join("") : '<p class="muted">Past carts will appear here when available.</p>'}
    ${state.cartView.receipt ? `<article class="panel"><h2>Checkout receipt</h2><p>Order #${state.cartView.receipt.id}</p><p>Total: ${formatPrice(state.cartView.receipt.discountedTotal)}</p></article>` : ""}</section>`;
}

function mountCart() {
  const userId = getState().auth.user?.id;
  if (userId && getState().cartView.status === "idle") {
    updateSlice("cartView", { status: "loading" });
    getUserCarts(userId).then((data) => updateSlice("cartView", { status: "success", pastCarts: data.carts || [] })).catch((error) => updateSlice("cartView", { status: "error", error: error.message }));
  }
  document.getElementById("app").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const id = Number(button.dataset.id);
    const item = getState().cart.find((product) => product.id === id);
    if (button.dataset.action === "quantity-down" && item) setState({ cart: item.quantity <= 1 ? getState().cart.filter((p) => p.id !== id) : getState().cart.map((p) => p.id === id ? { ...p, quantity: p.quantity - 1 } : p) });
    if (button.dataset.action === "quantity-up" && item) setState({ cart: getState().cart.map((p) => p.id === id ? { ...p, quantity: Math.min(p.quantity + 1, p.stock) } : p) });
    if (button.dataset.action === "remove-cart") setState({ cart: getState().cart.filter((p) => p.id !== id) });
    if (button.dataset.action === "checkout" && getState().cart.length) {
      button.disabled = true;
      try {
        const cart = getState().cart;
        const receipt = await addCart({ userId: getState().auth.user.id, products: cart.map(({ id, quantity }) => ({ id, quantity })) });
        updateSlice("cartView", { receipt });
        setState({ cart: [] });
      } catch (error) {
        const message = document.getElementById("checkout-message");
        if (message) message.textContent = error.message;
      } finally { button.disabled = false; }
    }
  });
}


// Make these functions available to the other classic JavaScript files.
window.renderCart = renderCart;
window.mountCart = mountCart;
