/* =========================================================
   TaskFlow — script.js
   Vanilla JS + LocalStorage to-do list
   ========================================================= */

// ---------- Central application state ----------
// One array holds every task. All changes go through it,
// then we save + re-render so the UI always matches the data.
let tasks = [];
let currentFilter = "all"; // "all" | "active" | "completed"

// Consistent LocalStorage key
const STORAGE_KEY = "taskflow_tasks";

// ---------- DOM references ----------
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyMessage = document.getElementById("emptyMessage");
const feedback = document.getElementById("feedback");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");
const currentDateEl = document.getElementById("currentDate");

const statTotal = document.getElementById("statTotal");
const statCompleted = document.getElementById("statCompleted");
const statPending = document.getElementById("statPending");
const statPercent = document.getElementById("statPercent");
const progressFill = document.getElementById("progressFill");

// Prevent duplicate feedback timers
let feedbackTimer = null;

/* =========================================================
   1. loadTasks()
   - Read saved tasks from LocalStorage
   - JSON.parse() turns the stored string back into an array
   - try/catch keeps the app safe from corrupted data
   ========================================================= */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return []; // first-time visitor → empty list

    const parsed = JSON.parse(raw);

    // Validate: must be an array of well-formed task objects
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (t) =>
        t &&
        typeof t === "object" &&
        typeof t.text === "string" &&
        typeof t.completed === "boolean"
    );
  } catch (err) {
    // Invalid JSON or storage access failure → start fresh, never crash
    console.warn("TaskFlow: could not load saved tasks.", err);
    return [];
  }
}

/* =========================================================
   2. saveTasks()
   - JSON.stringify() turns the array into a JSON string
   - localStorage.setItem() writes that string to the browser
   ========================================================= */
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn("TaskFlow: could not save tasks.", err);
    showFeedback("Could not save tasks (storage unavailable).", "error");
  }
}

/* =========================================================
   3. renderTasks()
   - Clears the list and rebuilds it from the tasks array
   - Respects the selected filter
   - Uses createElement() + textContent ONLY (XSS-safe)
   ========================================================= */
function renderTasks() {
  // Clear existing items (no innerHTML anywhere near user text)
  taskList.textContent = "";

  const visibleTasks = getFilteredTasks();

  // Empty state messaging depends on why the list is empty
  if (visibleTasks.length === 0) {
    emptyState.hidden = false;
    if (tasks.length === 0) {
      emptyMessage.textContent = "No tasks yet. Add your first task above!";
    } else if (currentFilter === "active") {
      emptyMessage.textContent = "No active tasks — you're all caught up!";
    } else {
      emptyMessage.textContent = "No completed tasks yet.";
    }
  } else {
    emptyState.hidden = true;
  }

  visibleTasks.forEach((task) => {
    taskList.appendChild(createTaskElement(task));
  });

  updateStatistics();
}

// Build one task row safely with DOM APIs
function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-item" + (task.completed ? " completed" : "");
  li.dataset.id = String(task.id);

  // Checkbox
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.completed ? "active" : "completed"}`);

  // Toggle when the checkbox changes
  checkbox.addEventListener("change", () => toggleTask(task.id));

  // Task description — textContent renders <script> etc. as plain text
  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "task-delete";
  deleteBtn.setAttribute("aria-label", `Delete task "${task.text}"`);
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  li.append(checkbox, text, deleteBtn);
  return li;
}

// Apply the current filter to the task array
function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((t) => !t.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((t) => t.completed);
  }
  return tasks; // "all"
}

/* =========================================================
   4. addTask()
   - Read + trim input, validate, create a unique id,
     push into the array, save and re-render
   ========================================================= */
function addTask() {
  const text = taskInput.value.trim();

  // Reject empty / whitespace-only input
  if (text === "") {
    showFeedback("Please type a task before adding.", "error");
    taskInput.focus();
    return;
  }

  const newTask = {
    id: Date.now(), // unique enough for a single-user to-do app
    text: text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = ""; // clear the field
  taskInput.focus();
  showFeedback("Task added!", "success");
}

/* =========================================================
   5. toggleTask(id)
   - Flip completed status, save, re-render
   ========================================================= */
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  saveTasks();
  renderTasks();

  showFeedback(
    task.completed ? "Task completed. Nice work!" : "Task marked as active.",
    "success"
  );
}

/* =========================================================
   6. deleteTask(id)
   - Remove the task, save, re-render
   ========================================================= */
function deleteTask(id) {
  const task = tasks.find((t) => t.id === id);
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();

  showFeedback(
    task ? `Deleted: "${truncate(task.text, 30)}"` : "Task deleted.",
    "success"
  );
}

/* =========================================================
   7. filterTasks(filter)
   - Switch between All / Active / Completed
   - Highlight the active button for accessibility
   ========================================================= */
function filterTasks(filter) {
  currentFilter = filter;

  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  renderTasks();
}

/* =========================================================
   8. updateStatistics()
   - Total / completed / pending / completion %
   ========================================================= */
function updateStatistics() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  statTotal.textContent = String(total);
  statCompleted.textContent = String(completed);
  statPending.textContent = String(pending);
  statPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;

  // Disable "Clear Completed" when nothing is completed
  clearCompletedBtn.disabled = completed === 0;
}

/* =========================================================
   9. clearCompleted()
   - Confirm with the user, then remove completed tasks
   ========================================================= */
function clearCompleted() {
  const completedCount = tasks.filter((t) => t.completed).length;
  if (completedCount === 0) return;

  const confirmed = window.confirm(
    `Delete ${completedCount} completed task${completedCount > 1 ? "s" : ""}? This cannot be undone.`
  );
  if (!confirmed) return;

  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
  showFeedback("Completed tasks cleared.", "success");
}

/* =========================================================
   10. initializeApp()
   - Load data, wire up listeners (once), render the UI
   ========================================================= */
function initializeApp() {
  // --- Restore saved tasks ---
  tasks = loadTasks();

  // --- Show the current date in the header ---
  currentDateEl.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // --- Event listeners (registered exactly once) ---

  // Add via button click (form submit covers both click + Enter)
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault(); // stop the page from reloading
    addTask();
  });

  // Filter buttons (single listener on the group container)
  document.querySelector(".filters").addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-btn");
    if (!btn) return;
    filterTasks(btn.dataset.filter);
  });

  // Clear completed (with confirmation)
  clearCompletedBtn.addEventListener("click", clearCompleted);

  // --- First paint ---
  renderTasks();
}

/* =========================================================
   Helper: temporary success/error feedback message
   ========================================================= */
function showFeedback(message, type) {
  feedback.textContent = message;
  feedback.className = `feedback show ${type}`;

  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    feedback.className = "feedback";
    feedback.textContent = "";
  }, 2600);
}

// Small utility for feedback text
function truncate(str, max) {
  return str.length > max ? str.slice(0, max) + "…" : str;
}

// ---------- Boot the app ----------
initializeApp();
