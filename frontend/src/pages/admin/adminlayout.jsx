
import { Link, Outlet } from "react-router-dom";

function Admin() {
    return (
        <div className="min-h-screen bg-slate-100">
            <nav className="flex flex-wrap items-center gap-6 bg-slate-900 px-6 py-4 text-white shadow">
                <Link
                    to="/adminlayout/admindashboard"
                    className="hover:text-blue-300"
                >
                    Dashboard
                </Link>

                <Link
                    to="/adminlayout/userdetails"
                    className="hover:text-blue-300"
                >
                    User Details
                </Link>

                <Link
                    to="/adminlayout/memberapprovals"
                    className="hover:text-blue-300"
                >
                    Member Approvals
                </Link>

                <Link
                    to="/adminlayout/adminsettings"
                    className="hover:text-blue-300"
                >
                    Settings
                </Link>
            </nav>

            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default Admin;
