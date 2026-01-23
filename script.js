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
        : todo.completed,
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
    span.addEventListener("dblclick", () => startEdit(todo.id, span));

    // Actions container
    const actions = document.createElement("div");
    actions.className = "actions";

    // choose stroke color based on theme
    const strokeColor = document.body.classList.contains("dark")
      ? "var(--muted)"
      : "#4f46e5";

    // --- checkbox marker (before task name) ---
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.style.display = "none"; // visual marker used instead

    const uncheckedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-circle"><circle cx="12" cy="12" r="10"/></svg>`;
    const checkedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-opacity="0.6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-icon lucide-circle-check"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`;

    const marker = document.createElement("button");
    marker.type = "button";
    marker.className = "todo-marker";
    marker.setAttribute("aria-pressed", String(checkbox.checked));
    marker.style.background = "transparent";
    marker.style.border = "none";
    marker.style.padding = "0";
    marker.style.marginRight = "8px";
    marker.style.cursor = "pointer";
    marker.style.display = "inline-flex";
    marker.style.alignItems = "center";
    marker.style.justifyContent = "center";
    marker.style.transition = "transform .12s ease, opacity .12s ease";
    marker.innerHTML = checkbox.checked ? checkedSvg : uncheckedSvg;

    marker.addEventListener("click", () => {
      // toggle state, persist and animate between icons
      checkbox.checked = !checkbox.checked;
      const idx = findIndexById(todo.id);
      if (idx === -1) return;
      todos[idx].completed = checkbox.checked;
      saveTodos();

      // small scale animation and swap icon, then re-render
      marker.style.transform = "scale(0.88)";
      marker.style.opacity = "0.9";
      setTimeout(() => {
        marker.innerHTML = checkbox.checked ? checkedSvg : uncheckedSvg;
        marker.setAttribute("aria-pressed", String(checkbox.checked));
        marker.style.transform = "scale(1)";
        marker.style.opacity = "1";
        renderTodos();
      }, 120);
    });
    // append hidden checkbox for semantics (optional)
    li.append(checkbox);

    // Edit todo text
    const editBtn = document.createElement("button");
    editBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pencil-icon lucide-pencil"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>`;
    editBtn.title = "Edit";
    editBtn.setAttribute("aria-label", "Edit todo");
    editBtn.addEventListener("click", () => startEdit(todo.id, span));

    // Delete todo by id
    const delBtn = document.createElement("button");
    delBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash2-icon lucide-trash-2"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;
    delBtn.title = "Delete";
    delBtn.setAttribute("aria-label", "Delete todo");
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    actions.append(editBtn, delBtn);

    // place marker before task name
    li.append(marker, span, actions);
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

  // copy computed font & spacing to avoid layout jump
  const cs = window.getComputedStyle(spanEl);
  inputEl.style.fontFamily = cs.fontFamily;
  inputEl.style.fontSize = cs.fontSize;
  inputEl.style.fontWeight = cs.fontWeight;
  inputEl.style.lineHeight = cs.lineHeight;
  inputEl.style.letterSpacing = cs.letterSpacing;
  inputEl.style.padding = cs.padding;
  inputEl.style.margin = cs.margin;
  inputEl.style.color = cs.color;
  inputEl.style.background = "transparent";
  inputEl.style.border = "1px solid transparent";
  inputEl.style.boxSizing = "border-box";
  inputEl.style.display = "inline-block";
  // match width exactly to avoid reflow
  inputEl.style.width = `${spanEl.offsetWidth}px`;
  inputEl.style.minWidth = "80px";
  inputEl.style.outline = "none";

  // replace but keep layout stable
  spanEl.replaceWith(inputEl);

  // focus & put caret at end without selecting whole text
  requestAnimationFrame(() => {
    try {
      inputEl.focus();
      const len = inputEl.value.length;
      inputEl.setSelectionRange(len, len);
      // ensure right-side scrolled into view for long text
      inputEl.scrollLeft = inputEl.scrollWidth;
    } catch (e) {}
  });

  function finish(save) {
    if (save) {
      const text = inputEl.value.trim();
      if (text) editTodo(id, text);
    }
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
  }),
);

// Theme toggle
function setThemeIcon(isDark) {
  if (isDark) {
    themeToggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun-icon lucide-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
  } else {
    themeToggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon-icon lucide-moon"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>`;
  }
}

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  setThemeIcon(isDark);
  renderTodos();
});

// Load saved theme
const savedTheme = localStorage.getItem("theme");
const isDark = savedTheme === "dark";
if (isDark) document.body.classList.add("dark");
setThemeIcon(isDark);

renderTodos();
