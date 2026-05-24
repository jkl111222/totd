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

// ===== Event Handling =====

document.addEventListener('DOMContentLoaded', () => {
  load();
  render();
  bindEvents();
});

function bindEvents() {
  document.getElementById('addBtn').addEventListener('click', handleAdd);
  document.getElementById('titleInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleAdd();
  });

  document.querySelectorAll('.priority-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  document.getElementById('filterCategory').addEventListener('change', e => {
    currentCategoryFilter = e.target.value;
    render();
  });

  document.getElementById('clearCompleted').addEventListener('click', () => {
    clearCompleted();
    render();
  });

  document.getElementById('todoList').addEventListener('click', e => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;

    switch (action) {
      case 'toggle':
        const todo = todos.find(t => t.id === id);
        if (todo) {
          updateTodo(id, { completed: !todo.completed });
          render();
        }
        break;

      case 'menu':
        e.stopPropagation();
        closeAllMenus();
        const menu = document.querySelector(`[data-menu="${id}"]`);
        if (menu) menu.classList.toggle('open');
        break;

      case 'delete':
        const todoToDelete = todos.find(t => t.id === id);
        deleteTodo(id);
        render();
        if (todoToDelete) {
          showUndoToast(todoToDelete);
        }
        break;

      case 'edit':
        closeAllMenus();
        startEdit(id);
        break;
    }
  });

  document.addEventListener('click', closeAllMenus);

  document.getElementById('categorySelect').addEventListener('change', e => {
    const val = e.target.value;
    if (val === '__new__') {
      const name = prompt('输入新分类名:');
      if (name && name.trim()) {
        addCategory(name.trim());
        render();
        document.getElementById('categorySelect').value = name.trim();
      } else {
        document.getElementById('categorySelect').value = '';
      }
    }
  });

  updateCategorySelectWithNewOption();
}

function updateCategorySelectWithNewOption() {
  const select = document.getElementById('categorySelect');
  const opt = document.createElement('option');
  opt.value = '__new__';
  opt.textContent = '+ 新建分类';
  select.appendChild(opt);
}

function handleAdd() {
  const titleInput = document.getElementById('titleInput');
  const title = titleInput.value.trim();
  if (!title) return;

  const category = document.getElementById('categorySelect').value;
  const priorityBtn = document.querySelector('.priority-btn.active');
  const priority = priorityBtn ? priorityBtn.dataset.priority : 'medium';
  const dueDate = document.getElementById('dateInput').value;

  addTodo(title, category, priority, dueDate);
  titleInput.value = '';
  document.getElementById('dateInput').value = '';
  titleInput.focus();
  render();
}

function startEdit(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  const li = document.querySelector(`[data-id="${id}"]`).closest('.todo-item');
  const titleSpan = li.querySelector('.todo-title');
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-title-edit';
  input.value = todo.title;

  input.addEventListener('blur', () => finishEdit(id, input.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') finishEdit(id, input.value);
    if (e.key === 'Escape') {
      input.value = todo.title;
      finishEdit(id, input.value);
    }
  });

  titleSpan.replaceWith(input);
  input.focus();
  input.select();
}

function finishEdit(id, newTitle) {
  const trimmed = newTitle.trim();
  if (trimmed) {
    updateTodo(id, { title: trimmed });
  }
  render();
}

function closeAllMenus() {
  document.querySelectorAll('.todo-menu.open').forEach(m => m.classList.remove('open'));
}

// Override renderCategoryOptions to include __new__ option
const originalRenderCategoryOptions = renderCategoryOptions;
renderCategoryOptions = function() {
  originalRenderCategoryOptions();
  updateCategorySelectWithNewOption();
};

// ===== Toast =====

let undoTimeout = null;

function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.add('show');
  clearTimeout(undoTimeout);
  undoTimeout = setTimeout(hideToast, 2000);
}

function showUndoToast(deletedTodo) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = '已删除: ' + deletedTodo.title;
  toast.classList.add('show');

  document.getElementById('toastUndo').onclick = () => {
    todos.push(deletedTodo);
    save();
    render();
    hideToast();
  };

  clearTimeout(undoTimeout);
  undoTimeout = setTimeout(hideToast, 3000);
}

function hideToast() {
  document.getElementById('toast').classList.remove('show');
  clearTimeout(undoTimeout);
}
