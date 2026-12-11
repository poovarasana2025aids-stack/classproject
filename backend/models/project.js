
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["Planning", "Active", "Completed", "On Hold"],
            default: "Planning"
        },

        startDate: {
            type: Date,
            default: null
        },

        dueDate: {
            type: Date,
            default: null
        },

        members: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },

                permission: {
                    type: String,
                    enum: ["read", "update"],
                    default: "read"
                }
            }
        ]
    }
);

module.exports = mongoose.model("Project", projectSchema);
