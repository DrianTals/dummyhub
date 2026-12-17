function renderLogin() {
  return `<section class="panel" style="max-width:520px;margin:auto">
    <h1>Login to DummyHub</h1><p class="muted">Use a DummyJSON user's username and password.</p>
    <form id="login-form" novalidate>
      <div class="form-field"><label for="username">Username</label><input id="username" name="username" autocomplete="username" required><small id="username-error" class="error"></small></div>
      <div class="form-field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required><small id="password-error" class="error"></small></div>
      <p id="login-error" class="error" role="alert"></p><button id="login-button" type="submit">Login</button>
    </form>
    <p class="muted">Example account: <code>emilys</code> / <code>emilyspass</code></p>
  </section>`;
}

function mountLogin() {
  const form = document.getElementById("login-form");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const username = form.elements.username.value.trim();
    const password = form.elements.password.value;
    document.getElementById("username-error").textContent = validateUsername(username) ? "" : "Use 3–20 letters, numbers, or underscores.";
    document.getElementById("password-error").textContent = validatePassword(password) ? "" : "Password must be at least 6 characters.";
    if (!validateUsername(username) || !validatePassword(password)) return;
    const button = document.getElementById("login-button");
    button.disabled = true;
    button.textContent = "Signing in…";
    document.getElementById("login-error").textContent = "";
    try {
      const result = await login(username, password);
      sessionStorage.setItem("dummyhub-access-token", result.accessToken);
      sessionStorage.setItem("dummyhub-refresh-token", result.refreshToken || "");
      setAuth({ user: result, accessToken: result.accessToken, refreshToken: result.refreshToken || "" });
      const user = await getMe();
      setAuth({ user });
      location.hash = getState().auth.returnTo || "#/";
    } catch (error) {
      document.getElementById("login-error").textContent = error.message;
      form.elements.password.value = "";
      button.disabled = false;
      button.textContent = "Login";
    }
  });
}


// Make these functions available to the other classic JavaScript files.
window.renderLogin = renderLogin;
window.mountLogin = mountLogin;
