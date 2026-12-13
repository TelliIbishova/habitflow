const express = require("express");
const {
  getTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
} = require("../controllers/templateController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Siyahını giriş etmiş hər kəs görə bilər
router.get("/", protect, getTemplates);

// Qalanı yalnız admin
router.post("/", protect, adminOnly, createTemplate);
router.put("/:id", protect, adminOnly, updateTemplate);
router.delete("/:id", protect, adminOnly, deleteTemplate);

module.exports = router;