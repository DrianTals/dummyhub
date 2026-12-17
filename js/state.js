const initialState = {
  auth: { user: null, accessToken: null, refreshToken: null, returnTo: "#/" },
  route: { name: "dashboard", params: {} },
  cart: [],
  shop: { status: "idle", items: [], total: 0, page: 1, q: "", category: "", sortBy: "title", order: "asc", inStockOnly: false, error: null, categories: [] },
  product: { status: "idle", item: null, error: null, imageIndex: 0 },
  cartView: { status: "idle", pastCarts: [], receipt: null, error: null },
  recipes: { status: "idle", items: [], total: 0, page: 1, q: "", tag: "", mealType: "", sortBy: "name", order: "asc", difficulty: "", maxMinutes: 0, tags: [], error: null },
  recipe: { status: "idle", item: null, servings: 1, error: null },
  community: { status: "idle", items: [], total: 0, page: 1, q: "", tag: "", tags: [], error: null },
  post: { status: "idle", item: null, comments: [], author: null, error: null },
  people: { status: "idle", items: [], total: 0, page: 1, q: "", role: "", sortBy: "firstName", order: "asc", error: null },
  profile: { status: "idle", user: null, posts: [], todos: [], carts: [], error: null },
  tasks: { status: "idle", items: [], statusFilter: "all", error: null },
  dashboard: { status: "idle", quote: null, carts: [], todos: [], posts: [], error: null }
};

let state = initialState;
let renderCallback = () => {};

function getState() {
  return state;
}

function setRenderCallback(callback) {
  renderCallback = callback;
}

function setState(patch, shouldRender = true) {
  state = { ...state, ...patch };
  if (shouldRender) renderCallback();
}

function updateSlice(sliceName, patch, shouldRender = true) {
  state = { ...state, [sliceName]: { ...state[sliceName], ...patch } };
  if (shouldRender) renderCallback();
}

function setAuth(auth) {
  state = { ...state, auth: { ...state.auth, ...auth } };
  renderCallback();
}

function resetSession() {
  state = { ...state, auth: { user: null, accessToken: null, refreshToken: null, returnTo: "#/" }, cart: [] };
  renderCallback();
}


// Make these functions available to the other classic JavaScript files.
window.getState = getState;
window.setRenderCallback = setRenderCallback;
window.setState = setState;
window.updateSlice = updateSlice;
window.setAuth = setAuth;
window.resetSession = resetSession;
