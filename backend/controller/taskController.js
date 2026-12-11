
const mongoose = require("mongoose");
const Task = require("../models/task");
const Project = require("../models/project");
const User = require("../models/user");

// CREATE TASK
// Admin can assign tasks to approved members.
// A normal member can create a task only for themselves.
const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            startDate,
            endDate,
            startTime,
            endTime,
            priority,
            projectId,
            assignedTo
        } = req.body;

        if (!title || !startDate || !endDate || !startTime || !endTime) {
            return res.status(400).json({
                success: false,
                message: "Title, dates and times are required"
            });
        }

        let assigneeId = req.user.id;
        let linkedProject = null;

        if (req.user.role === "admin") {
            // Check project if supplied
            if (projectId) {
                if (!mongoose.isValidObjectId(projectId)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid project ID"
                    });
                }

                linkedProject = await Project.findOne({
                    _id: projectId,
                    owner: req.user.id
                });

                if (!linkedProject) {
                    return res.status(404).json({
                        success: false,
                        message: "Project not found or you are not its owner"
                    });
                }
            }

            // Check the selected member
            if (assignedTo) {
                if (!mongoose.isValidObjectId(assignedTo)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid member ID"
                    });
                }

                const member = await User.findOne({
                    _id: assignedTo,
                    approvalStatus: "approved",
                    role: { $ne: "admin" }
                });

                if (!member) {
                    return res.status(404).json({
                        success: false,
                        message: "Approved member not found"
                    });
                }

                // If task belongs to a project, member must be part of it
                if (
                    linkedProject &&
                    !linkedProject.members.some(
                        item => String(item.user) === String(assignedTo)
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Add this member to the project before assigning a task"
                    });
                }

                assigneeId = assignedTo;
            }
        } else {
            // Normal members cannot assign tasks to other users
            if (
                assignedTo &&
                String(assignedTo) !== String(req.user.id)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Only the owner can assign tasks to other members"
                });
            }

            // Members can create tasks only in projects where they have update access
            if (projectId) {
                linkedProject = await Project.findOne({
                    _id: projectId,
                    "members.user": req.user.id
                });

                if (!linkedProject) {
                    return res.status(403).json({
                        success: false,
                        message: "You do not have access to this project"
                    });
                }

                const membership = linkedProject.members.find(
                    item => String(item.user) === String(req.user.id)
                );

                if (!membership || membership.permission !== "update") {
                    return res.status(403).json({
                        success: false,
                        message: "You have read-only access to this project"
                    });
                }
            }
        }

        const task = new Task({
            userId: req.user.id,
            createdBy: req.user.id,
            assignedTo: assigneeId,
            projectId: linkedProject ? linkedProject._id : null,
            title,
            description,
            startDate,
            endDate,
            startTime,
            endTime,
            priority
        });

        await task.save();

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// GET TASKS
// Owner sees tasks they created.
// Members see tasks assigned to them and tasks in shared projects.
const getTasks = async (req, res) => {
    try {
        const memberProjects = await Project.find({
            "members.user": req.user.id
        }).select("_id");

        const projectIds = memberProjects.map(project => project._id);

        const tasks = await Task.find({
            $or: [
                { userId: req.user.id },
                { assignedTo: req.user.id },
                { projectId: { $in: projectIds } }
            ]
        })
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email profilePhoto")
            .populate("projectId", "name members")
            .sort({ startDate: 1, startTime: 1 });

        return res.status(200).json({
            success: true,
            data: tasks
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ONE TASK
const getTaskById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const memberProjects = await Project.find({
            "members.user": req.user.id
        }).select("_id");

        const projectIds = memberProjects.map(project => project._id);

        const task = await Task.findOne({
            _id: req.params.id,
            $or: [
                { userId: req.user.id },
                { assignedTo: req.user.id },
                { projectId: { $in: projectIds } }
            ]
        })
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email profilePhoto")
            .populate("projectId", "name members");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE TASK
const updateTask = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const isCreator =
            String(task.createdBy || task.userId) === String(req.user.id);

        const isAssignee =
            String(task.assignedTo || "") === String(req.user.id);

        let membership = null;

        if (task.projectId) {
            const project = await Project.findById(task.projectId);

            if (project) {
                membership = project.members.find(
                    item => String(item.user) === String(req.user.id)
                );
            }
        }

        const canUpdateProject =
            membership && membership.permission === "update";

        // User must be creator, assignee or project update member
        if (!isCreator && !isAssignee && !canUpdateProject) {
            return res.status(403).json({
                success: false,
                message: "You have read-only access to this task"
            });
        }

        // Assigned members can update only status
        if (!isCreator && !canUpdateProject) {
            const allowedMemberFields = ["status"];

            const requestedFields = Object.keys(req.body);

            const hasInvalidField = requestedFields.some(
                field => !allowedMemberFields.includes(field)
            );

            if (hasInvalidField) {
                return res.status(403).json({
                    success: false,
                    message: "Assigned members can update only task status"
                });
            }

            if (req.body.status !== undefined) {
                task.status = req.body.status;
            }

        } else {
            // Creator and project update members can update task details
            const allowedFields = [
                "title",
                "description",
                "startDate",
                "endDate",
                "startTime",
                "endTime",
                "priority",
                "status"
            ];

            allowedFields.forEach(field => {
                if (req.body[field] !== undefined) {
                    task[field] = req.body[field];
                }
            });
        }

        await task.save();

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE TASK
// Only the original creator can delete a task.
const deleteTask = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            $or: [
                { createdBy: req.user.id },
                {
                    createdBy: null,
                    userId: req.user.id
                }
            ]
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found or delete permission denied"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};
