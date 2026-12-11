import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import TaskForm from "./TaskForm";
import api, { API_BASE_URL } from "../api";

const API_URL = `${API_BASE_URL}/api/tasks`;

const normalizeStatus = (status = "") =>
  status.toLowerCase().replace(/[\s_-]/g, "");

const getTaskId = (task) => task?._id ?? task?.id;

const statusColor = (status = "") => {
  const normalized = normalizeStatus(status);
  if (normalized === "done" || normalized === "completed") {
    return "bg-emerald-100 text-emerald-800";
  }
  if (normalized === "inprogress" || normalized === "doing") {
    return "bg-amber-100 text-amber-800";
  }
  return "bg-slate-200 text-slate-700";
};

const Tasks = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(API_URL)
      .then(({ data }) => setTasks(data))
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ??
            "Unable to load tasks. Check that the API server is running."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const closeForm = () => {
    setEditingTask(null);
    setIsFormOpen(false);
  };

  const handleSave = async (formData) => {
    setError("");
    const payload = new FormData();
    payload.append("title", formData.title);
    payload.append("description", formData.description);
    payload.append("status", formData.status);
    payload.append("owner", formData.owner);
    for (const file of formData.attachments ?? []) {
      payload.append("attachments", file);
    }

    try {
      if (editingTask) {
        const { data } = await api.put(
          `${API_URL}/${getTaskId(editingTask)}`,
          payload
        );
        const updatedTask = data.task ?? data;

        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            getTaskId(task) === getTaskId(updatedTask) ? updatedTask : task
          )
        );
      } else {
        const { data } = await api.post(API_URL, payload);
        setTasks((currentTasks) => [...currentTasks, data]);
      }

      closeForm();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Unable to save the task."
      );
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    setError("");

    try {
      await api.delete(`${API_URL}/${getTaskId(task)}`);
      setTasks((currentTasks) =>
        currentTasks.filter((currentTask) => getTaskId(currentTask) !== getTaskId(task))
      );

      if (getTaskId(editingTask) === getTaskId(task)) {
        closeForm();
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Unable to delete the task."
      );
    }
  };

  const visibleTasks = tasks.filter((task) => {
    const status = normalizeStatus(task.status);
    return (
      activeFilter === "all" ||
      (activeFilter === "todo" && status === "todo") ||
      (activeFilter === "doing" &&
        (status === "doing" || status === "inprogress")) ||
      (activeFilter === "done" &&
        (status === "done" || status === "completed"))
    );
  });

  return (
    <section className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
              Workspace
            </p>
            <h1 className="text-2xl font-semibold text-[#203f68]">Tasks</h1>
          </div>
          {!isFormOpen && (
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setIsFormOpen(true);
              }}
              className="rounded-md bg-[#203f68] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173252]"
            >
              + New Task
            </button>
          )}
        </div>

        <div className="mb-5 flex flex-wrap gap-2" aria-label="Filter tasks">
          {[
            ["all", "All"],
            ["todo", "To do"],
            ["doing", "Doing"],
            ["done", "Done"],
          ].map(([filter, label]) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                activeFilter === filter
                  ? "border-[#b8c8dc] bg-[#e6edf6] text-[#203f68]"
                  : "border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {isFormOpen && (
          <TaskForm
            key={getTaskId(editingTask) ?? "new"}
            task={editingTask}
            onSubmit={handleSave}
            onCancel={closeForm}
          />
        )}

        {loading ? (
          <p className="text-sm text-slate-500">Loading tasks...</p>
        ) : visibleTasks.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleTasks.map((task) => (
              <article
                key={task._id ?? task.id}
                className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <h2 className="mb-3 line-clamp-2 min-h-10 text-sm font-semibold text-slate-800">
                  {task.title}
                </h2>
                <p className="mb-4 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                  {task.description || "No description"}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusColor(task.status)}`}
                  >
                    {task.status}
                  </span>
                  <span className="truncate text-xs font-medium text-slate-500">
                    {task.owner || "Unassigned"}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/tasks/${task._id ?? task.id}`)}
                    className="rounded border border-[#b8c8dc] px-2.5 py-1 text-xs font-medium text-[#203f68] hover:bg-[#edf3fa]"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(task);
                      setIsFormOpen(true);
                    }}
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(task)}
                    className="rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          !error && (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              {tasks.length ? "No tasks match this filter." : "No tasks yet."}
            </div>
          )
        )}
    </section>
  );
};

export default Tasks;