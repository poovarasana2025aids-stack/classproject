
import { useEffect, useState } from "react";
import API from "../../components/api";

function MemberApprovals() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState("");

    const getPendingMembers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/api/owner/pending-members");

            if (response.data.success) {
                setMembers(response.data.data);
            } else {
                setError(response.data.message || "Unable to fetch members");
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load pending members"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getPendingMembers();
    }, []);

    const handleApproval = async (id, action) => {
        try {
            setProcessingId(id);
            setError("");

            const response = await API.patch(
                `/api/owner/member/${id}/${action}`
            );

            if (response.data.success) {
                setMembers((previousMembers) =>
                    previousMembers.filter((member) => member._id !== id)
                );
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                `Failed to ${action} member`
            );
        } finally {
            setProcessingId("");
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-6">
            <div className="mx-auto max-w-6xl">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">
                            Member Approvals
                        </h1>
                        <p className="mt-1 text-slate-500">
                            Review and manage new member registrations.
                        </p>
                    </div>

                    <button
                        onClick={getPendingMembers}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
                        {error}
                    </div>
                )}

                <div className="overflow-hidden rounded-xl bg-white shadow">
                    {loading ? (
                        <p className="p-6 text-center text-slate-500">
                            Loading pending members...
                        </p>
                    ) : members.length === 0 ? (
                        <p className="p-6 text-center text-slate-500">
                            No pending member registrations found.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-sm text-slate-600">
                                    <tr>
                                        <th className="p-4">Sl.No</th>
                                        <th className="p-4">Name</th>
                                        <th className="p-4">Email</th>
                                        <th className="p-4">Age</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {members.map((member, index) => (
                                        <tr
                                            key={member._id}
                                            className="border-t border-slate-100"
                                        >
                                            <td className="p-4">{index + 1}</td>
                                            <td className="p-4 font-medium text-slate-800">
                                                {member.name}
                                            </td>
                                            <td className="p-4 text-slate-600">
                                                {member.email}
                                            </td>
                                            <td className="p-4">{member.age}</td>
                                            <td className="p-4">
                                                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                                                    Pending
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        disabled={processingId === member._id}
                                                        onClick={() =>
                                                            handleApproval(member._id, "approve")
                                                        }
                                                        className="rounded-lg bg-green-600 px-3 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        disabled={processingId === member._id}
                                                        onClick={() =>
                                                            handleApproval(member._id, "reject")
                                                        }
                                                        className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MemberApprovals;
