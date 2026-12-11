
const User = require("../models/user");
const mongoose = require("mongoose");

// Get all members waiting for owner approval
const getPendingMembers = async (req, res, next) => {
    try {
        const members = await User.find({
            approvalStatus: "pending"
        }).select("-password");

        return res.status(200).json({
            success: true,
            message: "Pending members fetched successfully",
            data: members
        });
    } catch (error) {
        next(error);
    }
};

// Approve a member
const approveMember = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        const member = await User.findById(id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        if (member.role === "admin") {
            return res.status(400).json({
                success: false,
                message: "Admin account cannot be changed here"
            });
        }

        if (member.approvalStatus === "approved") {
            return res.status(400).json({
                success: false,
                message: "Member is already approved"
            });
        }

        member.approvalStatus = "approved";
        await member.save();

        return res.status(200).json({
            success: true,
            message: "Member approved successfully",
            data: {
                id: member._id,
                name: member.name,
                email: member.email,
                role: member.role,
                approvalStatus: member.approvalStatus
            }
        });
    } catch (error) {
        next(error);
    }
};

// Reject a member
const rejectMember = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        const member = await User.findById(id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        if (member.role === "admin") {
            return res.status(400).json({
                success: false,
                message: "Admin account cannot be changed here"
            });
        }

        if (member.approvalStatus === "rejected") {
            return res.status(400).json({
                success: false,
                message: "Member is already rejected"
            });
        }

        member.approvalStatus = "rejected";
        await member.save();

        return res.status(200).json({
            success: true,
            message: "Member rejected successfully",
            data: {
                id: member._id,
                name: member.name,
                email: member.email,
                role: member.role,
                approvalStatus: member.approvalStatus
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPendingMembers,
    approveMember,
    rejectMember
};
