function displayDate(value) {
  if (!value) return "No due date";
  return new Date(value).toLocaleDateString();
}

export default function TaskItem({ task, onToggle, onEdit, onDelete, busy }) {
  return (
    <article className={`task-card ${task.completed ? "is-complete" : ""}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={(event) => onToggle(task, event.target.checked)}
          disabled={busy}
          aria-label={`Mark ${task.title} ${task.completed ? "not completed" : "completed"}`}
        />
        <span className="custom-check" />
      </label>
      <div className="task-content">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        <small>{task.completed ? "Completed" : "Not completed"} · Due: {displayDate(task.dueDate)}</small>
      </div>
      <div className="task-actions">
        <button className="small-button" onClick={() => onEdit(task)} disabled={busy}>Edit</button>
        <button className="small-button danger-button" onClick={() => onDelete(task)} disabled={busy}>Delete</button>
      </div>
    </article>
  );
}
