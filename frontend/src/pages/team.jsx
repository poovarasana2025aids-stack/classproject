
import { useEffect, useState } from "react";
import API from "../components/api";
import { jwtDecode } from "jwt-decode";
import { Link } from "react-router-dom";

export default function Team() {
    const [members, setMembers] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadMembers = async () => {
            try {
                const token = localStorage.getItem("token");
                const decoded = token ? jwtDecode(token) : {};
                const admin = decoded.role === "admin";

                setIsAdmin(admin);

                const projectResponse = await API.get("/api/projects");
                const projects = projectResponse.data.data || [];

                if (admin) {
                    const response = await API.get("/api/owner/members");
                    setMembers(response.data.data || []);
                } else {
                    // Collect members and owners from projects shared with this user
                    const uniqueMembers = new Map();

                    projects.forEach(project => {
                        if (project.owner?._id) {
                            uniqueMembers.set(
                                project.owner._id,
                                project.owner
                            );
                        }

                        (project.members || []).forEach(item => {
                            if (item.user?._id) {
                                uniqueMembers.set(
                                    item.user._id,
                                    item.user
                                );
                            }
                        });
                    });

                    setMembers(Array.from(uniqueMembers.values()));
                }

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load team members."
                );
            } finally {
                setLoading(false);
            }
        };

        loadMembers();
    }, []);

    return (
        <div className="mx-auto max-w-7xl">

            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                        People & collaboration
                    </p>

                    <h1 className="mt-2 text-3xl font-black text-slate-900">
                        Your team
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        {isAdmin
                            ? "Manage approved members and bring them into your projects."
                            : "People sharing projects with you appear here."}
                    </p>
                </div>

                {isAdmin && (
                    <Link
                        to="/adminlayout/memberapprovals"
                        className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                    >
                        Review registrations
                    </Link>
                )}
            </div>

            {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
                    Loading team members...
                </div>
            ) : members.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {members.map(member => (
                        <article
                            key={member._id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                        >
                            <div className="flex items-center gap-4">
                                {member.profilePhoto ? (
                                    <img
                                        src={member.profilePhoto}
                                        alt={member.name}
                                        className="h-12 w-12 rounded-2xl object-cover"
                                    />
                                ) : (
                                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white">
                                        {member.name?.charAt(0)?.toUpperCase() || "M"}
                                    </div>
                                )}

                                <div className="min-w-0">
                                    <h2 className="truncate font-bold text-slate-900">
                                        {member.name || "Team member"}
                                    </h2>

                                    <p className="truncate text-sm text-slate-500">
                                        {member.email || ""}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                <span className="text-xs text-slate-500">
                                    Workspace member
                                </span>

                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                    Approved
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600">
                        ♧
                    </div>

                    <h2 className="font-bold text-slate-900">
                        No team members to display
                    </h2>

                    <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                        {isAdmin
                            ? "Ask your friends to register using your deployed website. Approve their accounts, then add them to a project."
                            : "Your project teammates will appear here when a project is shared with you."}
                    </p>
                </div>
            )}
        </div>
    );
}
