const CATEGORY_LABELS = {
  STUDY: 'Study',
  ASSIGNMENT: 'Assignment',
  EXAM: 'Exam',
  PROJECT: 'Project',
  PERSONAL: 'Personal',
};

const PRIORITY_LABELS = {
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
};

function todayKey() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate(),
  ).padStart(2, '0')}`;
}

function formatDueDate(key) {
  return new Date(`${key}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function TaskItem({ task, busy, onToggle, onEdit, onDelete }) {
  const overdue = Boolean(task.dueDate) && !task.completed && task.dueDate < todayKey();
  const priority = task.priority || 'MEDIUM';

  return (
    <li className={`task-item${task.completed ? ' is-done' : ''}${busy ? ' is-busy' : ''}`}>
      <input
        type="checkbox"
        className="task-check"
        checked={task.completed}
        onChange={() => onToggle(task)}
        disabled={busy}
        aria-label={
          task.completed ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`
        }
      />

      <div className="task-body">
        <div className="task-title-row">
          <h4 className="task-title">{task.title}</h4>
          <span className={`badge badge-${task.category.toLowerCase()}`}>
            {CATEGORY_LABELS[task.category] || task.category}
          </span>
          <span className={`badge priority-badge priority-${priority.toLowerCase()}`}>
            {PRIORITY_LABELS[priority] || priority}
          </span>
        </div>

        <div className="task-meta">
          {task.dueDate ? (
            <span className={overdue ? 'due-date overdue' : 'due-date'}>
              {overdue ? 'Overdue · ' : 'Due '}
              {formatDueDate(task.dueDate)}
            </span>
          ) : (
            <span className="due-date">No due date</span>
          )}
          <span>{task.estimatedMinutes} min</span>
          {task.completed && <span className="done-label">Completed</span>}
        </div>
      </div>

      <div className="task-actions">
        <button type="button" className="btn btn-ghost btn-small" onClick={() => onEdit(task)} disabled={busy}>
          Edit
        </button>
        <button type="button" className="btn btn-danger btn-small" onClick={() => onDelete(task)} disabled={busy}>
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
