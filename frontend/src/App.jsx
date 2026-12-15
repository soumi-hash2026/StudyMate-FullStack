import { useEffect, useState } from 'react';
import './App.css';
import { api } from './api.js';
import AuthScreen from './components/AuthScreen.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskItem from './components/TaskItem.jsx';

function sortTasks(list) {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const dueA = a.dueDate ?? '9999-12-31';
    const dueB = b.dueDate ?? '9999-12-31';
    if (dueA !== dueB) return dueA < dueB ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function App() {
  const [authStatus, setAuthStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tasks, setTasks] = useState([]);
  const [tasksStatus, setTasksStatus] = useState('idle');
  const [taskError, setTaskError] = useState('');
  const [actionBusy, setActionBusy] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [formVersion, setFormVersion] = useState(0);
  const [filter, setFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [now] = useState(() => new Date());

  useEffect(() => {
    let cancelled = false;

    api
      .me()
      .then((data) => {
        if (cancelled) return;
        setUser(data.user);
        setAuthStatus('authenticated');
      })
      .catch(() => {
        if (!cancelled) setAuthStatus('anonymous');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (authStatus !== 'authenticated') return undefined;

    let cancelled = false;
    setTasksStatus('loading');

    api
      .listTasks()
      .then((data) => {
        if (cancelled) return;
        setTasks(sortTasks(data.tasks));
        setTasksStatus('ready');
      })
      .catch((error) => {
        if (cancelled) return;
        if (error.status === 401) {
          setUser(null);
          setTasks([]);
          setTasksStatus('idle');
          setAuthStatus('anonymous');
          setAuthError('Your session has expired, please log in again.');
        } else {
          setTaskError(error.message);
          setTasksStatus('ready');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authStatus]);

  function handleFailure(error) {
    if (error.status === 401) {
      setUser(null);
      setTasks([]);
      setTasksStatus('idle');
      setEditingTask(null);
      setAuthStatus('anonymous');
      setAuthError('Your session has expired, please log in again.');
      return;
    }
    setTaskError(error.message);
  }

  async function authenticate(request) {
    setAuthBusy(true);
    setAuthError('');
    try {
      const data = await request();
      setUser(data.user);
      setEditingTask(null);
      setTaskError('');
      setAuthStatus('authenticated');
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  }

  function handleLogin(credentials) {
    return authenticate(() => api.login(credentials.email, credentials.password));
  }

  function handleRegister(payload) {
    return authenticate(() => api.register(payload.name, payload.email, payload.password));
  }

  async function handleLogout() {
    setAuthBusy(true);
    try {
      await api.logout();
    } catch {
      // Signing out locally is still the right outcome if the call fails.
    }
    setUser(null);
    setTasks([]);
    setTasksStatus('idle');
    setEditingTask(null);
    setTaskError('');
    setAuthError('');
    setAuthStatus('anonymous');
    setAuthBusy(false);
  }

  async function handleTaskSubmit(payload) {
    const editingId = editingTask ? editingTask.id : null;
    setActionBusy(editingId ?? 'create');
    setTaskError('');

    try {
      if (editingId) {
        const data = await api.updateTask(editingId, payload);
        setTasks((current) =>
          sortTasks(current.map((task) => (task.id === data.task.id ? data.task : task))),
        );
        setEditingTask(null);
      } else {
        const data = await api.createTask(payload);
        setTasks((current) => sortTasks([data.task, ...current]));
        setFormVersion((version) => version + 1);
      }
    } catch (error) {
      handleFailure(error);
    } finally {
      setActionBusy(null);
    }
  }

  async function handleToggle(task) {
    setActionBusy(task.id);
    setTaskError('');

    try {
      const data = await api.updateTask(task.id, { completed: !task.completed });
      setTasks((current) =>
        sortTasks(current.map((item) => (item.id === data.task.id ? data.task : item))),
      );
    } catch (error) {
      handleFailure(error);
    } finally {
      setActionBusy(null);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    setActionBusy(task.id);
    setTaskError('');

    try {
      await api.deleteTask(task.id);
      setTasks((current) => current.filter((item) => item.id !== task.id));
      if (editingTask?.id === task.id) setEditingTask(null);
    } catch (error) {
      handleFailure(error);
    } finally {
      setActionBusy(null);
    }
  }

  function startEditing(task) {
    setEditingTask(task);
    setTaskError('');
    document.getElementById('task-form-anchor')?.scrollIntoView({ behavior: 'smooth' });
  }

  if (authStatus === 'loading') {
    return (
      <div className="screen-loader">
        <span className="spinner" aria-hidden="true" />
        <span>Loading StudyMate…</span>
      </div>
    );
  }

  if (authStatus === 'anonymous') {
    return (
      <AuthScreen
        busy={authBusy}
        error={authError}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  const greeting =
    now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user.name.trim().split(/\s+/)[0];
  const today = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const remaining = total - completed;

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
    if (search && !task.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">StudyMate</div>
        <p className="tagline">Plan smarter, study better, live better.</p>

        <nav>
          <a href="#overview">Dashboard</a>
          <a href="#tasks">My Tasks</a>
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="user-details">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className="role-badge">{user.role}</span>
          </div>
          <button
            type="button"
            className="signout-btn"
            onClick={handleLogout}
            disabled={authBusy}
          >
            {authBusy ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="welcome">
          <h1>
            {greeting}, {firstName}!
          </h1>
          <p>Your student life, organized in one place.</p>
          <p>{today}</p>
        </header>

        <h2 className="dashboard-title">Dashboard Overview</h2>

        <section className="dashboard-cards">
          <div className="card">
            <h3>Total Tasks</h3>
            <p>{total}</p>
          </div>

          <div className="card">
            <h3>Completed Tasks</h3>
            <p>{completed}</p>
          </div>

          <div className="card">
            <h3>Remaining Tasks</h3>
            <p>{remaining}</p>
          </div>
        </section>

        <section className="tasks-section" id="tasks">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Create a task, check it off, edit it or remove it.</p>
            </div>
            <span className="task-counter">{visibleTasks.length} shown</span>
          </div>

          {taskError && (
            <div className="alert error" role="alert">
              <span>{taskError}</span>
              <button type="button" onClick={() => setTaskError('')} aria-label="Dismiss error">
                ×
              </button>
            </div>
          )}

          <div id="task-form-anchor" />
          <TaskForm
            key={editingTask ? `edit-${editingTask.id}` : `new-${formVersion}`}
            initialTask={editingTask}
            busy={
              actionBusy === 'create' || (editingTask ? actionBusy === editingTask.id : false)
            }
            onSubmit={handleTaskSubmit}
            onCancel={() => setEditingTask(null)}
          />

          <div className="task-toolbar">
            <div className="filter-group" role="group" aria-label="Filter tasks">
              {[
                ['all', 'All'],
                ['active', 'Active'],
                ['completed', 'Completed'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`filter-btn${filter === value ? ' is-active' : ''}`}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="toolbar-right">
              <label className="priority-filter">
                <span>Priority</span>
                <select
                  value={priorityFilter}
                  onChange={(event) => setPriorityFilter(event.target.value)}
                  aria-label="Filter by priority"
                >
                  <option value="all">All</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </label>

              <input
                type="search"
                className="search-input"
                placeholder="Search tasks…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search tasks"
              />
            </div>
          </div>

          {tasksStatus === 'loading' ? (
            <div className="tasks-loading">
              <span className="spinner" aria-hidden="true" />
              <span>Loading your tasks…</span>
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className="empty-state">
              <h3>{total === 0 ? 'No tasks yet' : 'Nothing matches this view'}</h3>
              <p>
                {total === 0
                  ? 'Add your first task above to get started.'
                  : 'Try another filter or clear the search.'}
              </p>
            </div>
          ) : (
            <ul className="task-list">
              {visibleTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  busy={actionBusy === task.id}
                  onToggle={handleToggle}
                  onEdit={startEditing}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
