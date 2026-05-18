import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Check,
  Circle,
  ClipboardList,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import './styles.css';

const STORAGE_KEY = 'codex-react-todos';

const initialTodos = [
  { id: crypto.randomUUID(), text: 'Create a focused task list', completed: true },
  { id: crypto.randomUUID(), text: 'Add your next priority', completed: false },
];

function readStoredTodos() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : initialTodos;
  } catch {
    return initialTodos;
  }
}

function App() {
  const [todos, setTodos] = useState(readStoredTodos);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const stats = useMemo(() => {
    const completed = todos.filter((todo) => todo.completed).length;
    return {
      completed,
      active: todos.length - completed,
      total: todos.length,
    };
  }, [todos]);

  const visibleTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && !todo.completed) ||
        (filter === 'completed' && todo.completed);
      const matchesSearch = todo.text.toLowerCase().includes(search.trim().toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [filter, search, todos]);

  function addTodo(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

    setTodos((current) => [
      { id: crypto.randomUUID(), text, completed: false },
      ...current,
    ]);
    setDraft('');
  }

  function toggleTodo(id) {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  function removeTodo(id) {
    setTodos((current) => current.filter((todo) => todo.id !== id));
  }

  function beginEdit(todo) {
    setEditingId(todo.id);
    setEditingText(todo.text);
  }

  function saveEdit(event) {
    event.preventDefault();
    const text = editingText.trim();
    if (!text) return;

    setTodos((current) =>
      current.map((todo) => (todo.id === editingId ? { ...todo, text } : todo)),
    );
    setEditingId(null);
    setEditingText('');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText('');
  }

  function clearCompleted() {
    setTodos((current) => current.filter((todo) => !todo.completed));
  }

  return (
    <main className="app-shell">
      <section className="todo-panel" aria-labelledby="app-title">
        <header className="app-header">
          <div>
            <span className="eyebrow">Today</span>
            <h1 id="app-title">Todo List</h1>
          </div>
          <div className="summary" aria-label={`${stats.active} active tasks`}>
            <strong>{stats.active}</strong>
            <span>active</span>
          </div>
        </header>

        <form className="add-form" onSubmit={addTodo}>
          <label className="sr-only" htmlFor="new-todo">
            Add a task
          </label>
          <input
            id="new-todo"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Add a task..."
            autoComplete="off"
          />
          <button type="submit" aria-label="Add task">
            <Plus size={20} />
          </button>
        </form>

        <div className="toolbar">
          <div className="search">
            <Search size={18} />
            <label className="sr-only" htmlFor="search-todos">
              Search tasks
            </label>
            <input
              id="search-todos"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search"
            />
          </div>
          <div className="filters" aria-label="Task filters">
            {['all', 'active', 'completed'].map((option) => (
              <button
                className={filter === option ? 'active' : ''}
                key={option}
                onClick={() => setFilter(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <ul className="todo-list">
          {visibleTodos.map((todo) => (
            <li className={todo.completed ? 'todo completed' : 'todo'} key={todo.id}>
              {editingId === todo.id ? (
                <form className="edit-form" onSubmit={saveEdit}>
                  <input
                    value={editingText}
                    onChange={(event) => setEditingText(event.target.value)}
                    autoFocus
                    aria-label="Edit task"
                  />
                  <button type="submit" aria-label="Save task">
                    <Check size={18} />
                  </button>
                  <button type="button" onClick={cancelEdit} aria-label="Cancel edit">
                    <X size={18} />
                  </button>
                </form>
              ) : (
                <>
                  <button
                    className="status-button"
                    onClick={() => toggleTodo(todo.id)}
                    type="button"
                    aria-label={todo.completed ? 'Mark active' : 'Mark completed'}
                  >
                    {todo.completed ? <Check size={18} /> : <Circle size={18} />}
                  </button>
                  <span>{todo.text}</span>
                  <div className="actions">
                    <button type="button" onClick={() => beginEdit(todo)} aria-label="Edit task">
                      <Pencil size={17} />
                    </button>
                    <button type="button" onClick={() => removeTodo(todo.id)} aria-label="Delete task">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>

        {visibleTodos.length === 0 && (
          <div className="empty-state">
            <ClipboardList size={34} />
            <p>No tasks match this view.</p>
          </div>
        )}

        <footer className="footer">
          <span>
            {stats.completed} of {stats.total} completed
          </span>
          <button type="button" onClick={clearCompleted} disabled={stats.completed === 0}>
            Clear completed
          </button>
        </footer>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
