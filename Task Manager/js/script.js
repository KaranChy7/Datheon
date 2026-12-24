let tasks = [];
let currentFilter = "all";
let editingId = null;
let selectedCategory = "all";
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const taskList = $("#task-list");
const modal = $("#task-modal");
const form = $("#task-form");

function loadFromLocalStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem("taskflow_tasks"));
    tasks = Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not load tasks:", error);
    tasks = [];
  }
}

function saveToLocalStorage() {
  localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function formatDate(dateString) {
  if (!dateString) return "No due date";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0,0,0,0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}

function getVisibleTasks() {
  const query = $("#search-input").value.trim().toLowerCase();
  const category = $("#category-filter").value;
  return tasks.filter(task => {
    const statusMatch = currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed);
    const categoryMatch = category === "all" || task.category === category;
    const searchMatch = !query || `${task.title} ${task.description || ""} ${task.category}`.toLowerCase().includes(query);
    const sideCategoryMatch = selectedCategory === "all" || task.category === selectedCategory;
    return statusMatch && categoryMatch && searchMatch && sideCategoryMatch;
  }).sort((a,b) => Number(a.completed) - Number(b.completed) || (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
}

function renderTasks() {
  const visible = getVisibleTasks();
  taskList.innerHTML = "";
  $("#visible-count").textContent = visible.length;
  $("#list-summary").textContent = `Showing ${visible.length} of ${tasks.length} tasks`;
  if (!visible.length) {
    const hasTasks = tasks.length > 0;
    taskList.innerHTML = `<div class="empty-state"><div class="empty-icon">${hasTasks ? "⌕" : "✦"}</div><h3>${hasTasks ? "No matching tasks" : "Your task list is empty"}</h3><p>${hasTasks ? "Try changing your filters or search terms." : "Add your first task and start making progress."}</p></div>`;
  } else {
    visible.forEach(task => {
      const card = document.createElement("article");
      card.className = `task-card ${task.completed ? "completed" : ""}`;
      card.dataset.id = task.id;
      const overdue = isOverdue(task);
      card.innerHTML = `
        <input class="task-check" type="checkbox" aria-label="Mark ${escapeHTML(task.title)} completed" ${task.completed ? "checked" : ""}>
        <div class="task-info">
          <p class="task-title">${escapeHTML(task.title)}</p>
          ${task.description ? `<p class="task-description">${escapeHTML(task.description)}</p>` : ""}
          <div class="task-meta">
            <span class="tag ${escapeHTML(task.category)}">${escapeHTML(task.category)}</span>
            <span class="priority ${escapeHTML(task.priority || "Medium")}">${escapeHTML(task.priority || "Medium")} priority</span>
            <span class="due ${overdue ? "overdue" : ""}">${overdue ? "Overdue · " : ""}${formatDate(task.dueDate)}</span>
          </div>
        </div>
        <div class="task-actions"><button class="edit-task" aria-label="Edit task" title="Edit">✎</button><button class="delete-task" aria-label="Delete task" title="Delete">⌫</button></div>`;
      card.querySelector(".task-check").addEventListener("change", () => toggleTask(task.id));
      card.querySelector(".edit-task").addEventListener("click", () => openEditModal(task.id));
      card.querySelector(".delete-task").addEventListener("click", () => deleteTask(task.id));
      taskList.appendChild(card);
    });
  }
  updateStats();
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;
  const rate = total ? Math.round(completed / total * 100) : 0;
  $("#total-count").textContent = total;
  $("#active-count").textContent = active;
  $("#completed-count").textContent = completed;
  $("#completion-rate").textContent = `${rate}%`;
  $("#progress-fill").style.width = `${rate}%`;
  $("#nav-all").textContent = total;
  $("#nav-active").textContent = active;
  $("#nav-completed").textContent = completed;
}

function setFilter(filter) {
  currentFilter = filter;
  selectedCategory = "all";
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.classList.toggle("active", button.classList.contains("nav-item") && button.dataset.filter === filter);
    button.classList.toggle("selected", button.classList.contains("filter-tab") && button.dataset.filter === filter);
  });
  document.querySelectorAll(".category-item").forEach(button => button.classList.remove("active"));
  renderTasks();
}

