const routes = [
  { pattern: /^\/login$/, name: "login", render: renderLogin, mount: mountLogin, guestsOnly: true },
  { pattern: /^\/$/, name: "dashboard", render: renderDashboard, mount: mountDashboard, protected: true },
  { pattern: /^\/shop$/, name: "shop", render: renderShop, mount: mountShop },
  { pattern: /^\/shop\/(\d+)$/, name: "product-detail", render: renderProductDetail, mount: mountProductDetail, param: "id" },
  { pattern: /^\/cart$/, name: "cart", render: renderCart, mount: mountCart, protected: true },
  { pattern: /^\/recipes$/, name: "recipes", render: renderRecipes, mount: mountRecipes },
  { pattern: /^\/recipes\/(\d+)$/, name: "recipe-detail", render: renderRecipeDetail, mount: mountRecipeDetail, param: "id" },
  { pattern: /^\/community$/, name: "community", render: renderCommunity, mount: mountCommunity },
  { pattern: /^\/community\/(\d+)$/, name: "post-detail", render: renderPostDetail, mount: mountPostDetail, param: "id" },
  { pattern: /^\/people$/, name: "people", render: renderPeople, mount: mountPeople },
  { pattern: /^\/people\/(\d+)$/, name: "user-profile", render: renderUserProfile, mount: mountUserProfile, param: "id" },
  { pattern: /^\/tasks$/, name: "tasks", render: renderTasks, mount: mountTasks, protected: true }
];

let currentMountKey = "";

function parseRoute() {
  const raw = location.hash.slice(1) || "/";
  const [path, query = ""] = raw.split("?");
  const route = routes.map((item) => ({ item, match: path.match(item.pattern) })).find((entry) => entry.match);
  if (!route) return { name: "not-found", params: {}, query: new URLSearchParams(query), render: renderNotFound, mount: () => {} };
  const params = route.item.param ? { [route.item.param]: route.match[1] } : {};
  return { ...route.item, params, query: new URLSearchParams(query) };
}

function renderCurrentRoute() {
  const route = parseRoute();
  const auth = getState().auth;
  if (route.protected && !auth.accessToken) {
    setState({ auth: { ...auth, returnTo: location.hash || "#/" } }, false);
    location.hash = "#/login";
    return;
  }
  if (route.guestsOnly && auth.accessToken) {
    location.hash = auth.returnTo || "#/";
    return;
  }

  setState({ route: { name: route.name, params: route.params } }, false);
  document.querySelectorAll("nav a").forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${location.hash.slice(1) || "/"}` ||
      (route.name === "dashboard" && link.getAttribute("href") === "#/") ||
      (route.name.startsWith("product") && link.getAttribute("href") === "#/shop"));
  });

  const app = document.getElementById("app");
  app.innerHTML = route.render();
  updateHeader();
  const mountKey = `${route.name}:${JSON.stringify(route.params)}`;
  if (mountKey !== currentMountKey) {
    currentMountKey = mountKey;
    route.mount(route.params);
  }
}

function updateHeader() {
  const state = getState();
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cart-count").textContent = String(count);
  const userArea = document.getElementById("user-area");
  userArea.innerHTML = state.auth.user
    ? `<span>${state.auth.user.firstName || state.auth.user.username}</span><button type="button" data-action="logout">Logout</button>`
    : '<a href="#/login">Login</a>';
}

function startRouter() {
  window.addEventListener("hashchange", () => {
    currentMountKey = "";
    renderCurrentRoute();
  });
  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="logout"]');
    if (button) {
      resetSession();
      location.hash = "#/login";
    }
  });
  if (!location.hash) location.hash = "#/";
  renderCurrentRoute();
}


// Make these functions available to the other classic JavaScript files.
window.parseRoute = parseRoute;
window.renderCurrentRoute = renderCurrentRoute;
window.updateHeader = updateHeader;
window.startRouter = startRouter;
