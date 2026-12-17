function renderUserProfile() {
  const s = getState().profile, u = s.user;
  if (s.status === "loading") return "<section><h1>Profile</h1><p class='loading'>Loading profile…</p></section>";
  if (s.status === "error") return `<section><h1>Profile not found</h1><p class="error">${escapeHTML(s.error)}</p><a href="#/people">Back to people</a></section>`;
  if (!u) return '<section><h1>Profile</h1><p>Loading…</p></section>';
  return `<section><a href="#/people">← People</a><div class="panel row"><img class="person-image" src="${escapeHTML(u.image)}" alt="${escapeHTML(`${u.firstName} ${u.lastName}`)}"><div><h1>${escapeHTML(u.firstName)} ${escapeHTML(u.lastName)}</h1><p>${escapeHTML(u.email)}</p><p>${escapeHTML(u.company?.name || "Company not listed")}</p></div></div>
  <h2>Posts</h2>${s.posts.length ? s.posts.map((p) => `<article class="card list-item"><a href="#/community/${p.id}">${escapeHTML(p.title)}</a><p>${escapeHTML(p.body)}</p></article>`).join("") : '<p class="empty">No posts.</p>'}
  <h2>Todos</h2>${s.todos.length ? s.todos.map((t) => `<p class="list-item">${t.completed ? "✓" : "○"} ${escapeHTML(t.todo)}</p>`).join("") : '<p class="empty">No todos.</p>'}
  <h2>Carts</h2>${s.carts.length ? s.carts.map((c) => `<p class="list-item">Cart #${c.id} · ${c.totalProducts} items · ${formatPrice(c.discountedTotal)}</p>`).join("") : '<p class="empty">No carts.</p>'}</section>`;
}

function mountUserProfile({ id }) {
  updateSlice("profile", { status: "loading", user: null, posts: [], todos: [], carts: [], error: null });
  Promise.all([getUser(id), getUserPosts(id), getUserTodos(id), getUserCartsPublic(id)]).then(([user, posts, todos, carts]) => {
    updateSlice("profile", { status: "success", user, posts: posts.posts || [], todos: todos.todos || [], carts: carts.carts || [] });
  }).catch((error) => updateSlice("profile", { status: "error", error: error.message }));
}


// Make these functions available to the other classic JavaScript files.
window.renderUserProfile = renderUserProfile;
window.mountUserProfile = mountUserProfile;
