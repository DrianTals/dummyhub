function renderRecipeDetail() {
  const s = getState().recipe, r = s.item;
  if (s.status === "loading") return "<section><h1>Recipe</h1><p class='loading'>Loading recipe…</p></section>";
  if (s.status === "error") return `<section><h1>Recipe not found</h1><p class="error">${escapeHTML(s.error)}</p><a href="#/recipes">Back to recipes</a></section>`;
  if (!r) return '<section><h1>Recipe</h1><p>Loading…</p></section>';
  return `<section><a href="#/recipes">← Recipes</a><h1>${escapeHTML(r.name)}</h1><div class="grid-2"><img class="recipe-image" style="height:300px" src="${escapeHTML(r.image)}" alt="${escapeHTML(r.name)}"><article class="panel"><p>Rating ${r.rating} · ${escapeHTML(r.difficulty)} · ${r.cookTimeMinutes + r.prepTimeMinutes} minutes</p><p>Calories per serving: ${r.caloriesPerServing}</p><div class="row"><button data-action="servings-down">−</button><span>Servings: ${s.servings}</span><button data-action="servings-up">+</button></div><p>Total calories: ${r.caloriesPerServing * s.servings}</p></article></div>
    <h2>Ingredients</h2><ul>${(r.ingredients || []).map((v) => `<li>${escapeHTML(v)}</li>`).join("")}</ul>
    <h2>Instructions</h2><ol>${(r.instructions || []).map((v) => `<li>${escapeHTML(v)}</li>`).join("")}</ol></section>`;
}

function mountRecipeDetail({ id }) {
  if (getState().recipe.item?.id === Number(id) && getState().recipe.status === "success") return;
  updateSlice("recipe", { status: "loading", item: null, servings: 1, error: null });
  getRecipe(id).then((item) => updateSlice("recipe", { status: "success", item })).catch((error) => updateSlice("recipe", { status: "error", error: error.message }));
  document.getElementById("app").addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    const servings = getState().recipe.servings;
    if (action === "servings-up") updateSlice("recipe", { servings: Math.min(20, servings + 1) });
    if (action === "servings-down") updateSlice("recipe", { servings: Math.max(1, servings - 1) });
  });
}


// Make these functions available to the other classic JavaScript files.
window.renderRecipeDetail = renderRecipeDetail;
window.mountRecipeDetail = mountRecipeDetail;
