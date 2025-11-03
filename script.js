const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const filters = document.querySelectorAll(".filters button");
const themeToggle = document.getElementById("theme-toggle");

let todos = JSON.parse(localStorage.getItem("todos")) || []; // each todo: { id, text, completed }
let filter = "all";

// Save to localStorage
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

// Helper: find index by id
function findIndexById(id) {
  return todos.findIndex((t) => t.id === id);
}

// Reorder helper
function moveItem(fromIndex, toIndex) {
  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;
  const [item] = todos.splice(fromIndex, 1);
  todos.splice(toIndex, 0, item);
}

// Render all todos
function renderTodos() {
  list.innerHTML = "";

  const filtered = todos.filter((todo) =>
    filter === "all"
      ? true
      : filter === "active"
      ? !todo.completed
      : todo.completed
  );

  filtered.forEach((todo) => {
    const li = document.createElement("li");
    li.className = todo.completed ? "completed" : "";
    li.draggable = true;
    li.dataset.id = todo.id;

    // Title / editable text
    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.text;
    span.title = "Double-click to edit";
    span.addEventListener("dblclick", () => startEdit(todo.id, span));

    // Actions container
    const actions = document.createElement("div");
    actions.className = "actions";

    const doneBtn = document.createElement("button");
    doneBtn.textContent = "✓";
    doneBtn.title = "Toggle complete";
    doneBtn.addEventListener("click", () => toggleComplete(todo.id));

    const editBtn = document.createElement("button");
    editBtn.textContent = "✎";
    editBtn.title = "Edit";
    editBtn.addEventListener("click", () => startEdit(todo.id, span));

    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑";
    delBtn.title = "Delete";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    actions.append(doneBtn, editBtn, delBtn);
    li.append(span, actions);
    list.appendChild(li);

    // Drag & drop events
    li.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", todo.id);
      li.classList.add("dragging");
    });
    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });
    li.addEventListener("dragover", (e) => {
      e.preventDefault();
      li.classList.add("drag-over");
    });
    li.addEventListener("dragleave", () => {
      li.classList.remove("drag-over");
    });
    li.addEventListener("drop", (e) => {
      e.preventDefault();
      li.classList.remove("drag-over");
      const draggedId = e.dataTransfer.getData("text/plain");
      const targetId = li.dataset.id;
      const fromIndex = findIndexById(draggedId);
      const toIndex = findIndexById(targetId);
      moveItem(fromIndex, toIndex);
      saveTodos();
      renderTodos();
    });
  });
}

// Start inline edit
function startEdit(id, spanEl) {
  const original = spanEl.textContent;
  const inputEl = document.createElement("input");
  inputEl.type = "text";
  inputEl.value = original;
  inputEl.className = "edit-input";
  spanEl.replaceWith(inputEl);
  inputEl.focus();
  inputEl.select();

  function finish(save) {
    if (save) {
      const text = inputEl.value.trim();
      if (text) editTodo(id, text);
    }
    // restore (if still in DOM)
    if (inputEl.parentElement) {
      const newSpan = document.createElement("span");
      newSpan.className = "todo-text";
      newSpan.textContent = todos.find((t) => t.id === id)?.text || original;
      newSpan.title = "Double-click to edit";
      newSpan.addEventListener("dblclick", () => startEdit(id, newSpan));
      inputEl.replaceWith(newSpan);
    }
  }

  inputEl.addEventListener("blur", () => finish(true));
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });
}

// Add new todo
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const newTodo = { id: Date.now().toString(), text, completed: false };
  todos.push(newTodo);
  input.value = "";
  saveTodos();
  renderTodos();
});

// Toggle complete by id
function toggleComplete(id) {
  const idx = findIndexById(id);
  if (idx === -1) return;
  todos[idx].completed = !todos[idx].completed;
  saveTodos();
  renderTodos();
}

// Delete todo by id
function deleteTodo(id) {
  const idx = findIndexById(id);
  if (idx === -1) return;
  todos.splice(idx, 1);
  saveTodos();
  renderTodos();
}

// Edit todo text
function editTodo(id, newText) {
  const idx = findIndexById(id);
  if (idx === -1) return;
  todos[idx].text = newText;
  saveTodos();
  renderTodos();
}

// Filter buttons
filters.forEach((btn) =>
  btn.addEventListener("click", () => {
    filters.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    renderTodos();
  })
);

// Theme toggle
themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

renderTodos();
