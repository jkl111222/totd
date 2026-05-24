// ===== Data Store =====

const STORAGE_KEY = 'todos';

let todos = [];
let categories = ['工作', '生活', '阅读'];

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      todos = data.todos || [];
      categories = data.categories || ['工作', '生活', '阅读'];
    }
  } catch (e) {
    todos = [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ todos, categories }));
  } catch (e) {
    showToast('存储空间不足');
  }
}

function generateId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
}

function addTodo(title, category, priority, dueDate) {
  todos.unshift({
    id: generateId(),
    title: title.trim(),
    completed: false,
    category: category || '',
    priority: priority || 'medium',
    dueDate: dueDate || null,
    createdAt: new Date().toISOString()
  });
  save();
}

function updateTodo(id, updates) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    Object.assign(todo, updates);
    save();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  save();
}

function addCategory(name) {
  if (name && !categories.includes(name)) {
    categories.push(name);
    save();
  }
}
