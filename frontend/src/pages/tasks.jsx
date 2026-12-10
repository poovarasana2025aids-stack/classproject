
import { useEffect, useState } from "react";
import API from "../components/api";

const emptyForm = {
  title: "",
  description: "",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  priority: "Medium",
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH ALL TASKS
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/api/tasks");

      console.log("TASK API RESPONSE:", response.data);

      setTasks(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("FETCH TASKS ERROR:", err);

      if (err.response) {
        console.error("STATUS:", err.response.status);
        console.error("SERVER RESPONSE:", err.response.data);

        setError(
          err.response.data?.message ||
          `Server error: ${err.response.status}`
        );
      } else {
        setError(
          "Cannot connect to the backend. Check whether your server is running."
        );
      }

      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // RESET FORM
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  // CREATE OR UPDATE TASK
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const start = `${form.startDate}T${form.startTime}`;
    const end = `${form.endDate}T${form.endTime}`;

    if (end <= start) {
      setError(
        "End date and time must be after the start date and time."
      );
      return;
    }

    try {
      if (editingId) {
        await API.put(`/api/tasks/${editingId}`, form);
        console.log("TASK UPDATED SUCCESSFULLY");
      } else {
        await API.post("/api/tasks", form);
        console.log("TASK CREATED SUCCESSFULLY");
      }

      resetForm();
      await fetchTasks();
    } catch (err) {
      console.error("SAVE TASK ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to save task."
      );
    }
  };

  // EDIT TASK
  const handleEdit = (task) => {
    setForm({
      title: task.title,
      description: task.description || "",
      startDate: task.startDate,
      endDate: task.endDate,
      startTime: task.startTime,
      endTime: task.endTime,
      priority: task.priority,
    });

    setEditingId(task._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE TASK
  const handleDelete = async (id) => {
    if (
      !window.confirm("Are you sure you want to delete this task?")
    ) {
      return;
    }

    try {
      await API.delete(`/api/tasks/${id}`);
      console.log("TASK DELETED SUCCESSFULLY");

      await fetchTasks();
    } catch (err) {
      console.error("DELETE TASK ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete task."
      );
    }
  };

  // UPDATE TASK STATUS
  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/api/tasks/${id}`, { status });

      console.log("TASK STATUS UPDATED:", status);

      await fetchTasks();
    } catch (err) {
      console.error("UPDATE STATUS ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update status."
      );
    }
  };

  // FILTER TASKS
  const filteredTasks =
    filter === "All"
      ? tasks
      : tasks.filter((task) => task.status === filter);

  // TASK COUNTS
  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  // FORMAT DATE
  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  // FORMAT TIME
  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              My Tasks
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Organize your work and manage your schedule.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            + Add New Task
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Tasks",
              value: tasks.length,
              color: "text-slate-900",
            },
            {
              label: "Pending",
              value: pending,
              color: "text-amber-600",
            },
            {
              label: "In Progress",
              value: inProgress,
              color: "text-blue-600",
            },
            {
              label: "Completed",
              value: completed,
              color: "text-green-600",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {item.label}
              </p>

              <p className={`mt-2 text-3xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* CREATE / EDIT FORM */}
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <h2 className="mb-6 text-xl font-bold text-slate-800">
            {editingId ? "Edit Task" : "Create New Task"}
          </h2>

          {/* TASK TITLE */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Task Title
            </label>

            <input
              required
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
              className={inputClass}
            />
          </div>

          {/* DESCRIPTION */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="3"
              placeholder="Describe your task..."
              className={inputClass}
            />
          </div>

          {/* START SCHEDULE */}
          <div className="mb-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Start Schedule
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-600">
                  Start Date
                </label>

                <input
                  required
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-600">
                  Start Time
                </label>

                <input
                  required
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* END SCHEDULE */}
          <div className="mb-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              End Schedule
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-600">
                  End Date
                </label>

                <input
                  required
                  type="date"
                  name="endDate"
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-600">
                  End Time
                </label>

                <input
                  required
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* PRIORITY */}
          <div className="mb-6 max-w-sm">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Priority
            </label>

            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* FORM BUTTONS */}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {editingId ? "Update Task" : "Create Task"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg bg-slate-100 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* TASK LIST */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {/* LIST HEADER */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
            <h2 className="text-lg font-bold text-slate-800">
              Scheduled Tasks
            </h2>

            {/* FILTER BUTTONS */}
            <div className="flex flex-wrap gap-2">
              {["All", "Pending", "In Progress", "Completed"].map(
                (status) => (
                  <button
                    type="button"
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                      filter === status
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
          </div>

          {/* LOADING / EMPTY / TASKS */}
          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Loading tasks...
            </p>
          ) : filteredTasks.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-slate-700">
                No tasks found
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Create a task to start organizing your schedule.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-col justify-between gap-5 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                >
                  {/* TASK DETAILS */}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {task.description}
                      </p>
                    )}

                    {/* DATE AND TIME */}
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span>
                        <span className="mr-1">📅</span>
                        {formatDate(task.startDate)} –{" "}
                        {formatDate(task.endDate)}
                      </span>

                      <span>
                        <span className="mr-1">🕒</span>
                        {formatTime(task.startTime)} –{" "}
                        {formatTime(task.endTime)}
                      </span>
                    </div>

                    {/* PRIORITY AND STATUS */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          task.priority === "High"
                            ? "bg-red-100 text-red-700"
                            : task.priority === "Medium"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {task.priority} Priority
                      </span>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {task.status}
                      </span>
                    </div>
                  </div>

                  {/* TASK ACTIONS */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task._id, e.target.value)
                      }
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-blue-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleEdit(task)}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(task._id)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
