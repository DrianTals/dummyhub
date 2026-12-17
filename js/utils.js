function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function formatPrice(value = 0) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(value) || 0);
}

function debounce(callback, delay = 350) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => callback(...args), delay);
  };
}

function validateUsername(username) {
  return /^[a-zA-Z0-9_]{3,20}$/.test(username);
}

function validatePassword(password) {
  return typeof password === "string" && password.length >= 6;
}

function validateComment(comment) {
  return typeof comment === "string" && comment.trim().length >= 1 && comment.trim().length <= 280;
}

function validateTask(task) {
  return typeof task === "string" && task.trim().length >= 3 && task.trim().length <= 120;
}

function queryString(values = {}) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) params.set(key, String(value));
  });
  return params.toString();
}


window.escapeHTML = escapeHTML;
window.formatPrice = formatPrice;
window.debounce = debounce;
window.validateUsername = validateUsername;
window.validatePassword = validatePassword;
window.validateComment = validateComment;
window.validateTask = validateTask;
window.queryString = queryString;
