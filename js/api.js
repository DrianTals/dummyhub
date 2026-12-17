const BASE = "https://dummyjson.com";

async function request(path, { method = "GET", body, auth = false, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  const accessToken = token || getState().auth.accessToken;
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const url = `${BASE}${auth ? "/auth" : ""}${path}`;
  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

const login = (username, password) =>
  request("/auth/login", { method: "POST", body: { username, password, expiresInMins: 30 } });
const getMe = () => request("/auth/me", { auth: true });
const getProducts = ({ limit = 12, skip = 0, select = "id,title,price,discountPercentage,rating,stock,thumbnail,category,brand" } = {}) =>
  request(`/products?${new URLSearchParams({ limit, skip, select })}`);
const searchProducts = (q, options = {}) => request(`/products/search?${new URLSearchParams({ q, ...options })}`);
const getProductCategories = () => request("/products/categories");
const getProductsByCategory = (slug, options = {}) => request(`/products/category/${encodeURIComponent(slug)}?${new URLSearchParams(options)}`);
const getProduct = (id) => request(`/products/${encodeURIComponent(id)}`);
const getUserCarts = (id) => request(`/carts/user/${encodeURIComponent(id)}`, { auth: true });
const addCart = (body) => request("/carts/add", { method: "POST", body });
const getRecipes = (options = {}) => request(`/recipes?${new URLSearchParams(options)}`);
const searchRecipes = (q, options = {}) => request(`/recipes/search?${new URLSearchParams({ q, ...options })}`);
const getRecipeTags = () => request("/recipes/tags");
const getRecipesByTag = (tag, options = {}) => request(`/recipes/tag/${encodeURIComponent(tag)}?${new URLSearchParams(options)}`);
const getRecipesByMealType = (type, options = {}) => request(`/recipes/meal-type/${encodeURIComponent(type)}?${new URLSearchParams(options)}`);
const getRecipe = (id) => request(`/recipes/${encodeURIComponent(id)}`);
const getPosts = (options = {}) => request(`/posts?${new URLSearchParams(options)}`);
const searchPosts = (q, options = {}) => request(`/posts/search?${new URLSearchParams({ q, ...options })}`);
const getPostTags = () => request("/posts/tag-list");
const getPostsByTag = (tag, options = {}) => request(`/posts/tag/${encodeURIComponent(tag)}?${new URLSearchParams(options)}`);
const getPost = (id) => request(`/posts/${encodeURIComponent(id)}`);
const getPostComments = (id) => request(`/posts/${encodeURIComponent(id)}/comments`);
const addComment = (body) => request("/comments/add", { method: "POST", body });
const getUsers = (options = {}) => request(`/users?${new URLSearchParams(options)}`);
const searchUsers = (q, options = {}) => request(`/users/search?${new URLSearchParams({ q, ...options })}`);
const filterUsers = (key, value, options = {}) => request(`/users/filter?${new URLSearchParams({ key, value, ...options })}`);
const getUser = (id) => request(`/users/${encodeURIComponent(id)}`);
const getUserPosts = (id) => request(`/users/${encodeURIComponent(id)}/posts`);
const getUserTodos = (id) => request(`/users/${encodeURIComponent(id)}/todos`);
const getUserCartsPublic = (id) => request(`/users/${encodeURIComponent(id)}/carts`);
const getTodos = (id) => request(`/users/${encodeURIComponent(id)}/todos`, { auth: true });
const addTodo = (body) => request("/todos/add", { method: "POST", body, auth: true });
const updateTodo = (id, body) => request(`/todos/${encodeURIComponent(id)}`, { method: "PUT", body, auth: true });
const deleteTodo = (id) => request(`/todos/${encodeURIComponent(id)}`, { method: "DELETE", auth: true });
const getRandomQuote = () => request("/quotes/random");
const getUserPostsAuth = (id) => request(`/users/${encodeURIComponent(id)}/posts`, { auth: true });


// Make these functions available to the other classic JavaScript files.
window.request = request;
window.login = login;
window.getMe = getMe;
window.getProducts = getProducts;
window.searchProducts = searchProducts;
window.getProductCategories = getProductCategories;
window.getProductsByCategory = getProductsByCategory;
window.getProduct = getProduct;
window.getUserCarts = getUserCarts;
window.addCart = addCart;
window.getRecipes = getRecipes;
window.searchRecipes = searchRecipes;
window.getRecipeTags = getRecipeTags;
window.getRecipesByTag = getRecipesByTag;
window.getRecipesByMealType = getRecipesByMealType;
window.getRecipe = getRecipe;
window.getPosts = getPosts;
window.searchPosts = searchPosts;
window.getPostTags = getPostTags;
window.getPostsByTag = getPostsByTag;
window.getPost = getPost;
window.getPostComments = getPostComments;
window.addComment = addComment;
window.getUsers = getUsers;
window.searchUsers = searchUsers;
window.filterUsers = filterUsers;
window.getUser = getUser;
window.getUserPosts = getUserPosts;
window.getUserTodos = getUserTodos;
window.getUserCartsPublic = getUserCartsPublic;
window.getTodos = getTodos;
window.addTodo = addTodo;
window.updateTodo = updateTodo;
window.deleteTodo = deleteTodo;
window.getRandomQuote = getRandomQuote;
window.getUserPostsAuth = getUserPostsAuth;
