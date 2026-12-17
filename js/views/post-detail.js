function renderPostDetail() {
  const s = getState().post, p = s.item;
  if (s.status === "loading") return "<section><h1>Post</h1><p class='loading'>Loading post…</p></section>";
  if (s.status === "error") return `<section><h1>Post not found</h1><p class="error">${escapeHTML(s.error)}</p><a href="#/community">Back to community</a></section>`;
  if (!p) return '<section><h1>Post</h1><p>Loading…</p></section>';
  const loggedIn = Boolean(getState().auth.user);
  return `<section><a href="#/community">← Community</a><article class="panel"><h1>${escapeHTML(p.title)}</h1><p>${escapeHTML(p.body)}</p><p class="muted">By ${escapeHTML(s.author ? `${s.author.firstName} ${s.author.lastName}` : `User ${p.userId}`)}</p></article>
    <h2>Comments (${s.comments.length})</h2>${s.comments.length ? s.comments.map((c) => `<article class="card list-item"><strong>${escapeHTML(c.user?.username || c.user?.fullName || "User")}</strong><p>${escapeHTML(c.body)}</p></article>`).join("") : '<p class="empty">No comments yet.</p>'}
    ${loggedIn ? `<form id="comment-form" class="panel"><div class="form-field"><label for="comment-body">Add a comment (1–280 characters)</label><textarea id="comment-body" required maxlength="280"></textarea></div><p id="comment-error" class="error"></p><button type="submit">Post comment</button></form>` : '<p><a href="#/login">Log in</a> to comment.</p>'}</section>`;
}

function mountPostDetail({ id }) {
  updateSlice("post", { status: "loading", item: null, comments: [], author: null, error: null });
  Promise.all([getPost(id), getPostComments(id)]).then(async ([item, commentData]) => {
    const author = await getUser(item.userId);
    updateSlice("post", { status: "success", item, comments: commentData.comments || [], author });
  }).catch((error) => updateSlice("post", { status: "error", error: error.message }));
  document.getElementById("app").addEventListener("submit", async (event) => {
    if (event.target.id !== "comment-form") return;
    event.preventDefault();
    const body = document.getElementById("comment-body").value;
    if (!validateComment(body)) { document.getElementById("comment-error").textContent = "Enter 1–280 non-space characters."; return; }
    try {
      const result = await addComment({ body: body.trim(), postId: Number(id), userId: getState().auth.user.id });
      updateSlice("post", { comments: [...getState().post.comments, result] });
    } catch (error) { document.getElementById("comment-error").textContent = error.message; }
  });
}


// Make these functions available to the other classic JavaScript files.
window.renderPostDetail = renderPostDetail;
window.mountPostDetail = mountPostDetail;
