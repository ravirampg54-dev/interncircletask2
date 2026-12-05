# TaskFlow — Interactive To-Do List with LocalStorage

> **Organize your day, one task at a time.**

TaskFlow is a modern, dark-themed productivity dashboard that lets you add, complete, filter, and delete tasks — and keeps everything saved in your browser with **LocalStorage**. No backend, no database, no frameworks: just pure HTML5, CSS3, and vanilla JavaScript (ES6).

---

## 📖 Project Overview

TaskFlow was built as a beginner-friendly assignment project demonstrating:

- Manipulating the DOM with `document.createElement()` and `textContent`
- Managing application state in a single central array
- Persisting data across page reloads using the browser's `localStorage`
- Safe handling of user input (no `innerHTML`, no crashes on corrupted data)
- Responsive, accessible UI design with a dark modern color scheme

---

## ✨ Features

| Category | Features |
|---|---|
| **Task CRUD** | Add tasks (button **or** Enter), toggle complete/incomplete, delete individual tasks |
| **Filters** | All · Active · Completed — with a visually highlighted active filter |
| **Statistics** | Total, Completed, Pending, and Completion % (with animated progress bar) |
| **Persistence** | Automatic save to LocalStorage; tasks restored after refresh or browser restart |
| **Safety** | Empty/whitespace input blocked · invalid LocalStorage data handled gracefully |
| **UX** | Clear Completed (with confirmation), empty-state messages, success/error feedback toast |
| **Design** | Dark modern theme, subtle animations, fully responsive (desktop / tablet / mobile) |
| **Accessibility** | Proper labels, `aria-pressed`, `aria-live` feedback, keyboard-friendly controls |
| **Security** | Task text rendered via `textContent` only — HTML-like input shows as plain text |

---

## 🛠️ Technologies Used

- **HTML5** — semantic structure
- **CSS3** — custom properties, grid/flexbox, transitions, responsive media queries
- **Vanilla JavaScript (ES6)** — arrow functions, `const`/`let`, template literals, array methods
- **DOM API** — `createElement`, `appendChild`, `addEventListener`, event delegation
- **LocalStorage** — `setItem` / `getItem` with `JSON.stringify` / `JSON.parse`

*No React, Angular, Vue, Bootstrap, Tailwind, or external databases.*

---

## 📁 Project Folder Structure

```
TaskFlow/
│
├── index.html          # Page structure
├── style.css           # All styling
├── script.js           # All application logic
├── README.md           # This documentation
└── assets/
    └── favicon.svg     # App icon
```

---

## 🚀 Installation & Running Locally

No build step and no dependencies required.

### Option 1 — Just open the file
1. Download or clone the project.
2. Double-click `index.html` (opens in your default browser).

### Option 2 — Local server (recommended)
```bash
cd TaskFlow

# Python
python -m http.server 8000
# → open http://localhost:8000

# or Node (if you have it)
npx serve .
```

### Option 3 — VS Code
Install the **Live Server** extension → right-click `index.html` → *Open with Live Server*.

---

## 💾 How LocalStorage Works

`localStorage` is a small key–value store **inside the browser**, scoped per origin (domain). Data survives:

- ✅ Page refresh
- ✅ Closing and reopening the browser
- ❌ NOT shared between different browsers or computers
- ❌ NOT shared in incognito after the window closes
- ⚠️ Cleared if the user wipes browser site data

Typical limit: ~5 MB per origin — more than enough for a to-do list.

### Saving data — `JSON.stringify()`

JavaScript objects can't be stored directly; `localStorage` only accepts strings.
`JSON.stringify()` converts the `tasks` array into a JSON string:

```js
localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
// Stored value looks like:
// [{"id":1733400000000,"text":"Learn JavaScript","completed":false,
//   "createdAt":"2026-12-05T10:00:00.000Z"}]
```

### Loading data — `JSON.parse()`

On startup, the string is read and converted back into a real JavaScript array:

```js
const tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];
```

- `|| []` ensures a **first-time visitor** (nothing stored → `null`) gets an empty array.
- The whole load is wrapped in `try/catch`, so **corrupted/invalid JSON never crashes the app** — it simply starts fresh.

---

## 🧪 Testing Checklist

| # | Scenario | Expected result |
|---|---|---|
| 1 | Click **Add Task** with text | Task appears in list |
| 2 | Press **Enter** in input | Task added |
| 3 | Submit empty / spaces-only input | Error feedback, no task added |
| 4 | Add multiple tasks | All listed, stats update |
| 5 | Click a task's checkbox | Strikethrough, stats update |
| 6 | Uncheck a completed task | Returns to active style |
| 7 | Click **✕** on a task | Task removed permanently |
| 8 | Filter → **Active** | Only unfinished tasks shown |
| 9 | Filter → **Completed** | Only finished tasks shown |
| 10 | **Clear Completed** | Confirmation prompt → completed tasks removed |
| 11 | Refresh the page (F5) | All tasks + completion states restored |
| 12 | Close and reopen the browser | Tasks still present |
| 13 | Open in **Incognito/Private** window | Starts empty |
| 14 | Resize to mobile width | Layout stacks, buttons full-width, readable |
| 15 | Enter `<script>alert(1)</script>` as a task | Displayed as **plain text**, no execution |
| 16 | Manually corrupt `taskflow_tasks` in DevTools | App loads empty instead of crashing |
| 17 | Check Clear Completed with 0 completed | Button disabled |

---

## ☁️ Deployment

### GitHub Pages

1. Create a repository named **`interactive-todo-list`** on GitHub.
2. Upload all project files (keep `index.html` at the repository root).
3. Commit and push:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: TaskFlow to-do list"
   git branch -M main
   git remote add origin https://github.com/<your-username>/interactive-todo-list.git
   git push -u origin main
   ```
4. Open the repository → **Settings** → **Pages**.
5. Under *Build and deployment*, choose **Deploy from a branch**.
6. Select branch **`main`**, folder **`/ (root)`** → **Save**.
7. Wait ~1 minute for deployment.
8. Your live URL: `https://<your-username>.github.io/interactive-todo-list/`

### Vercel (alternative)

1. Push the code to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Framework Preset: **Other** (no build command, output directory: `.`).
4. **Deploy** → get a live `.vercel.app` URL.

---

## 🔐 Security & Code Quality Notes

- **No `innerHTML` for user data** — task text is always set with `textContent`, so input like `<img onerror=...>` renders literally.
- **Unique IDs** via `Date.now()` identify each task.
- **Single source of truth** — one `tasks` array; every mutation is followed by `saveTasks()` + `renderTasks()`.
- **No duplicate listeners** — form submit uses one listener; filters use event delegation on the container.
- **Files separated** — HTML, CSS, and JS live in their own files.

---

## 📸 Screenshots

| Desktop (dark dashboard) | Mobile view |
|---|---|
| `![Desktop screenshot](assets/screenshot-desktop.png)` | `![Mobile screenshot](assets/screenshot-mobile.png)` |

> *Add your screenshots to the `assets/` folder and update the paths above.*

---

## 🔗 Links

- **Live demo:** `https://<your-username>.github.io/interactive-todo-list/`
- **GitHub repo:** `https://github.com/<your-username>/interactive-todo-list`

---

## 👤 Author

- **Name:** _Your Name_
- **Course/Assignment:** Interactive To-Do List with LocalStorage
- **Contact:** _your.email@example.com_

---

## 📄 License

Free to use for educational purposes.
