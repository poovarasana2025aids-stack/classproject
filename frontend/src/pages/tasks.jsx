
import { useEffect, useState } from "react";
import API from "../components/api";
import { jwtDecode } from "jwt-decode";

const emptyForm = {
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    priority: "Medium",
    projectId: "",
    assignedTo: ""
};

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [form, setForm] = useState(emptyForm);

    const [isAdmin, setIsAdmin] = useState(false);
    const [currentUserId, setCurrentUserId] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [filter, setFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchTasks = async () => {
        try {
            setError("");

            const response = await API.get("/api/tasks");
            setTasks(response.data.data || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load tasks."
            );
        } finally {
            setLoading(false);
        }
    };

    const loadOptions = async (admin) => {
        if (!admin) return;

        try {
            const [projectResponse, memberResponse] = await Promise.all([
                API.get("/api/projects"),
                API.get("/api/owner/members")
            ]);

            setProjects(projectResponse.data.data || []);
            setMembers(memberResponse.data.data || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load project and member options."
            );
        }
    };

    useEffect(() => {
        try {
            const token = localStorage.getItem("token");
            const decoded = token ? jwtDecode(token) : {};

            const admin = decoded.role === "admin";

            setIsAdmin(admin);
            setCurrentUserId(decoded.id || "");

            fetchTasks();
            loadOptions(admin);

        } catch {
            setError("Your login session is invalid. Please log in again.");
            setLoading(false);
        }
    }, []);

    const handleChange = (e) => {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        const start = `${form.startDate}T${form.startTime}`;
        const end = `${form.endDate}T${form.endTime}`;

        if (end <= start) {
            setError("End date and time must be after the start date and time.");
            return;
        }

        setSaving(true);

        try {
            const payload = {
                ...form,
                projectId: form.projectId || null,
                assignedTo: form.assignedTo || undefined
            };

            if (editingId) {
                await API.put(`/api/tasks/${editingId}`, payload);
                setMessage("Task updated successfully.");
            } else {
                await API.post("/api/tasks", payload);
                setMessage("Task created successfully.");
            }

            resetForm();
            await fetchTasks();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save task."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (task) => {
        setForm({
            title: task.title || "",
            description: task.description || "",
            startDate: task.startDate || "",
            endDate: task.endDate || "",
            startTime: task.startTime || "",
            endTime: task.endTime || "",
            priority: task.priority || "Medium",
            projectId: task.projectId?._id || task.projectId || "",
            assignedTo: task.assignedTo?._id || task.assignedTo || ""
        });

        setEditingId(task._id);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            setError("");
            await API.delete(`/api/tasks/${id}`);
            setMessage("Task deleted successfully.");
            await fetchTasks();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete task."
            );
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            setError("");
            await API.put(`/api/tasks/${id}`, { status });
            setMessage("Task status updated.");
            await fetchTasks();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update task status."
            );
        }
    };

    const canEditTask = (task) => {
        if (isAdmin) return true;

        const isCreator =
            String(task.createdBy?._id || task.createdBy || task.userId) ===
            String(currentUserId);

        const hasUpdatePermission =
            task.projectId?.members?.some(item =>
                String(item.user?._id || item.user) === String(currentUserId) &&
                item.permission === "update"
            );

        return isCreator || Boolean(hasUpdatePermission);
    };

    const canDeleteTask = (task) => {
        const creator =
            task.createdBy?._id ||
            task.createdBy ||
            task.userId;

        return String(creator) === String(currentUserId);
    };

    const canUpdateStatus = (task) => {
        const isCreator =
            String(task.createdBy?._id || task.createdBy || task.userId) ===
            String(currentUserId);

        const isAssignee =
            String(task.assignedTo?._id || task.assignedTo || "") ===
            String(currentUserId);

        const hasUpdatePermission =
            task.projectId?.members?.some(item =>
                String(item.user?._id || item.user) === String(currentUserId) &&
                item.permission === "update"
            );

        return isAdmin || isCreator || isAssignee || Boolean(hasUpdatePermission);
    };

    const filteredTasks = filter === "All"
        ? tasks
        : tasks.filter(task => task.status === filter);

    const inputClass = `
        w-full rounded-xl border border-slate-200 bg-white
        px-4 py-3 text-sm outline-none transition
        focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50
    `;

    const statusClass = (status) => {
        if (status === "Completed") {
            return "bg-emerald-50 text-emerald-700";
        }

        if (status === "In Progress") {
            return "bg-sky-50 text-sky-700";
        }

        return "bg-amber-50 text-amber-700";
    };

    return (
        <div className="mx-auto max-w-7xl">

            <div className="mb-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                    Work management
                </p>

                <h1 className="mt-2 text-3xl font-black text-slate-900">
                    Tasks
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Organize work, assign responsibilities and track progress.
                </p>
            </div>

            {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {message && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                    {message}
                </div>
            )}

            {/* Create and edit task form */}
            <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-lg font-bold text-slate-900">
                        {editingId ? "Update task" : "Create a task"}
                    </h2>

                    <p className="text-sm text-slate-500">
                        {isAdmin
                            ? "Create a task and assign it to an approved team member."
                            : "Create a personal task or update your permitted work."}
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 md:grid-cols-2">

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Task title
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

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Description
                            </label>

                            <textarea
                                name="description"
                                rows="3"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe the task..."
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Start date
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
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                End date
                            </label>

                            <input
                                required
                                type="date"
                                name="endDate"
                                value={form.endDate}
                                onChange={handleChange}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Start time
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

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                End time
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

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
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

                        {isAdmin && (
                            <>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Project
                                    </label>

                                    <select
                                        name="projectId"
                                        value={form.projectId}
                                        onChange={handleChange}
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Personal / no project
                                        </option>

                                        {projects.map(project => (
                                            <option
                                                key={project._id}
                                                value={project._id}
                                            >
                                                {project.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Assign to member
                                    </label>

                                    <select
                                        name="assignedTo"
                                        value={form.assignedTo}
                                        onChange={handleChange}
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Assign to myself
                                        </option>

                                        {members.map(member => (
                                            <option
                                                key={member._id}
                                                value={member._id}
                                            >
                                                {member.name} — {member.email}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                ? "Update task"
                                : "Create task"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            {/* Task filters */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-black text-slate-900">
                        Task list
                    </h2>

                    <p className="text-sm text-slate-500">
                        {tasks.length} tasks available
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {["All", "Pending", "In Progress", "Completed"].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`
                                rounded-lg px-4 py-2 text-xs font-bold transition
                                ${
                                    filter === status
                                        ? "bg-indigo-600 text-white"
                                        : "bg-white text-slate-600 hover:bg-indigo-50"
                                }
                            `}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Task cards */}
            {loading ? (
                <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
                    Loading tasks...
                </div>
            ) : filteredTasks.length > 0 ? (
                <div className="grid gap-4 xl:grid-cols-2">
                    {filteredTasks.map(task => (
                        <article
                            key={task._id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="text-lg font-bold text-slate-900">
                                        {task.title}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {task.projectId?.name || "Personal task"}
                                    </p>
                                </div>

                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(task.status)}`}>
                                    {task.status}
                                </span>
                            </div>

                            <p className="mt-4 text-sm leading-6 text-slate-600">
                                {task.description || "No description provided."}
                            </p>

                            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                                <div>
                                    <p className="text-slate-400">Start</p>
                                    <p className="mt-1 font-semibold text-slate-700">
                                        {task.startDate} · {task.startTime}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-400">Due</p>
                                    <p className="mt-1 font-semibold text-slate-700">
                                        {task.endDate} · {task.endTime}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-400">Priority</p>
                                    <p className="mt-1 font-semibold text-slate-700">
                                        {task.priority}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-400">Assigned to</p>
                                    <p className="mt-1 truncate font-semibold text-slate-700">
                                        {task.assignedTo?.name || "Me"}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                {canUpdateStatus(task) ? (
                                    <select
                                        value={task.status}
                                        onChange={e =>
                                            handleStatusChange(task._id, e.target.value)
                                        }
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                ) : (
                                    <span className="text-xs text-slate-400">
                                        View only
                                    </span>
                                )}

                                <div className="flex gap-2">
                                    {canEditTask(task) && (
                                        <button
                                            onClick={() => handleEdit(task)}
                                            className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                                        >
                                            Edit
                                        </button>
                                    )}

                                    {canDeleteTask(task) && (
                                        <button
                                            onClick={() => handleDelete(task._id)}
                                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <h2 className="font-bold text-slate-900">
                        No tasks found
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Create a task or change the selected filter.
                    </p>
                </div>
            )}
        </div>
    );
}