function addTask(data) {
  tasks.unshift({ id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), ...data, createdAt: new Date().toISOString() });
  saveToLocalStorage();
  renderTasks();
  showToast("Task created successfully");
}

function updateTask(id, data) {
  tasks = tasks.map(task => task.id === id ? { ...task, ...data, updatedAt: new Date().toISOString() } : task);
  saveToLocalStorage();
  renderTasks();
  showToast("Task updated successfully");
}

function deleteTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task || !confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
  tasks = tasks.filter(item => item.id !== id);
  saveToLocalStorage();
  renderTasks();
  showToast("Task deleted");
}

function toggleTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveToLocalStorage();
  renderTasks();
  showToast(task.completed ? "Nice work! Task completed." : "Task marked as active");
}

function openModal() {
  editingId = null;
  form.reset();
  $("#modal-title").textContent = "Create a task";
  $("#save-task").textContent = "Save task";
  $("#task-date").min = "";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  setTimeout(() => $("#task-title").focus(), 50);
}

function openEditModal(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  editingId = id;
  $("#modal-title").textContent = "Edit task";
  $("#save-task").textContent = "Save changes";
  $("#task-title").value = task.title;
  $("#task-description").value = task.description || "";
  $("#task-category").value = task.category;
  $("#task-date").value = task.dueDate || "";
  $("#task-priority").value = task.priority || "Medium";
  $("#task-completed").checked = task.completed;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  setTimeout(() => $("#task-title").focus(), 50);
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  editingId = null;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

$("#open-add").addEventListener("click", openModal);
$("#close-modal").addEventListener("click", closeModal);
$("#cancel-modal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = {
    title: $("#task-title").value.trim(),
    description: $("#task-description").value.trim(),
    category: $("#task-category").value,
    dueDate: $("#task-date").value,
    priority: $("#task-priority").value,
    completed: $("#task-completed").checked
  };
  if (!data.title) return;
  if (editingId) updateTask(editingId, data);
  else addTask(data);
  closeModal();
});

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

document.querySelectorAll(".category-item").forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = selectedCategory === button.dataset.category ? "all" : button.dataset.category;
    document.querySelectorAll(".category-item").forEach(item => item.classList.toggle("active", item.dataset.category === selectedCategory));
    currentFilter = "all";
    document.querySelectorAll("[data-filter]").forEach(item => {
      item.classList.toggle("active", item.classList.contains("nav-item") && item.dataset.filter === "all");
      item.classList.toggle("selected", item.classList.contains("filter-tab") && item.dataset.filter === "all");
    });
    renderTasks();
  });
});

$("#search-input").addEventListener("input", renderTasks);
$("#category-filter").addEventListener("change", renderTasks);
$("#clear-completed").addEventListener("click", () => {
  const count = tasks.filter(task => task.completed).length;
  if (!count) return showToast("There are no completed tasks to clear");
  if (!confirm(`Delete all ${count} completed task(s)?`)) return;
  tasks = tasks.filter(task => !task.completed);
  saveToLocalStorage();
  renderTasks();
  showToast("Completed tasks cleared");
});

$("#theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  $("#theme-toggle").textContent = dark ? "☀" : "☾";
  try { localStorage.setItem("taskflow_dark", dark ? "1" : "0"); } catch (_) {}
});

function init() {
  loadFromLocalStorage();
  try {
    if (localStorage.getItem("taskflow_dark") === "1") {
      document.body.classList.add("dark");
      $("#theme-toggle").textContent = "☀";
    }
  } catch (_) {}
  const now = new Date();
  $("#today-label").textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  $("#welcome-date").textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
  renderTasks();
}
init();
