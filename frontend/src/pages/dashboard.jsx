
{/*}
import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../components/api.js";

function Dashboard(){
const location=useLocation();
const [userdata,setUserdata]=useState("");
const [loading,setLoading]=useState(true);
const [error,setError]=useState("");
// function displaydata(){
   // setUserdata(location.state);
   // console.log(userdata);
// }
useEffect(()=>{
    const fetchuser=async()=>{
        try{
            const token=localStorage.getItem("token");
            if(!token){
                    setError("Please login first");
                    return;
                }
                const response = await API.get("/api/users/getuserbyid",{headers:
                     {Authorization: `Bearer ${token}`}})
setUserdata(response.data.data);
   // console.log(userdata);
    }catch(error){
                setError(error.response?.data?.message ||"Unable to fetch user details")
            }finally{
                setLoading(false)
            }
        }
        fetchuser();

},[]);

    if(loading){
        return <h2>Loading profile...</h2>;
    }
    if(error){
        return <h2>{error}</h2>;
    }
//const checkendpoint=async()=>{
 //   const response=await API.get("/api/users/getuserbyid");
  //  console.log(response.data)

return (
        <>
        <h1>Dashboard Page</h1>
        <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-2xl font-bold mb-4"> User Profile</h2>
            <label>Name: </label>
            <p>{userdata?.name}</p>
            <label>Email: </label>
            <p>{userdata?.email}</p>
            <label>Age: </label>
            <p>{userdata?.age}</p>
            <label>Role: </label>
            <p>{userdata?.role}</p>
        </div>
        
        { /*  <button onClick={userdata}>Button</button> 
        <button>{userdata.username}</button><br/>
        <button>{userdata.password}</button><br/>
 <button onClick={checkendpoint}>Check API</button>

        </>
    );
}

export default Dashboard
*/}


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../components/api";

export default function Dashboard() {
    const [profile, setProfile] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                setError("");

                const [userRes, taskRes, projectRes] = await Promise.all([
                    API.get("/api/users/getuserbyid"),
                    API.get("/api/tasks"),
                    API.get("/api/projects")
                ]);

                setProfile(userRes.data.data || null);
                setTasks(taskRes.data.data || []);
                setProjects(projectRes.data.data || []);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load workspace dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const inProgress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const stats = [
        {
            label: "My tasks",
            value: tasks.length,
            note: "Available to you",
            color: "from-indigo-500 to-violet-500"
        },
        {
            label: "In progress",
            value: inProgress,
            note: "Currently working",
            color: "from-sky-500 to-cyan-500"
        },
        {
            label: "Completed",
            value: completed,
            note: "Work finished",
            color: "from-emerald-500 to-teal-500"
        },
        {
            label: "Projects",
            value: projects.length,
            note: "Shared projects",
            color: "from-orange-500 to-rose-500"
        }
    ];

    if (loading) {
        return (
            <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
                <p className="font-semibold text-slate-600">
                    Loading your workspace...
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl">

            {/* Welcome banner */}
            <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-indigo-700 p-7 text-white shadow-xl sm:p-10">

                <div className="relative z-10 max-w-2xl">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-indigo-200">
                        Your workspace
                    </p>

                    <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                        Welcome back{profile?.name ? `, ${profile.name}` : ""}!
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                        Bring your team, projects and daily tasks together
                        in one organized place.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            to="/dashboard/tasks"
                            className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-800 shadow transition hover:bg-indigo-50"
                        >
                            View my tasks
                        </Link>

                        <Link
                            to="/dashboard/projects"
                            className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                        >
                            Explore projects
                        </Link>
                    </div>
                </div>

                <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10"></div>

                <div className="pointer-events-none absolute -bottom-40 right-36 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl"></div>
            </section>

            {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(item => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >
                        <div className={`mb-4 h-1.5 w-14 rounded-full bg-gradient-to-r ${item.color}`}></div>

                        <p className="text-sm font-medium text-slate-500">
                            {item.label}
                        </p>

                        <p className="mt-1 text-3xl font-black text-slate-900">
                            {item.value}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            {item.note}
                        </p>
                    </div>
                ))}
            </div>

            {/* Task and progress sections */}
            <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Recent tasks
                            </h2>

                            <p className="text-sm text-slate-500">
                                Your latest assigned work
                            </p>
                        </div>

                        <Link
                            to="/dashboard/tasks"
                            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                            View all →
                        </Link>
                    </div>

                    {tasks.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {tasks.slice(0, 5).map(task => (
                                <div
                                    key={task._id}
                                    className="flex items-center justify-between gap-3 py-4"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-800">
                                            {task.title}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            {task.projectId?.name || "Personal task"}
                                            {" · "}
                                            Due {task.endDate}
                                        </p>
                                    </div>

                                    <span className={`
                                        shrink-0 rounded-full px-3 py-1 text-xs font-semibold
                                        ${
                                            task.status === "Completed"
                                                ? "bg-emerald-50 text-emerald-700"
                                                : task.status === "In Progress"
                                                ? "bg-sky-50 text-sky-700"
                                                : "bg-amber-50 text-amber-700"
                                        }
                                    `}>
                                        {task.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                            No tasks yet. Your assigned tasks will appear here.
                        </p>
                    )}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">
                        Work overview
                    </h2>

                    <p className="mb-5 text-sm text-slate-500">
                        Your current task progress
                    </p>

                    {[
                        ["Pending", pending, "bg-amber-400"],
                        ["In progress", inProgress, "bg-sky-500"],
                        ["Completed", completed, "bg-emerald-500"]
                    ].map(([label, value, color]) => (
                        <div key={label} className="mb-5">
                            <div className="mb-2 flex justify-between text-sm">
                                <span className="font-medium text-slate-600">
                                    {label}
                                </span>

                                <span className="font-bold text-slate-900">
                                    {value}
                                </span>
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className={`h-full rounded-full ${color}`}
                                    style={{
                                        width: `${
                                            tasks.length
                                                ? (value / tasks.length) * 100
                                                : 0
                                        }%`
                                    }}
                                ></div>
                            </div>
                        </div>
                    ))}

                    <Link
                        to="/dashboard/team"
                        className="mt-2 block rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    >
                        Meet your workspace team →
                    </Link>
                </section>
            </div>
        </div>
    );
}


