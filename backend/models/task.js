
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        // User who originally created the task
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        // Member assigned to complete the task
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        // Project associated with this task
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            default: null
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        startDate: {
            type: String,
            required: true
        },

        endDate: {
            type: String,
            required: true
        },

        startTime: {
            type: String,
            required: true
        },

        endTime: {
            type: String,
            required: true
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High"],
            default: "Medium"
        },

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

// Check that the task end date/time is after its start date/time
taskSchema.pre("validate", function () {
    if (
        this.startDate &&
        this.endDate &&
        this.startTime &&
        this.endTime
    ) {
        const start = `${this.startDate}T${this.startTime}`;
        const end = `${this.endDate}T${this.endTime}`;

        if (end <= start) {
            this.invalidate(
                "endDate",
                "End date and time must be after the start date and time."
            );
        }
    }
});

module.exports = mongoose.model("Task", taskSchema);
