const User = require("../models/user")
const bcrypt=require("bcrypt")
const JWT=require("jsonwebtoken")

const registerUser = async(req,res,next)=>{
    try{
        const {name,email,password,age}=req.body
      //  if(!name || !email || !password || !age){
        //    return res.status(400).json({
          //      success:false,
            //    message:"All fields are required"
         //   })
     //   }
        const existinguser=await User.findOne({email})
        { /* console.log(existinguser) */}
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"User already exists",
                data:email
            })
        }
        const hashedpassword=await bcrypt.hash(password,10);

        const data=new User({
            name,
            email,
            password:hashedpassword,
            age,
            role: "user",
            approvalStatus: "pending"
        })
        await data.save()
        return  res.status(200).json({
            success:true,
            message:"Data stored successfully",
            data:data
        })

    }catch(error){
        if(error.name=="Validation error"){
            return res.status(400).json({
                success:false,
                message:"Validation error",
                data: error.message
            })
        }
        if(error.code===11000){
            return res.status(409).json({
                success:false,
                message:"Email already exists",
                data: error.message
            })
        }
        next(error)
      //  return res.status(500).json({
         //   success:false,
           // message:"Registration failed",
            //data:error.message
        }
    }

const loginuser=async(req,res,next)=>{
    try{
    const {email,password}=req.body;
    // const hashedpassword=await bcrypt.hash(password,10);
       // if(!email ||!password){
         //   return res.status(400).json({
           //     success:false,
             //   message:"email and password are required"
      //      })
       // }
    
    const user=await User.findOne({email})
    if (!user){
        return res.status(400).json({
            success:false,
            message:"no user id found"
        })
    }

    const validpassword=await bcrypt.compare(
        password,user.password
    )
    if(!validpassword){
        return res.status(400).json({
            sucess:false,
            message:"password is wrong"

        });
}
if (user.approvalStatus === "pending") {
    return res.status(403).json({
        success: false,
        message: "Your account is waiting for owner approval"
    })
}

if (user.approvalStatus === "rejected") {
    return res.status(403).json({
        success: false,
        message: "Your account registration was rejected"
    })
}

const token=JWT.sign({
    id:user._id,
    role:user.role
},
process.env.JWT_SECRET,{
    expiresIn:"1d"
})
console.log(token)
res.status(200).json({
    success:true,
    message:"Login success",
    token:token,
    user:{
        id:user._id,
        name:user.name,
        email:user.email,
        age:user.age,
        role: user.role,
        approvalStatus: user.approvalStatus,
        profilePhoto: user.profilePhoto
        }
    });
    }catch(error){
        next(error)
       // res.status(500).json({
         //   success: false,
           // message: "Login failed"
           //  data: error.messag
            
        }
    }



module.exports={registerUser,loginuser}
