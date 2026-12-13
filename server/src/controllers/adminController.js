const User = require("../models/User");
const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");

const userView = (user, habitCount = 0) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isBlocked: user.isBlocked,
  createdAt: user.createdAt,
  habitCount,
});

// Bütün istifadəçilər (hər birinin vərdiş sayı ilə)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    const counts = await Habit.aggregate([
      { $group: { _id: "$user", count: { $sum: 1 } } },
    ]);

    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id.toString()] = c.count;
    });

    res.json(users.map((u) => userView(u, countMap[u._id.toString()] || 0)));
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Rol dəyişmə və bloklama
exports.updateUser = async (req, res) => {
  try {
    const { role, isBlocked } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    }

    const isSelf = user._id.toString() === req.user.id;

    if (isSelf && role !== undefined && role !== user.role) {
      return res
        .status(400)
        .json({ message: "Öz rolunuzu dəyişə bilməzsiniz" });
    }
    if (isSelf && isBlocked === true) {
      return res.status(400).json({ message: "Özünüzü blok edə bilməzsiniz" });
    }

    if (role !== undefined) {
      if (!["user", "admin"].includes(role)) {
        return res.status(400).json({ message: "Yanlış rol" });
      }
      user.role = role;
    }
    if (isBlocked !== undefined) user.isBlocked = Boolean(isBlocked);

    await user.save();
    res.json(userView(user));
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// İstifadəçini və bütün məlumatını sil
exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: "Özünüzü silə bilməzsiniz" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    }

    await Habit.deleteMany({ user: user._id });
    await HabitLog.deleteMany({ user: user._id });

    res.json({ message: "İstifadəçi silindi" });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Ümumi statistika
exports.getAdminStats = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const blockedCount = await User.countDocuments({ isBlocked: true });
    const habitCount = await Habit.countDocuments();
    const logCount = await HabitLog.countDocuments();

    // Son 7 gündə qeydiyyat
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - 6);
    since.setUTCHours(0, 0, 0, 0);

    const recentUsers = await User.find({ createdAt: { $gte: since } });

    const counts = {};
    recentUsers.forEach((u) => {
      const day = u.createdAt.toISOString().slice(0, 10);
      counts[day] = (counts[day] || 0) + 1;
    });

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      const day = d.toISOString().slice(0, 10);
      last7Days.push({ date: day, count: counts[day] || 0 });
    }

    res.json({ userCount, blockedCount, habitCount, logCount, last7Days });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};