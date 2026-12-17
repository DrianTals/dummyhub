// Main application entry point. This file uses ordinary JavaScript, not ES modules.

function initializeDummyHub() {
  setRenderCallback(renderCurrentRoute);

  async function restoreSession() {
    const accessToken = sessionStorage.getItem("dummyhub-access-token");
    const refreshToken = sessionStorage.getItem("dummyhub-refresh-token");
    if (!accessToken) return;

    setAuth({ accessToken, refreshToken });
    try {
      const user = await getMe();
      setAuth({ user });
    } catch (error) {
      sessionStorage.removeItem("dummyhub-access-token");
      sessionStorage.removeItem("dummyhub-refresh-token");
      setAuth({ user: null, accessToken: null, refreshToken: null });
      console.warn("Could not restore the previous session:", error.message);
    }
  }

  restoreSession().then(function () {
    startRouter();
    console.log("DummyHub is ready.");
  });
}

document.addEventListener("DOMContentLoaded", initializeDummyHub);
