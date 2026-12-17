function renderTasks() {
  const s = getState().tasks;
  const items = s.items.filter((task) => s.statusFilter === "all" || (s.statusFilter === "active" ? !task.completed : task.completed));
  const remaining = s.items.filter((task) => !task.completed).length;
  return `<section><h1>My Tasks</h1><form id="task-form" class="panel"><div class="form-field"><label for="new-task">New task (3–120 characters)</label><input id="new-task" maxlength="120" required></div><p id="task-error" class="error"></p><button type="submit">Add task</button></form>
  <div class="row" style="margin-top:1rem"><button data-action="filter-tasks" data-filter="all">All</button><button data-action="filter-tasks" data-filter="active">Active</button><button data-action="filter-tasks" data-filter="completed">Completed</button><span class="muted">${remaining} items left</span></div>
  ${s.status === "loading" ? '<p class="loading">Loading tasks…</p>' : ""}${s.status === "error" ? `<p class="error">${escapeHTML(s.error)}</p><button data-action="retry-tasks">Retry</button>` : ""}
  ${s.status === "success" ? (items.length ? `<div class="panel" style="margin-top:1rem">${items.map((task) => `<div class="row list-item"><label class="grow"><input type="checkbox" style="width:auto" data-action="toggle-task" data-id="${task.id}" ${task.completed ? "checked" : ""}> ${escapeHTML(task.todo)}</label><button data-action="delete-task" data-id="${task.id}">Delete</button></div>`).join("")}</div>` : '<p class="empty">No tasks in this filter.</p>') : ""}</section>`;
}

function mountTasks() {
  if (getState().tasks.status === "idle") loadTasks();
  const app = document.getElementById("app");
  app.addEventListener("submit", async (event) => {
    if (event.target.id !== "task-form") return;
    event.preventDefault();
    const input = document.getElementById("new-task");
    const todo = input.value.trim();
    if (!validateTask(todo)) { document.getElementById("task-error").textContent = "Task must be 3–120 characters."; return; }
    try {
      const result = await addTodo({ todo, completed: false, userId: getState().auth.user.id });
      updateSlice("tasks", { items: [...getState().tasks.items, { ...result, localOnly: true }] });
      input.value = "";
    } catch (error) { document.getElementById("task-error").textContent = error.message; }
  });
  app.addEventListener("change", async (event) => {
    if (event.target.dataset.action !== "toggle-task") return;
    const id = Number(event.target.dataset.id);
    const task = getState().tasks.items.find((item) => item.id === id);
    if (!task) return;
    try {
      const updated = task.localOnly ? { ...task, completed: event.target.checked } : await updateTodo(id, { completed: event.target.checked });
      updateSlice("tasks", { items: getState().tasks.items.map((item) => item.id === id ? { ...item, ...updated, completed: event.target.checked } : item) });
    } catch (error) { document.getElementById("task-error").textContent = error.message; }
  });
  app.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (button.dataset.action === "filter-tasks") updateSlice("tasks", { statusFilter: button.dataset.filter });
    if (button.dataset.action === "retry-tasks") loadTasks();
    if (button.dataset.action === "delete-task") {
      const id = Number(button.dataset.id), task = getState().tasks.items.find((item) => item.id === id);
      if (!task) return;
      try {
        if (task.localOnly) updateSlice("tasks", { items: getState().tasks.items.filter((item) => item.id !== id) });
        else {
          const result = await deleteTodo(id);
          if (result.isDeleted) updateSlice("tasks", { items: getState().tasks.items.filter((item) => item.id !== id) });
        }
      } catch (error) { document.getElementById("task-error").textContent = error.message; }
    }
  });
}

async function loadTasks() {
  updateSlice("tasks", { status: "loading", error: null });
  try {
    const result = await getTodos(getState().auth.user.id);
    updateSlice("tasks", { status: "success", items: result.todos || [] });
  } catch (error) { updateSlice("tasks", { status: "error", error: error.message }); }
}


// Make these functions available to the other classic JavaScript files.
window.renderTasks = renderTasks;
window.mountTasks = mountTasks;
