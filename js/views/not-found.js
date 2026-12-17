function renderNotFound() {
  return `<section class="panel"><h1>Page not found</h1><p>The route <code>${escapeHTML(location.hash || "#/")}</code> does not exist.</p><a class="button" href="#/">Back to Dashboard</a></section>`;
}


// Make these functions available to the other classic JavaScript files.
window.renderNotFound = renderNotFound;
