const express = require("express")
const cors = require("cors")

const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
//connectDB()

const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")
const taskRoutes = require("./routes/taskRoutes");
const ownerRoutes = require("./routes/ownerRoutes")
const projectRoutes = require("./routes/projectRoutes");
const errorhandlingmiddleware = require("./middleware/errorhandlingmiddleware")
const limiter = require("./middleware/ratelimitmiddleware")
const app = express()

const allowedorigins=[
     "http://localhost:5173",
     "https://classproject-ochre.vercel.app"
]
const corsOptions={
    origin:function(origin,callback){
        if(!origin){
            return callback(null,true)
        }
        if(allowedorigins.includes(origin)){
            callback(null,true)
        }else{
            callback(new Error("Not allowed by CORS"))
        }
    },
    method:["GET","POST","PUT","DELETE","PATCH"],
    allowedheader:["Content-type","Authorization"]

}

app.use(cors(corsOptions))
app.use(express.json())

//app.use("/api/users/login",limiter)
//app.use("/api/users/register",limiter)
app.use("/api/users",limiter, userRoutes);
app.use("/api/users",limiter, authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/projects", projectRoutes);
app.use(errorhandlingmiddleware)

connectDB().then(()=>{
app.listen(5001,()=>{
    console.log("Server is running on port 5001")
})
})