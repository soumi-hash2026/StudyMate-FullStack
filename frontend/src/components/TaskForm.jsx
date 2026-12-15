import { useState } from 'react';

const CATEGORIES = [
  ['STUDY', 'Study'],
  ['ASSIGNMENT', 'Assignment'],
  ['EXAM', 'Exam'],
  ['PROJECT', 'Project'],
  ['PERSONAL', 'Personal'],
];

const PRIORITIES = [
  ['HIGH', 'High'],
  ['MEDIUM', 'Medium'],
  ['LOW', 'Low'],
];

function TaskForm({ initialTask, busy, onSubmit, onCancel }) {
  const editing = Boolean(initialTask);
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [category, setCategory] = useState(initialTask?.category ?? 'STUDY');
  const [priority, setPriority] = useState(initialTask?.priority ?? 'MEDIUM');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ?? '');
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(initialTask?.estimatedMinutes ?? 30),
  );
  const [localError, setLocalError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const minutes = Number(estimatedMinutes);

    if (!cleanTitle) {
      setLocalError('Please give your task a title.');
      return;
    }

    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 600) {
      setLocalError('Estimated time must be between 5 and 600 minutes.');
      return;
    }

    setLocalError('');
    onSubmit({
      title: cleanTitle,
      category,
      priority,
      dueDate: dueDate || null,
      estimatedMinutes: minutes,
    });
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form-head">
        <h3>{editing ? `Editing: ${initialTask.title}` : 'Add a new task'}</h3>
        {editing && (
          <button type="button" className="btn btn-ghost btn-small" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
      </div>

      {localError && (
        <div className="alert error" role="alert">
          <span>{localError}</span>
        </div>
      )}

      <div className="form-grid">
        <label className="field field-full">
          <span>Title</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Revise chapter 4"
            maxLength={150}
            disabled={busy}
          />
        </label>

        <label className="field">
          <span>Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            disabled={busy}
          >
            {CATEGORIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Priority</span>
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            disabled={busy}
          >
            {PRIORITIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>
            Due date <em>optional</em>
          </span>
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            disabled={busy}
          />
        </label>

        <label className="field">
          <span>Estimated time (min)</span>
          <input
            type="number"
            min={5}
            max={600}
            step={5}
            value={estimatedMinutes}
            onChange={(event) => setEstimatedMinutes(event.target.value)}
            disabled={busy}
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy
            ? editing
              ? 'Saving…'
              : 'Adding…'
            : editing
              ? 'Save changes'
              : 'Add task'}
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
