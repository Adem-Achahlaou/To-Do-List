const STORAGE_KEY = "esen_tp_todo_tasks_v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const formError = document.getElementById("form-error");
const listEl = document.getElementById("todo-list");
const remainingEl = document.getElementById("remaining-count");
const filterBtns = document.querySelectorAll(".filter-btn");

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function updateRemainingCount() {
  const remaining = tasks.filter((task) => !task.completed).length;
  const label = remaining === 1 ? "tâche restante" : "tâches restantes";
  remainingEl.textContent = `${remaining} ${label}`;
}

function commitEdit(taskId, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    formError.textContent = "La tâche modifiée ne peut pas être vide.";
    return;
  }

  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, text: trimmed } : task
  );
  editingId = null;
  formError.textContent = "";
  saveTasks();
  render();
}

function render() {
  const visibleTasks = getFilteredTasks();
  listEl.innerHTML = "";

  if (visibleTasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent =
      currentFilter === "all"
        ? "Aucune tâche pour le moment."
        : "Aucune tâche dans ce filtre.";
    listEl.appendChild(empty);
    updateRemainingCount();
    return;
  }

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `todo-item${task.completed ? " completed" : ""}`;

    const main = document.createElement("div");
    main.className = "todo-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Marquer "${task.text}" comme terminée`);
    checkbox.addEventListener("change", () => {
      tasks = tasks.map((t) =>
        t.id === task.id ? { ...t, completed: checkbox.checked } : t
      );
      saveTasks();
      render();
    });

    main.appendChild(checkbox);

    const actions = document.createElement("div");
    actions.className = "todo-actions";

    if (editingId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = task.text;
      editInput.setAttribute("aria-label", "Modifier la tâche");

      editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commitEdit(task.id, editInput.value);
        } else if (event.key === "Escape") {
          editingId = null;
          formError.textContent = "";
          render();
        }
      });

      main.appendChild(editInput);

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-save";
      saveBtn.textContent = "Enregistrer";
      saveBtn.addEventListener("click", () => commitEdit(task.id, editInput.value));

      actions.appendChild(saveBtn);

      requestAnimationFrame(() => editInput.focus());
    } else {
      const textSpan = document.createElement("span");
      textSpan.className = "todo-text";
      textSpan.textContent = task.text;
      main.appendChild(textSpan);

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-edit";
      editBtn.textContent = "Modifier";
      editBtn.addEventListener("click", () => {
        editingId = task.id;
        formError.textContent = "";
        render();
      });

      actions.appendChild(editBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-delete";
    deleteBtn.textContent = "Supprimer";
    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      if (editingId === task.id) {
        editingId = null;
      }
      saveTasks();
      render();
    });

    actions.appendChild(deleteBtn);
    li.append(main, actions);
    listEl.appendChild(li);
  });

  updateRemainingCount();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    formError.textContent = "Veuillez saisir une tâche non vide.";
    input.focus();
    return;
  }

  formError.textContent = "";
  tasks.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    completed: false
  });
  saveTasks();
  input.value = "";
  input.focus();
  render();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    editingId = null;
    filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
    render();
  });
});

render();