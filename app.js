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

// ===== Rendering =====

let currentFilter = 'all';
let currentCategoryFilter = '';

function getFilteredTodos() {
  let result = [...todos];
  if (currentFilter === 'active') {
    result = result.filter(t => !t.completed);
  } else if (currentFilter === 'completed') {
    result = result.filter(t => t.completed);
  }
  if (currentCategoryFilter) {
    result = result.filter(t => t.category === currentCategoryFilter);
  }
  return result;
}

function render() {
  renderCount();
  renderTodoList();
  renderEmptyState();
  renderClearButton();
  renderCategoryOptions();
}

function renderCount() {
  const activeCount = todos.filter(t => !t.completed).length;
  document.getElementById('count').textContent = activeCount + ' 项未完成';
}

function renderTodoList() {
  const list = document.getElementById('todoList');
  const filtered = getFilteredTodos();
  list.innerHTML = '';

  filtered.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.innerHTML = `
      <div class="todo-checkbox${todo.completed ? ' checked' : ''}" data-action="toggle" data-id="${todo.id}">
        ${todo.completed ? '✓' : ''}
      </div>
      <span class="todo-title" data-action="edit" data-id="${todo.id}">${escapeHtml(todo.title)}</span>
      <span class="priority-dot ${todo.priority}" title="${todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低'}优先级"></span>
      ${todo.category ? `<span class="todo-category">${escapeHtml(todo.category)}</span>` : ''}
      <span class="todo-due${getDueClass(todo.dueDate)}">${formatDue(todo.dueDate)}</span>
      <div class="todo-actions">
        <button class="todo-menu-btn" data-action="menu" data-id="${todo.id}">⋯</button>
        <div class="todo-menu" data-menu="${todo.id}">
          <button data-action="edit" data-id="${todo.id}">编辑</button>
          <button class="danger" data-action="delete" data-id="${todo.id}">删除</button>
        </div>
      </div>
    `;
    list.appendChild(li);
  });
}

function renderEmptyState() {
  const el = document.getElementById('emptyState');
  const filtered = getFilteredTodos();
  if (filtered.length === 0) {
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
  }
}

function renderClearButton() {
  const btn = document.getElementById('clearCompleted');
  const count = todos.filter(t => t.completed).length;
  document.getElementById('completedCount').textContent = count;
  if (count === 0) {
    btn.classList.add('hidden');
  } else {
    btn.classList.remove('hidden');
  }
}

function renderCategoryOptions() {
  const selects = [document.getElementById('categorySelect'), document.getElementById('filterCategory')];
  selects.forEach(select => {
    const value = select.value;
    select.innerHTML = '';
    if (select.id === 'filterCategory') {
      select.innerHTML += '<option value="">所有分类</option>';
    } else {
      select.innerHTML += '<option value="">无分类</option>';
    }
    categories.forEach(cat => {
      select.innerHTML += `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`;
    });
    select.value = value;
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatDue(dueDate) {
  if (!dueDate) return '-';
  const d = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target - today) / 86400000);
  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '明天';
  if (diffDays === -1) return '昨天';
  return d.getMonth() + 1 + '月' + d.getDate() + '日';
}

function getDueClass(dueDate) {
  if (!dueDate) return '';
  const d = new Date(dueDate);
  d.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((d - today) / 86400000);
  if (diffDays < 0) return ' overdue';
  if (diffDays <= 1) return ' soon';
  return '';
}
