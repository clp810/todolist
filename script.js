const STORAGE_KEY = "todo-items-v1";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const countLeft = document.querySelector("#count-left");
const errorText = document.querySelector("#error-text");
const filterButtons = [...document.querySelectorAll(".filter-btn")];
const clearCompletedButton = document.querySelector("#clear-completed");
const template = document.querySelector("#todo-item-template");

let todos = loadTodos();
let currentFilter = "all";

render();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    showError("请输入待办内容");
    return;
  }

  if (text.length > 120) {
    showError("内容不能超过 120 个字符");
    return;
  }

  addTodo(text);
  input.value = "";
  input.focus();
  showError("");
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  persistTodos();
  render();
});

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTodo);
  } catch {
    return [];
  }
}

function isValidTodo(value) {
  return value && typeof value.id === "string" && typeof value.text === "string" && typeof value.completed === "boolean";
}

function persistTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function addTodo(text) {
  const newTodo = {
    id: createId(),
    text,
    completed: false,
  };

  todos.unshift(newTodo);
  persistTodos();
  render();
}

function toggleTodo(id) {
  todos = todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));
  persistTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  persistTodos();
  render();
}

function editTodo(id) {
  const target = todos.find((todo) => todo.id === id);
  if (!target) return;

  const nextText = window.prompt("修改待办内容", target.text);
  if (nextText === null) return;

  const normalized = nextText.trim();
  if (!normalized) {
    showError("修改后的内容不能为空");
    return;
  }

  todos = todos.map((todo) => (todo.id === id ? { ...todo, text: normalized } : todo));
  showError("");
  persistTodos();
  render();
}

function getFilteredTodos() {
  if (currentFilter === "active") return todos.filter((todo) => !todo.completed);
  if (currentFilter === "completed") return todos.filter((todo) => todo.completed);
  return todos;
}

function render() {
  list.innerHTML = "";

  const visibleTodos = getFilteredTodos();

  if (visibleTodos.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "todo-item";
    emptyItem.textContent = currentFilter === "completed" ? "还没有已完成任务" : "还没有待办事项，先添加一条吧";
    list.appendChild(emptyItem);
  } else {
    visibleTodos.forEach((todo) => {
      const item = template.content.firstElementChild.cloneNode(true);
      const checkbox = item.querySelector(".todo-check");
      const text = item.querySelector(".todo-text");
      const deleteButton = item.querySelector(".delete-btn");
      const editButton = item.querySelector(".edit-btn");

      checkbox.checked = todo.completed;
      text.textContent = todo.text;
      item.classList.toggle("completed", todo.completed);

      checkbox.addEventListener("change", () => toggleTodo(todo.id));
      deleteButton.addEventListener("click", () => deleteTodo(todo.id));
      editButton.addEventListener("click", () => editTodo(todo.id));

      list.appendChild(item);
    });
  }

  const activeCount = todos.filter((todo) => !todo.completed).length;
  countLeft.textContent = `${activeCount} 项待完成`;
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `todo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showError(message) {
  errorText.textContent = message;
}
