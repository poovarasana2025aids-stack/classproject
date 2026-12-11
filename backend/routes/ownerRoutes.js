
const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const {
    getPendingMembers,
    approveMember,
    rejectMember
} = require("../controller/ownerController");

// All owner routes require login and admin role
router.get(
    "/pending-members",
    authmiddleware,
    authorizedrole("admin"),
    getPendingMembers
);

router.patch(
    "/member/:id/approve",
    authmiddleware,
    authorizedrole("admin"),
    approveMember
);

router.patch(
    "/member/:id/reject",
    authmiddleware,
    authorizedrole("admin"),
    rejectMember
);

module.exports = router;
