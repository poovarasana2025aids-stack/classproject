import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom';
import API from "../components/api";
import {jwtDecode} from "jwt-decode";
function Login() {
 // const [email, setEmail] = useState("")
  // const [password, setPassword] = useState("")
 // const [formdata,setFormdata]=useState({
 //   username:"",
  //  password:""
  // })
  const [logindata,setLogindata]=useState({
   // username:"",
    email:"",
    password:""
  })
  const navigate=useNavigate();
const location=useLocation();

/*  function handleChange(e){
    e.preventDefault();
    setFormdata({
      ...formdata,
      [e.target.name]:e.target.value
    })
  }
    */
    function handleChange(e){
   // e.preventDefault();
    setLogindata({
      ...logindata,
      [e.target.name]:e.target.value
    });
  }

  const handlesubmit=async(event)=>{
    event.preventDefault()
       try {
            const response=await API.post("/api/users/login",logindata)
            if (response.data.success===true){
               localStorage.setItem("token",response.data.token)
               const decode=jwtDecode(response.data.token)
               console.log(decode)
               if(decode.role==="admin"){
                alert("Login success")
                navigate("adminlayout/admindashboard",{state:response.data.data})
               }else{ 
                alert("Login Success");
                navigate("/dashboard", {
                    state: response.data.data
                })
            }
        }
      }
        catch (error) {
          alert(error.response?.data?.message)
           console.log("Status code",error.response?.status);
            console.log("backend response",error.response?.data);
            
            
        }
    };

   // console.log("Email:", email)
   // console.log("Password:", password)
   // alert("Login button clicked successfully!")
    //navigate("/dashboard",{
    //  state:formdata
    //})
  

  return (
    <>
     <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handlesubmit} className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Login</h2>
      <div className="mb-5">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
        <input type="email" placeholder="Enter email" name="email" onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
      </div>
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
        <input type="password" placeholder="Enter password" name="password" onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
      </div>
      <button type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-200">Login
      </button>
    </form>
  </div>
  </>
);
}

export default Login
