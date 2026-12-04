const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const dateInput = document.getElementById("date-input");
const taskList = document.getElementById("task-list");
const filterSelect = document.getElementById("filter-select");
const taskCount = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");
const formMessage = document.getElementById("form-message");
let tasks = JSON.parse(localStorage.getItem("studentTasks") || "[]");
let editingId = null;

function saveTasks() {
  localStorage.setItem("studentTasks", JSON.stringify(tasks));
}
function renderTasks() {
  taskList.innerHTML = "";
  const filter = filterSelect.value;
  const visibleTasks = tasks.filter(task => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });
  taskCount.textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"} · ${tasks.filter(t => t.completed).length} completed`;
  emptyState.hidden = visibleTasks.length > 0;
  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));
    const textWrap = document.createElement("div");
    textWrap.className = "task-text";
    const title = document.createElement("strong");
    title.textContent = task.text;
    textWrap.appendChild(title);
    if (task.dueDate) {
      const date = document.createElement("span");
      date.className = "task-date";
      date.textContent = `Due: ${task.dueDate}`;
      textWrap.appendChild(date);
    }
    const actions = document.createElement("div");
    actions.className = "task-actions";
    const editButton = document.createElement("button");
    editButton.type = "button"; editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editTask(task.id));
    const deleteButton = document.createElement("button");
    deleteButton.type = "button"; deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";
    deleteButton.addEventListener("click", () => deleteTask(task.id));
    actions.append(editButton, deleteButton);
    item.append(checkbox, textWrap, actions);
    taskList.appendChild(item);
  });
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) { formMessage.textContent = "Please enter a task."; return; }
  if (editingId !== null) {
    tasks = tasks.map(task => task.id === editingId ? { ...task, text, dueDate: dateInput.value } : task);
    editingId = null;
    document.getElementById("submit-btn").textContent = "Add Task";
  } else {
    tasks.push({ id: Date.now(), text, dueDate: dateInput.value, completed: false });
  }
  saveTasks(); renderTasks(); form.reset(); formMessage.textContent = ""; taskInput.focus();
});
function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks(); renderTasks();
}
function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  taskInput.value = task.text; dateInput.value = task.dueDate || "";
  editingId = id; document.getElementById("submit-btn").textContent = "Save Changes"; taskInput.focus();
}
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  if (editingId === id) { editingId = null; form.reset(); document.getElementById("submit-btn").textContent = "Add Task"; }
  saveTasks(); renderTasks();
}
filterSelect.addEventListener("change", renderTasks);
renderTasks();