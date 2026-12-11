const express = require("express");
const {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  checkHabit,
  getStats,
} = require("../controllers/habitController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Bütün route-lar giriş tələb edir
router.use(protect);

router.get("/stats", getStats);
router.get("/", getHabits);
router.post("/", createHabit);
router.put("/:id", updateHabit);
router.delete("/:id", deleteHabit);
router.post("/:id/check", checkHabit);

module.exports = router;