const express = require("express");
const {
  getUsers,
  updateUser,
  deleteUser,
  getAdminStats,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Bu faylın bütün route-ları həm giriş, həm admin rolu tələb edir
router.use(protect, adminOnly);

router.get("/stats", getAdminStats);
router.get("/users", getUsers);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

module.exports = router;