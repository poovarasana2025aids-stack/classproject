const errorhandlingmiddleware=async(err,req,res,next)=>{
    const statuscode=err.statusCode ||500
    res.status(statuscode).json({
        success:false,
        message:err.message || "Internal server error"
    })
}
module.exports=errorhandlingmiddleware