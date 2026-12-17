function renderDashboard() {
  const data = getState().dashboard;
  if (data.status === "loading") return '<section><h1>Dashboard</h1><p class="loading">Loading your dashboard…</p></section>';
  if (data.status === "error") return `<section><h1>Dashboard</h1><p class="error">${escapeHTML(data.error)}</p><button data-action="retry-dashboard">Retry</button></section>`;
  if (data.status !== "success") return '<section><h1>Dashboard</h1><p>Preparing your dashboard…</p></section>';
  const cartTotal = data.carts.reduce((sum, cart) => sum + (cart.total || 0), 0);
  const done = data.todos.filter((todo) => todo.completed).length;
  return `<section><h1>Dashboard</h1>
    <article class="panel"><h2>Quote of the moment</h2><blockquote>${escapeHTML(data.quote?.quote || "No quote available")}</blockquote><p class="muted">— ${escapeHTML(data.quote?.author || "Unknown")}</p><button data-action="new-quote">New quote</button></article>
    <div class="grid" style="margin-top:1rem">
      <article class="card"><h2>Past carts</h2><p class="price">${data.carts.length}</p><p class="muted">Recorded carts</p></article>
      <article class="card"><h2>Cart total</h2><p class="price">${formatPrice(cartTotal)}</p><p class="muted">Combined historical total</p></article>
      <article class="card"><h2>Tasks</h2><p class="price">${done} / ${data.todos.length}</p><p class="muted">Completed tasks</p></article>
      <article class="card"><h2>Posts</h2><p class="price">${data.posts.length}</p><p class="muted">Your posts</p></article>
    </div></section>`;
}

function mountDashboard() {
  const current = getState().dashboard;
  if (current.status === "loading" || current.status === "success") return;
  loadDashboard();
  document.getElementById("app").addEventListener("click", async (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "retry-dashboard") loadDashboard();
    if (action === "new-quote") {
      try { const quote = await getRandomQuote(); updateSlice("dashboard", { quote }); }
      catch (error) { updateSlice("dashboard", { error: error.message }); }
    }
  }, { once: true });
}

async function loadDashboard() {
  updateSlice("dashboard", { status: "loading", error: null });
  const userId = getState().auth.user?.id;
  try {
    const [quote, cartsData, todosData, postsData] = await Promise.all([
      getRandomQuote(), getUserCarts(userId), getTodos(userId), getUserPostsAuth(userId)
    ]);
    updateSlice("dashboard", { status: "success", quote, carts: cartsData.carts || [], todos: todosData.todos || [], posts: postsData.posts || [] });
  } catch (error) { updateSlice("dashboard", { status: "error", error: error.message }); }
}


// Make these functions available to the other classic JavaScript files.
window.renderDashboard = renderDashboard;
window.mountDashboard = mountDashboard;
