
const mongoose = require("mongoose");
const Project = require("../models/project");
const User = require("../models/user");

// CREATE PROJECT
const createProject = async (req, res, next) => {
    try {
        const {
            name,
            description,
            status,
            startDate,
            dueDate
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required"
            });
        }

        const project = await Project.create({
            name: name.trim(),
            description: description || "",
            status: status || "Planning",
            startDate: startDate || null,
            dueDate: dueDate || null,
            owner: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        next(error);
    }
};


// GET PROJECTS AVAILABLE TO CURRENT USER
const getProjects = async (req, res, next) => {
    try {
        const projects = await Project.find({
            $or: [
                { owner: req.user.id },
                { "members.user": req.user.id }
            ]
        })
            .populate("owner", "name email")
            .populate("members.user", "name email profilePhoto")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: projects
        });

    } catch (error) {
        next(error);
    }
};


// ADD MEMBER TO PROJECT USING REGISTERED EMAIL
const addProjectMember = async (req, res, next) => {
    try {
        const { email, permission = "read" } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Member email is required"
            });
        }

        if (!["read", "update"].includes(permission)) {
            return res.status(400).json({
                success: false,
                message: "Permission must be read or update"
            });
        }

        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or you are not its owner"
            });
        }

        const member = await User.findOne({
            email: String(email).trim().toLowerCase(),
            approvalStatus: "approved",
            role: { $ne: "admin" }
        }).select("_id name email profilePhoto");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "No approved account found for this email"
            });
        }

        if (String(member._id) === String(req.user.id)) {
            return res.status(400).json({
                success: false,
                message: "You are already the project owner"
            });
        }

        const existingMember = project.members.find(
            item => String(item.user) === String(member._id)
        );

        if (existingMember) {
            existingMember.permission = permission;
        } else {
            project.members.push({
                user: member._id,
                permission
            });
        }

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Member added to project successfully",
            data: {
                member,
                permission
            }
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE PROJECT
const updateProject = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const isOwner =
            String(project.owner) === String(req.user.id);

        const membership = project.members.find(
            item => String(item.user) === String(req.user.id)
        );

        if (
            !isOwner &&
            (!membership || membership.permission !== "update")
        ) {
            return res.status(403).json({
                success: false,
                message: "You have read-only access to this project"
            });
        }

        const allowedFields = [
            "name",
            "description",
            "status",
            "startDate",
            "dueDate"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                project[field] = req.body[field];
            }
        });

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });

    } catch (error) {
        next(error);
    }
};


// REMOVE MEMBER FROM PROJECT
const removeProjectMember = async (req, res, next) => {
    try {
        if (
            !mongoose.isValidObjectId(req.params.id) ||
            !mongoose.isValidObjectId(req.params.memberId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project or member ID"
            });
        }

        const project = await Project.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.user.id
            },
            {
                $pull: {
                    members: {
                        user: req.params.memberId
                    }
                }
            },
            { new: true }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or you are not its owner"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Member removed from project",
            data: project
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createProject,
    getProjects,
    addProjectMember,
    updateProject,
    removeProjectMember
};
