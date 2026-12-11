
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import API from "../components/api";

const navigation = [
    {
        path: "/dashboard",
        label: "Dashboard",
        icon: "▦",
        end: true
    },
    {
        path: "/dashboard/team",
        label: "Team",
        icon: "♧"
    },
    {
        path: "/dashboard/tasks",
        label: "Tasks",
        icon: "✓"
    },
    {
        path: "/dashboard/projects",
        label: "Projects",
        icon: "▤"
    },
    {
        path: "/dashboard/settings",
        label: "Settings",
        icon: "⚙"
    },
    {
        path: "/dashboard/account",
        label: "Account",
        icon: "◎"
    }
];

export default function WorkspaceLayout() {
    const navigate = useNavigate();

    const [isAdmin, setIsAdmin] = useState(false);
    const [userName, setUserName] = useState("Workspace member");
    const [userEmail, setUserEmail] = useState("");

   useEffect(() => {
    const loadUser = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/", { replace: true });
            return;
        }

        try {
            const decoded = jwtDecode(token);

            setIsAdmin(decoded.role === "admin");

            const response = await API.get("/api/users/getuserbyid");

            setUserName(response.data.data?.name || "Workspace member");
            setUserEmail(response.data.data?.email || "");

        } catch (error) {
            localStorage.removeItem("token");
            navigate("/", { replace: true });
        }
    };

    loadUser();
}, [navigate]);

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/", { replace: true });
    };

    const navClass = ({ isActive }) => {
        return `
            flex items-center gap-3 rounded-xl px-4 py-3
            text-sm font-semibold transition-all duration-200
            ${
                isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }
        `;
    };

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800">

            {/* Desktop Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-slate-950 px-5 py-7 text-white lg:flex">

                <div className="mb-10 flex items-center gap-3 px-2">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-black shadow-lg">
                        W
                    </div>

                    <div>
                        <h1 className="text-xl font-black tracking-tight">
                            WorkSpace
                        </h1>
                        <p className="text-xs text-slate-400">
                            Team collaboration
                        </p>
                    </div>
                </div>

                <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                    Workspace menu
                </p>

                <nav className="flex flex-1 flex-col gap-2">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={navClass}
                        >
                            <span className="text-lg">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}

                    {isAdmin && (
                        <NavLink
                            to="/adminlayout/memberapprovals"
                            className={({ isActive }) => `
                                mt-4 flex items-center gap-3 rounded-xl px-4 py-3
                                text-sm font-semibold transition
                                ${
                                    isActive
                                        ? "bg-amber-500 text-white"
                                        : "text-amber-200 hover:bg-slate-800"
                                }
                            `}
                        >
                            <span>✦</span>
                            Member approvals
                        </NavLink>
                    )}
                </nav>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-full bg-indigo-500 font-bold">
                            {userName.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold">
                                {userName}
                            </p>

                            <p className="text-xs text-slate-400">
                                {isAdmin ? "Workspace owner" : "Team member"}
                            </p>
                        </div>
                    </div>

                    {userEmail && (
                        <p className="mb-3 truncate text-xs text-slate-400">
                            {userEmail}
                        </p>
                    )}

                    <button
                        onClick={logout}
                        className="w-full rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Main area */}
            <div className="lg:pl-64">

                {/* Top header */}
                <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-xl sm:px-8">

                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                            Team workspace
                        </p>

                        <h2 className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                            Plan together. Deliver together.
                        </h2>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                        <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                        Workspace active
                    </div>
                </header>

                {/* Mobile navigation */}
                <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white p-3 lg:hidden">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) => `
                                whitespace-nowrap rounded-lg px-3 py-2
                                text-xs font-bold transition
                                ${
                                    isActive
                                        ? "bg-indigo-600 text-white"
                                        : "bg-slate-100 text-slate-600"
                                }
                            `}
                        >
                            {item.label}
                        </NavLink>
                    ))}

                    {isAdmin && (
                        <NavLink
                            to="/adminlayout/memberapprovals"
                            className="whitespace-nowrap rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700"
                        >
                            Approvals
                        </NavLink>
                    )}
                </nav>

                {/* Page content */}
                <main className="min-h-[calc(100vh-75px)] p-4 sm:p-7">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
