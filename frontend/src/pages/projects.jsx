
import { useEffect, useState } from "react";
import API from "../components/api";
import { jwtDecode } from "jwt-decode";

const emptyForm = {
    name: "",
    description: "",
    status: "Planning",
    startDate: "",
    dueDate: ""
};

export default function Projects() {
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [emailByProject, setEmailByProject] = useState({});
    const [permissionByProject, setPermissionByProject] = useState({});
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadProjects = async () => {
        try {
            setError("");

            const projectResponse = await API.get("/api/projects");
            setProjects(projectResponse.data.data || []);

            try {
                const memberResponse = await API.get("/api/owner/members");
                setMembers(memberResponse.data.data || []);
            } catch {
                // Regular members are not allowed to call the owner members API
                setMembers([]);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load projects."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        try {
            const token = localStorage.getItem("token");
            const decoded = token ? jwtDecode(token) : {};
            setIsAdmin(decoded.role === "admin");
        } catch {
            setIsAdmin(false);
        }

        loadProjects();
    }, []);

    const handleCreateProject = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (
            form.startDate &&
            form.dueDate &&
            form.dueDate < form.startDate
        ) {
            setError("Due date cannot be before the start date.");
            return;
        }

        try {
            await API.post("/api/projects", form);

            setForm(emptyForm);
            setMessage("Project created successfully.");

            await loadProjects();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create project."
            );
        }
    };

    const handleAddMember = async (projectId) => {
        setError("");
        setMessage("");

        const email = emailByProject[projectId];

        if (!email) {
            setError("Select a member email first.");
            return;
        }

        try {
            await API.post(`/api/projects/${projectId}/members`, {
                email,
                permission: permissionByProject[projectId] || "read"
            });

            setEmailByProject(previous => ({
                ...previous,
                [projectId]: ""
            }));

            setMessage("Member added to the project successfully.");

            await loadProjects();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add member."
            );
        }
    };

    const inputClass = `
        w-full rounded-xl border border-slate-200 bg-white
        px-4 py-3 text-sm outline-none transition
        focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50
    `;

    return (
        <div className="mx-auto max-w-7xl">

            <div className="mb-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                    Planning & delivery
                </p>

                <h1 className="mt-2 text-3xl font-black text-slate-900">
                    Projects
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Create projects, invite approved team members and control their access.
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

            {/* Owner create project form */}
            {isAdmin && (
                <form
                    onSubmit={handleCreateProject}
                    className="mb-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-slate-900">
                            Create a project
                        </h2>

                        <p className="text-sm text-slate-500">
                            Set up a shared space for your team's work.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <input
                            required
                            className={inputClass}
                            placeholder="Project name"
                            value={form.name}
                            onChange={e =>
                                setForm({ ...form, name: e.target.value })
                            }
                        />

                        <select
                            className={inputClass}
                            value={form.status}
                            onChange={e =>
                                setForm({ ...form, status: e.target.value })
                            }
                        >
                            <option>Planning</option>
                            <option>Active</option>
                            <option>On Hold</option>
                            <option>Completed</option>
                        </select>

                        <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-600">
                                Start date
                            </label>

                            <input
                                type="date"
                                className={inputClass}
                                value={form.startDate}
                                onChange={e =>
                                    setForm({ ...form, startDate: e.target.value })
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-600">
                                Due date
                            </label>

                            <input
                                type="date"
                                className={inputClass}
                                value={form.dueDate}
                                onChange={e =>
                                    setForm({ ...form, dueDate: e.target.value })
                                }
                            />
                        </div>

                        <textarea
                            rows="3"
                            className={`${inputClass} md:col-span-2`}
                            placeholder="Project description"
                            value={form.description}
                            onChange={e =>
                                setForm({ ...form, description: e.target.value })
                            }
                        />
                    </div>

                    <button
                        type="submit"
                        className="mt-4 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                    >
                        + Create project
                    </button>
                </form>
            )}

            {/* Project list */}
            {loading ? (
                <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
                    Loading projects...
                </div>
            ) : (
                <>
                    <div className="grid gap-5 xl:grid-cols-2">
                        {projects.map(project => (
                            <article
                                key={project._id}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                            >
                                <div className="h-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"></div>

                                <div className="p-6">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                                                Project
                                            </span>

                                            <h2 className="mt-1 text-xl font-black text-slate-900">
                                                {project.name}
                                            </h2>
                                        </div>

                                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                                            {project.status}
                                        </span>
                                    </div>

                                    <p className="mt-3 min-h-10 text-sm leading-6 text-slate-500">
                                        {project.description || "No description added."}
                                    </p>

                                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                                        <span>
                                            Start: {project.startDate
                                                ? new Date(project.startDate).toLocaleDateString()
                                                : "Not set"}
                                        </span>

                                        <span>
                                            Due: {project.dueDate
                                                ? new Date(project.dueDate).toLocaleDateString()
                                                : "Not set"}
                                        </span>

                                        <span>
                                            {project.members?.length || 0} members
                                        </span>
                                    </div>

                                    <div className="mt-5 border-t border-slate-100 pt-4">
                                        <p className="mb-3 text-sm font-bold text-slate-800">
                                            Project team
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {project.members?.map(item => (
                                                <span
                                                    key={item.user?._id || item.user}
                                                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700"
                                                >
                                                    {item.user?.name || item.user?.email || "Member"}
                                                    {" · "}
                                                    {item.permission}
                                                </span>
                                            ))}

                                            {!project.members?.length && (
                                                <span className="text-xs text-slate-400">
                                                    No members added yet.
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Owner-only member controls */}
                                    {isAdmin && (
                                        <div className="mt-5 rounded-xl bg-slate-50 p-4">
                                            <p className="mb-3 text-sm font-bold text-slate-800">
                                                Add an approved member
                                            </p>

                                            <div className="grid gap-2 sm:grid-cols-2">
                                                <select
                                                    className={inputClass}
                                                    value={emailByProject[project._id] || ""}
                                                    onChange={e =>
                                                        setEmailByProject(previous => ({
                                                            ...previous,
                                                            [project._id]: e.target.value
                                                        }))
                                                    }
                                                >
                                                    <option value="">
                                                        Select member email
                                                    </option>

                                                    {members.map(member => (
                                                        <option
                                                            key={member._id}
                                                            value={member.email}
                                                        >
                                                            {member.name} — {member.email}
                                                        </option>
                                                    ))}
                                                </select>

                                                <select
                                                    className={inputClass}
                                                    value={permissionByProject[project._id] || "read"}
                                                    onChange={e =>
                                                        setPermissionByProject(previous => ({
                                                            ...previous,
                                                            [project._id]: e.target.value
                                                        }))
                                                    }
                                                >
                                                    <option value="read">
                                                        View only
                                                    </option>

                                                    <option value="update">
                                                        Can update
                                                    </option>
                                                </select>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleAddMember(project._id)}
                                                disabled={!emailByProject[project._id]}
                                                className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                Add to project
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    {!projects.length && (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                            <h2 className="font-bold text-slate-900">
                                No projects yet
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                {isAdmin
                                    ? "Create your first project above to start inviting approved members."
                                    : "Projects shared with you will appear here."}
                            </p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
