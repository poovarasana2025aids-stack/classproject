const User = require("../models/user")
const bcrypt=require("bcrypt")
const JWT=require("jsonwebtoken")

const registerUser = async(req,res)=>{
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
            age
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
        return res.status(500).json({
            success:false,
            message:"Registration failed",
            data:error.message
        })
    }
}
const loginuser=async(req,res)=>{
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

const token=JWT.sign({
    id:user._id,
    role:"user"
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
        age:user.age
        }
    });
    }catch(error){
        res.status(500).json({
            success: false,
            message: "Login failed"
           //  data: error.message
            
        });
    }
};

const getusers=async(req,res)=>{
    try{
        const users=await User.find().select("-password")
        res.status(200).json({
            success:true,
            message:"data fetched",
            data:users
        })
    }
catch(error){
    res.status(500).json({
        success:false,
        message:"data missing"
    
    });
}
}
module.exports={registerUser, loginuser, getusers}
