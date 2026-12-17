function renderPeople() {
  const s = getState().people;
  return `<section><h1>People</h1><div class="panel grid-2"><div class="form-field"><label for="people-search">Search people</label><input id="people-search" value="${escapeHTML(s.q)}" placeholder="Name…"></div>
  <div class="form-field"><label for="people-role">Role</label><select id="people-role"><option value="">All roles</option>${["admin","moderator","user"].map((r) => `<option ${s.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
  <div class="form-field"><label for="people-sort">Sort by</label><select id="people-sort">${["firstName","lastName","age"].map((v) => `<option ${s.sortBy === v ? "selected" : ""}>${v}</option>`).join("")}</select></div></div>
  ${s.status === "loading" ? '<p class="loading">Loading people…</p>' : ""}${s.status === "error" ? `<p class="error">${escapeHTML(s.error)}</p><button data-action="retry-people">Retry</button>` : ""}
  ${s.status === "success" ? (s.items.length ? `<div class="grid" style="margin-top:1rem">${s.items.map((u) => `<article class="card"><div class="row"><img class="person-image" src="${escapeHTML(u.image)}" alt="${escapeHTML(`${u.firstName} ${u.lastName}`)}"><div><h2><a href="#/people/${u.id}">${escapeHTML(u.firstName)} ${escapeHTML(u.lastName)}</a></h2><p>${escapeHTML(u.role || "user")}</p></div></div><p>${escapeHTML(u.company?.name || "Company not listed")}</p></article>`).join("")}</div>` : '<p class="empty">No users found.</p>') : ""}</section>`;
}

function mountPeople() {
  if (getState().people.status === "idle") loadPeople();
  const app = document.getElementById("app");
  const search = debounce((q) => { updateSlice("people", { q, status: "idle" }); loadPeople(); }, 350);
  app.addEventListener("input", (event) => { if (event.target.id === "people-search") search(event.target.value); });
  app.addEventListener("change", (event) => {
    if (event.target.id === "people-role") { updateSlice("people", { role: event.target.value, status: "idle" }); loadPeople(); }
    if (event.target.id === "people-sort") { updateSlice("people", { sortBy: event.target.value, status: "idle" }); loadPeople(); }
  });
  app.addEventListener("click", (event) => { if (event.target.closest('[data-action="retry-people"]')) loadPeople(); });
}

async function loadPeople() {
  const s = getState().people;
  updateSlice("people", { status: "loading", error: null });
  try {
    const options = { limit: 30, sortBy: s.sortBy, order: "asc" };
    let result;
    if (s.q.trim()) result = await searchUsers(s.q.trim(), options);
    else if (s.role) result = await filterUsers("role", s.role, options);
    else result = await getUsers(options);
    updateSlice("people", { status: "success", items: result.users || [], total: result.total || 0 });
  } catch (error) { updateSlice("people", { status: "error", error: error.message }); }
}


// Make these functions available to the other classic JavaScript files.
window.renderPeople = renderPeople;
window.mountPeople = mountPeople;
