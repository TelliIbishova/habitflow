const mongoose = require("mongoose");

const habitTemplateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "Ümumi" },
    icon: { type: String, default: "⭐" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HabitTemplate", habitTemplateSchema);