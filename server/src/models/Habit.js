const mongoose = require("mongoose");

const CATEGORIES = ["Sağlamlıq", "Təhsil", "Karyera", "Ev", "Maliyyə", "Digər"];

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    color: { type: String, default: "#6366f1" },
    icon: { type: String, default: "⭐" },
    category: { type: String, enum: CATEGORIES, default: "Digər" },
    isArchived: { type: Boolean, default: false },
    // Xüsusi vərdiş: profil açıq olsa belə başqalarına göstərilmir
    isPrivate: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Habit", habitSchema);
module.exports.CATEGORIES = CATEGORIES;