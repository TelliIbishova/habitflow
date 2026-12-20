const express = require("express");
const {
  getLeaderboard,
  getPublicProfile,
} = require("../controllers/communityController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/leaderboard", getLeaderboard);
router.get("/users/:id", getPublicProfile);

module.exports = router;