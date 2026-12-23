import { useEffect, useState } from "react";

const emptyForm = { title: "", description: "", dueDate: "" };

export default function TaskForm({ initialTask, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || "",
        description: initialTask.description || "",
        dueDate: initialTask.dueDate ? new Date(initialTask.dueDate).toISOString().slice(0, 10) : ""
      });
    } else {
      setForm(emptyForm);
    }
  }, [initialTask]);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    await onSubmit({
      ...form,
      dueDate: form.dueDate || null
    });
    if (!initialTask) setForm(emptyForm);
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <label>
        Task title
        <input name="title" value={form.title} onChange={change} maxLength="120" required placeholder="e.g. Finish Week 8 assignment" />
      </label>
      <label>
        Description
        <textarea name="description" value={form.description} onChange={change} maxLength="1000" rows="3" placeholder="Add a few details (optional)" />
      </label>
      <label>
        Due date
        <input type="date" name="dueDate" value={form.dueDate} onChange={change} />
      </label>
      <div className="form-actions">
        <button className="primary-button" disabled={busy}>{busy ? "Saving..." : initialTask ? "Save changes" : "Add task"}</button>
        {onCancel && <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
