function renderRecipes() {
  const s = getState().recipes;
  const visible = s.items.filter((r) => !s.difficulty || r.difficulty === s.difficulty)
    .filter((r) => !s.maxMinutes || r.prepTimeMinutes + r.cookTimeMinutes <= s.maxMinutes);
  return `<section><h1>Recipes</h1><div class="panel grid-2">
    <div class="form-field"><label for="recipe-search">Search recipes</label><input id="recipe-search" value="${escapeHTML(s.q)}" placeholder="Search…"></div>
    <div class="form-field"><label for="recipe-tag">Tag</label><select id="recipe-tag"><option value="">All tags</option>${s.tags.map((tag) => `<option ${s.tag === tag ? "selected" : ""}>${escapeHTML(tag)}</option>`).join("")}</select></div>
    <div class="form-field"><label for="meal-type">Meal type</label><select id="meal-type"><option value="">All meal types</option>${["Breakfast","Lunch","Dinner","Snack","Dessert"].map((type) => `<option ${s.mealType === type ? "selected" : ""}>${type}</option>`).join("")}</select></div>
    <div class="form-field"><label for="difficulty">Difficulty</label><select id="difficulty"><option value="">All</option>${["Easy","Medium","Hard"].map((v) => `<option ${s.difficulty === v ? "selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="form-field"><label for="max-minutes">Ready in under (minutes, 0 = any)</label><input id="max-minutes" type="number" min="0" value="${s.maxMinutes}"></div>
    <div class="form-field"><label for="recipe-sort">Sort by</label><select id="recipe-sort">${["name","rating","caloriesPerServing"].map((v) => `<option ${s.sortBy === v ? "selected" : ""}>${v}</option>`).join("")}</select></div>
  </div>${s.status === "loading" ? '<p class="loading">Loading recipes…</p>' : ""}${s.status === "error" ? `<p class="error">${escapeHTML(s.error)}</p><button data-action="retry-recipes">Retry</button>` : ""}
  ${s.status === "success" ? (visible.length ? `<div class="grid" style="margin-top:1rem">${visible.map((r) => `<article class="card"><a href="#/recipes/${r.id}"><img class="recipe-image" src="${escapeHTML(r.image)}" alt="${escapeHTML(r.name)}"><h2>${escapeHTML(r.name)}</h2></a><p>⭐ ${r.rating} · ${r.difficulty} · ${r.prepTimeMinutes + r.cookTimeMinutes} min</p><p>${escapeHTML((r.tags || []).join(", "))}</p></article>`).join("")}</div>` : '<p class="empty">No recipes found.</p>') : ""}</section>`;
}

function mountRecipes() {
  const s = getState().recipes;
  if (s.status === "idle") loadRecipes();
  if (!s.tags.length) getRecipeTags().then((tags) => updateSlice("recipes", { tags })).catch(() => {});
  const app = document.getElementById("app");
  const search = debounce((q) => { updateSlice("recipes", { q, status: "idle" }); loadRecipes(); }, 350);
  app.addEventListener("input", (event) => {
    if (event.target.id === "recipe-search") search(event.target.value);
    if (event.target.id === "max-minutes") updateSlice("recipes", { maxMinutes: Number(event.target.value) });
  });
  app.addEventListener("change", (event) => {
    const map = { "recipe-tag": "tag", "meal-type": "mealType", difficulty: "difficulty", "recipe-sort": "sortBy" };
    if (map[event.target.id]) { updateSlice("recipes", { [map[event.target.id]]: event.target.value, status: "idle" }); loadRecipes(); }
  });
  app.addEventListener("click", (event) => { if (event.target.closest('[data-action="retry-recipes"]')) loadRecipes(); });
}

async function loadRecipes() {
  const s = getState().recipes;
  updateSlice("recipes", { status: "loading", error: null });
  try {
    const options = { limit: 30, sortBy: s.sortBy, order: "asc" };
    let result;
    if (s.q.trim()) result = await searchRecipes(s.q.trim(), options);
    else if (s.tag) result = await getRecipesByTag(s.tag, options);
    else if (s.mealType) result = await getRecipesByMealType(s.mealType, options);
    else result = await getRecipes(options);
    updateSlice("recipes", { status: "success", items: result.recipes || [], total: result.total || 0 });
  } catch (error) { updateSlice("recipes", { status: "error", error: error.message }); }
}


// Make these functions available to the other classic JavaScript files.
window.renderRecipes = renderRecipes;
window.mountRecipes = mountRecipes;
