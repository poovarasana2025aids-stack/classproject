
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    startDate: {
      type: String,
      required: true, // YYYY-MM-DD
    },
    endDate: {
      type: String,
      required: true, // YYYY-MM-DD
    },
    startTime: {
      type: String,
      required: true, // HH:mm
    },
    endTime: {
      type: String,
      required: true, // HH:mm
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

// Validate the complete start and end date/time.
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
