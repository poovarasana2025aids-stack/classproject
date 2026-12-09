const User=require("../models/user")
const cloudinary = require("../config/cloudinary");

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

const getuserbyid = async(req,res)=>{
    try{
        const userdata = await User.findById(req.user.id).select("-password");
        if(!userdata){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        res.status(200).json({
            success:true,
            message:"data fetched successfully",
            data:userdata
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
}

const updateuserprofile=async(req,res,next)=>{
    try{
        const {id,name,email,age}=req.body
        const update={}
        if(id===undefined){
            return res.status(400).json({
                success:false,
                message:"need id to update"
            })
        }
        if(name!==undefined)update.name=name
        if(email!==undefined)update.email=email
        if(age!==undefined)update.age=age

        if(Object.keys(update).length===0){
            return res.status(400).json({
                success:false,
                message:"No Valid fields provided for update || No new data to update"
            })
        }
        const updateuser=await User.findByIdAndUpdate(
            id,
            update,
            {
                new:true,
                runValidation:true
            }
        ).select("-password")
        if(!updateuser){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }
        res.status(200).json({
            success:false,
            message:"User profile updated successfully",
            data:updateuser
        })

    }catch(error){
        next(error)
    }
}
const uploadProfilePhoto = async (req, res,next) => {
  try {
    // Check whether an image was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image"
      });
    }

    const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                {
                    folder: "profile-photos",
                    public_id: req.user.id,
                    resource_type: "image",
                    overwrite: true
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            ).end(req.file.buffer);
        });

        const updateUser = await User.findByIdAndUpdate(
            req.user.id,
            {
                profilePhoto: result.secure_url,
                profilePhotoPublicId: result.public_id
            },
            {
                new: true
            }
        );

        if (!updateUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile photo uploaded successfully",
            imageUrl: result.secure_url,
            publicId: result.public_id
        });
  } catch (error) {
    console.error("Profile photo upload error:", error);

   next(error)
  }
};
const getProfilePhoto = async (req, res) => {
  try {
    // Find the authenticated user's document
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Check whether the user has uploaded a photo
    if (!user.profilePhotoKey) {
      return res.status(404).json({
        success: false,
        message: "Profile photo not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo retrieved successfully",
      imageUrl: user.profilePhotoKey
    });

  } catch (error) {
    console.error("Profile photo retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve profile photo"
    });
  }
};
module.exports = {getusers,getuserbyid,updateuserprofile,uploadProfilePhoto, getProfilePhoto};