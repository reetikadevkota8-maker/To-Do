import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../Context/authContext";
import apiClient from "../API/apiClient";

const emptyForm = {
    title: "",
    description: "",
    isCompleted: false,
    dueDate: "",
};

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || fallback;
}

export default function Dashboard() {
    const { logout } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        apiClient.get("/tasks")
            .then((response) => {
                if (!Array.isArray(response.data)) {
                    throw new Error("The server returned an unexpected task list.");
                }
                if (isMounted) setTasks(response.data);
            })
            .catch((requestError) => {
                if (isMounted) {
                    setError(getErrorMessage(requestError, "Unable to load tasks. Please try again."));
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const completedCount = tasks.filter((task) => task.isCompleted).length;

    const updateForm = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((currentForm) => ({
            ...currentForm,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const startEditing = (task) => {
        setForm({
            title: task.title || "",
            description: task.description || "",
            isCompleted: Boolean(task.isCompleted),
            dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        });
        setEditingId(task._id);
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            isCompleted: form.isCompleted,
            ...(form.dueDate ? { dueDate: form.dueDate } : {}),
        };

        try {
            if (editingId) {
                const response = await apiClient.put(`/tasks/${editingId}`, payload);
                setTasks((currentTasks) => currentTasks.map((task) =>
                    task._id === editingId ? response.data : task
                ));
            } else {
                const response = await apiClient.post("/tasks", payload);
                setTasks((currentTasks) => [response.data, ...currentTasks]);
            }
            resetForm();
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to save this task. Please try again."));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (task) => {
        if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;

        setDeletingId(task._id);
        setError("");
        try {
            await apiClient.delete(`/tasks/${task._id}`);
            setTasks((currentTasks) => currentTasks.filter((item) => item._id !== task._id));
            if (editingId === task._id) resetForm();
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to delete this task. Please try again."));
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="task-dashboard">
            <div className="dashboard-shell">
                <header className="dashboard-header">
                    <div className="dashboard-brand">
                        <div className="dashboard-brand-mark" aria-hidden="true">T</div>
                        <div>
                            <strong>Taskora</strong>
                            <span>Task workspace</span>
                        </div>
                    </div>
                    <button className="logout-button" type="button" onClick={logout}>Logout</button>
                </header>

                <section className="dashboard-intro">
                    <span className="dashboard-eyebrow">OVERVIEW</span>
                    <h1>Plan your work.</h1>
                    <p>A clear view of what is next, what is done, and what needs your attention.</p>
                </section>

                <section className="dashboard-overview" aria-label="Task summary">
                    <div><strong>{tasks.length}</strong>{tasks.length === 1 ? "Total task" : "Total tasks"}</div>
                    <span className="overview-divider" aria-hidden="true" />
                    <div><strong>{completedCount}</strong>Completed</div>
                    <span className="overview-divider" aria-hidden="true" />
                    <div><strong>{tasks.length - completedCount}</strong>To do</div>
                </section>

                <div className="dashboard-content">
                    <section className="task-form-panel" aria-labelledby="task-form-heading">
                        <h2 id="task-form-heading">{editingId ? "Edit task" : "Add a task"}</h2>
                        <p className="task-form-hint">
                            {editingId ? "Update the details below and save your changes." : "Capture the next thing you need to get done."}
                        </p>
                        {error && <p className="task-feedback" role="alert">{error}</p>}
                        <form className="task-form" onSubmit={handleSubmit}>
                            <label>
                                Task title
                                <input
                                    autoFocus={Boolean(editingId)}
                                    name="title"
                                    value={form.title}
                                    onChange={updateForm}
                                    maxLength={100}
                                    placeholder="e.g. Prepare project update"
                                    required
                                />
                            </label>
                            <label>
                                Description
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={updateForm}
                                    placeholder="Add a few helpful details..."
                                />
                            </label>
                            <label>
                                Due date
                                <input
                                    type="date"
                                    name="dueDate"
                                    value={form.dueDate}
                                    onChange={updateForm}
                                />
                            </label>
                            <label className="task-checkbox-label">
                                <input
                                    type="checkbox"
                                    name="isCompleted"
                                    checked={form.isCompleted}
                                    onChange={updateForm}
                                />
                                Mark as completed
                            </label>
                            <div className="task-form-actions">
                                <button className="task-primary-button" type="submit" disabled={saving}>
                                    {saving ? "Saving..." : editingId ? "Save changes" : "Add task"}
                                </button>
                                {editingId && (
                                    <button className="task-cancel-button" type="button" onClick={resetForm}>
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section className="task-list-panel" aria-labelledby="task-list-heading">
                        <div className="task-list-heading">
                            <h2 id="task-list-heading">Your tasks</h2>
                            <span className="task-count">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span>
                        </div>
                        {loading ? (
                            <div className="task-loading" role="status">Loading your tasks...</div>
                        ) : tasks.length === 0 ? (
                            <div className="task-empty-state">
                                <div className="task-empty-icon" aria-hidden="true">＋</div>
                                <strong>No tasks yet</strong>
                                <span>Add your first task using the form.</span>
                            </div>
                        ) : (
                            <div className="task-grid">
                                {tasks.map((task) => (
                                    <article className={`task-card${task.isCompleted ? " is-completed" : ""}`} key={task._id}>
                                        <div className="task-card-top">
                                            <h3>{task.title}</h3>
                                            <span className={`task-status${task.isCompleted ? " done" : ""}`}>
                                                {task.isCompleted ? "Completed" : "To do"}
                                            </span>
                                        </div>
                                        <p className="task-description">{task.description || "No description provided."}</p>
                                        {task.dueDate && (
                                            <div className="task-due-date">
                                                Due {new Date(`${task.dueDate.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "numeric",
                                                })}
                                            </div>
                                        )}
                                        <div className="task-card-actions">
                                            <button type="button" onClick={() => startEditing(task)}>Edit</button>
                                            <button
                                                className="task-delete-button"
                                                type="button"
                                                onClick={() => handleDelete(task)}
                                                disabled={deletingId === task._id}
                                            >
                                                {deletingId === task._id ? "Deleting..." : "Delete"}
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}
