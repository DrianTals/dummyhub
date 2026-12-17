function renderCommunity() {
  const s = getState().community;
  return `<section><h1>Community</h1><div class="panel grid-2">
    <div class="form-field"><label for="post-search">Search posts</label><input id="post-search" value="${escapeHTML(s.q)}" placeholder="Search posts…"></div>
    <div class="form-field"><label for="post-tag">Filter by tag</label><select id="post-tag"><option value="">All tags</option>${s.tags.map((tag) => `<option ${s.tag === tag ? "selected" : ""}>${escapeHTML(tag)}</option>`).join("")}</select></div>
  </div>${s.status === "loading" ? '<p class="loading">Loading posts…</p>' : ""}${s.status === "error" ? `<p class="error">${escapeHTML(s.error)}</p><button data-action="retry-posts">Retry</button>` : ""}
  ${s.status === "success" ? (s.items.length ? `<div class="stack" style="margin-top:1rem">${s.items.map((p) => `<article class="card"><h2><a href="#/community/${p.id}">${escapeHTML(p.title)}</a></h2><p>${escapeHTML(p.body)}</p><p class="muted">Tags: ${escapeHTML((p.tags || []).join(", "))}</p><div class="row"><button data-action="like" data-id="${p.id}">👍 ${p.reactions?.likes || 0}</button><button data-action="dislike" data-id="${p.id}">👎 ${p.reactions?.dislikes || 0}</button><a href="#/community/${p.id}">Read comments</a></div></article>`).join("")}</div><button data-action="load-more" style="margin-top:1rem">Load more</button>` : '<p class="empty">No posts found.</p>') : ""}</section>`;
}

function mountCommunity() {
  const s = getState().community;
  if (!s.tags.length) getPostTags().then((tags) => updateSlice("community", { tags })).catch(() => {});
  if (s.status === "idle") loadPosts(false);
  const app = document.getElementById("app");
  const search = debounce((q) => { updateSlice("community", { q, page: 1, items: [], status: "idle" }); loadPosts(false); }, 350);
  app.addEventListener("input", (event) => { if (event.target.id === "post-search") search(event.target.value); });
  app.addEventListener("change", (event) => { if (event.target.id === "post-tag") { updateSlice("community", { tag: event.target.value, page: 1, items: [], status: "idle" }); loadPosts(false); } });
  app.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (button.dataset.action === "retry-posts") loadPosts(false);
    if (button.dataset.action === "load-more") { updateSlice("community", { page: getState().community.page + 1 }); loadPosts(true); }
    if (button.dataset.action === "like" || button.dataset.action === "dislike") {
      const id = Number(button.dataset.id);
      updateSlice("community", { items: getState().community.items.map((p) => p.id === id ? { ...p, reactions: { ...p.reactions, [button.dataset.action === "like" ? "likes" : "dislikes"]: (p.reactions?.[button.dataset.action === "like" ? "likes" : "dislikes"] || 0) + 1 } } : p) });
    }
  });
}

async function loadPosts(append) {
  const s = getState().community;
  updateSlice("community", { status: "loading", error: null });
  try {
    const options = { limit: 10, skip: (s.page - 1) * 10 };
    let result;
    if (s.q.trim()) result = await searchPosts(s.q.trim(), options);
    else if (s.tag) result = await getPostsByTag(s.tag, options);
    else result = await getPosts(options);
    updateSlice("community", { status: "success", total: result.total || 0, items: append ? [...s.items, ...(result.posts || [])] : (result.posts || []) });
  } catch (error) { updateSlice("community", { status: "error", error: error.message }); }
}


// Make these functions available to the other classic JavaScript files.
window.renderCommunity = renderCommunity;
window.mountCommunity = mountCommunity;
