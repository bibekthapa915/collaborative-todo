import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getTasks(filter);
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  async function saveTask(values) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (editing) {
        await api.updateTask(editing._id, values);
        setNotice("Task updated successfully.");
      } else {
        await api.createTask(values);
        setNotice("Task added successfully.");
      }
      setEditing(null);
      setShowForm(false);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleTask(task, completed) {
    setBusy(true);
    setError("");
    try {
      await api.updateTask(task._id, { completed });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setBusy(true);
    setError("");
    try {
      await api.deleteTask(task._id);
      setNotice("Task deleted.");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await signOut();
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(task) {
    setEditing(task);
    setShowForm(true);
    setNotice("");
  }

  function startAdd() {
    setEditing(null);
    setShowForm((current) => !current);
    setNotice("");
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <div className="dashboard-page">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand"><span className="brand-mark small-mark">✓</span> Collaborative To-Do</div>
          <div className="user-area"><span>Signed in as <strong>{user?.name}</strong></span><button className="logout-button" onClick={logout}>Log out</button></div>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Hello, {user?.name?.split(" ")[0] || "there"}!</h1>
            <p className="muted">Plan your day, one task at a time.</p>
          </div>
          <div className="summary-box"><strong>{tasks.length}</strong><span>{filter === "all" ? "Tasks shown" : "Filtered tasks"}</span></div>
        </section>

        {error && <div className="notice error-notice">{error}</div>}
        {notice && <div className="notice success-notice">{notice}</div>}

        <section className="task-panel">
          <div className="panel-heading">
            <div><h2>Your tasks</h2><p className="muted">{completedCount} completed in this view</p></div>
            <button className="primary-button" onClick={startAdd}>{showForm && !editing ? "Close form" : "+ Add task"}</button>
          </div>

          {showForm && (
            <div className="form-panel">
              <h3>{editing ? "Edit task" : "Create a task"}</h3>
              <TaskForm
                key={editing?._id || "new"}
                initialTask={editing}
                onSubmit={saveTask}
                onCancel={() => { setShowForm(false); setEditing(null); }}
                busy={busy}
              />
            </div>
          )}

          <div className="filter-row" aria-label="Task filters">
            {[
              ["all", "All tasks"],
              ["false", "Not completed"],
              ["completed", "Completed"]
            ].map(([value, label]) => (
              <button key={value} className={`filter-button ${filter === value ? "active" : ""}`} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>

          {loading ? <p className="empty-state">Loading your tasks...</p> :
            tasks.length === 0 ? <div className="empty-state"><div className="empty-icon">✓</div><h3>No tasks found</h3><p>Add a task or choose another filter.</p></div> :
            <div className="task-list">
              {tasks.map((task) => (
                <TaskItem key={task._id} task={task} onToggle={toggleTask} onEdit={startEdit} onDelete={deleteTask} busy={busy} />
              ))}
            </div>
          }
        </section>
        <p className="footer-note">Your tasks are saved securely to your account.</p>
      </main>
    </div>
  );
}
