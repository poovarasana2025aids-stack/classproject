
const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const {
    getPendingMembers,
    getWorkspaceMembers,
    approveMember,
    rejectMember
} = require("../controller/ownerController");

// Every owner API requires admin authentication
router.use(authmiddleware);
router.use(authorizedrole("admin"));

router.get("/members", getWorkspaceMembers);
router.get("/pending-members", getPendingMembers);

router.patch("/member/:id/approve", approveMember);
router.patch("/member/:id/reject", rejectMember);

module.exports = router;
