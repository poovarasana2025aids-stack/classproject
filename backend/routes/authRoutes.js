const express=require("express")
const router=express.Router();
const {registerUser, loginuser}=require("../controller/authController")
const authmiddleware=require("../middleware/authmiddleware");
const authorizedrole=require("../middleware/rolemiddleware");
const { getusers,getuserbyid }=require("../controller/userController");

router.post("/register",registerUser);
router.post("/login",loginuser);
router.get("/getusers",authmiddleware,authorizedrole("admin","user"),getusers)

router.get("/getuserbyid",authmiddleware,getuserbyid)

module.exports = router;