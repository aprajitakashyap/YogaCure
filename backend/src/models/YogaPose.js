const mongoose = require("mongoose");

const YogaPoseSchema = new mongoose.Schema({
    name: { type: String, required: true },
    difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    type: { type: String }, // e.g. stretch, breathing, standing, etc.
    description: { type: String },
    thumbnailUrl: { type: String },
    videoUrl: { type: String }, // YouTube or other source
    instructions: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model("YogaPose", YogaPoseSchema);
