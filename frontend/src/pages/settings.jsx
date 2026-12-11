
export default function Settings() {
    return (
        <div className="mx-auto max-w-5xl">
            <div className="mb-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                    Preferences
                </p>

                <h1 className="mt-2 text-3xl font-black text-slate-900">
                    Settings
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Workspace preferences and account security.
                </p>
            </div>

            <div className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-xl text-indigo-600">
                            ⚙
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">
                                Workspace access
                            </h2>

                            <p className="text-sm text-slate-500">
                                Manage your collaboration permissions.
                            </p>
                        </div>
                    </div>

                    <p className="mt-5 text-sm leading-6 text-slate-600">
                        Your account access is controlled by the workspace owner.
                        Members can view or update project work according to the
                        permissions assigned to them.
                    </p>

                    <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-800">
                        For changes to your account role or workspace access,
                        contact the workspace owner.
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="font-bold text-slate-900">
                        Account security
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        Your account is protected using password hashing and
                        token-based authentication. Never share your password
                        or login token with another person.
                    </p>
                </section>
            </div>
        </div>
    );
}
