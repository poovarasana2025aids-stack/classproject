
import { useEffect, useState } from "react";
import API from "../components/api";

export default function Account() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadAccount = async () => {
            try {
                const response = await API.get("/api/users/getuserbyid");
                setUser(response.data.data || null);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load account information."
                );
            } finally {
                setLoading(false);
            }
        };

        loadAccount();
    }, []);

    if (loading) {
        return (
            <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
                Loading account...
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl">
            <div className="mb-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                    Your profile
                </p>

                <h1 className="mt-2 text-3xl font-black text-slate-900">
                    Account
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    View your account details and workspace access.
                </p>
            </div>

            {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {user && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="h-28 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600"></div>

                    <div className="p-6">
                        <div className="-mt-14 mb-5 grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-slate-900 text-3xl font-black text-white">
                            {user.profilePhoto ? (
                                <img
                                    src={user.profilePhoto}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                user.name?.charAt(0)?.toUpperCase()
                            )}
                        </div>

                        <h2 className="text-xl font-black text-slate-900">
                            {user.name}
                        </h2>

                        <p className="text-sm text-slate-500">
                            {user.email}
                        </p>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            {[
                                ["Full name", user.name],
                                ["Email", user.email],
                                ["Age", user.age],
                                ["Role", user.role],
                                ["Approval status", user.approvalStatus]
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="rounded-xl bg-slate-50 p-4"
                                >
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        {label}
                                    </p>

                                    <p className="mt-1 font-semibold capitalize text-slate-800">
                                        {value ?? "—"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
