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
 <button onClick={checkendpoint}>Check API</button>*/}

        </>
    );
}

export default Dashboard