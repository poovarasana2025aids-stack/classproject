import { useState,useEffect } from "react";
//import user from "../../../../backend/models/user";
import API from "../../components/api";
function AdminDashboard() {
const [usedata,setUsedata]=useState([])
    useEffect(()=>{
        const getUsers=async()=>{
        try{ 
        const response=await API.get("/api/users/getusers");
        if(response.data.success===true){ 
            setUsedata(response.data.data)
        }else{
            console.log(response.data.message)
        }
        }catch(error){
            console.log(error.response.data)

        }

        };
        getUsers();
    },[])
    return (
        <>
        <div>Dashboard</div>
        {usedata.length>0? (
        <table>
        <thead>
            <tr>
            <th>Sl.No</th>
            <th>user id</th>
            <th>name</th>
            <th>email</th>
            <th>age</th>
            </tr>
            </thead>
            <tbody>
            {usedata.map((user,index)=>(
                <tr key={user._id}>
                    <td>{index+1}</td>
                    <td>{user._id}</td>
                     <td>{user.name}</td>
                      <td>{user.email}</td>
                       <td>{user.age}</td>

                </tr>
         ))
        }
        </tbody>
        </table>
        ):(
            <h3>No data found</h3>
        )}
        </>
      );
}

export default AdminDashboard;