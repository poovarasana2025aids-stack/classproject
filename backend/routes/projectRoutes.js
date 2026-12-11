
const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const {
    createProject,
    getProjects,
    addProjectMember,
    updateProject,
    removeProjectMember
} = require("../controller/projectController");

router.use(authmiddleware);

// Owner and project members can view their accessible projects
router.get("/", getProjects);

// Only admin can create a project
router.post("/", authorizedrole("admin"), createProject);

// Owner and members with update permission can update project details
router.patch("/:id", updateProject);

// Only admin can add members
router.post(
    "/:id/members",
    authorizedrole("admin"),
    addProjectMember
);

// Only admin can remove members
router.delete(
    "/:id/members/:memberId",
    authorizedrole("admin"),
    removeProjectMember
);

module.exports = router;
