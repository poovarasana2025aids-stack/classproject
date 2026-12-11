const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: [true,"Name is required"],
        minlength:[3,"Name must contains minimum od 3 characters"]
    },
    email:{ 
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password:{
        type: String,
        required: true,
        minlength:[8,"password must have minimum 8 characters"]
    },
    age:{
        type: Number,
        required: true
    },
    role:{
        type:String,
        default:"user"
    },
    approvalStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "approved"
},
    profilePhoto:{
        type:String,
        default:null
    },
    profilePhotoPublicId:{
        type:String,
        default:null
}
})

module.exports = mongoose.model("User",userSchema);
