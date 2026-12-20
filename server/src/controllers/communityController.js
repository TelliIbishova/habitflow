const User = require("../models/User");
const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");
const { toDateString, shiftDay, calculateStreaks } = require("../utils/streak");

// Açıq və bloklanmamış istifadəçilərin sorğu şərti
const visibleUsers = { isPublic: true, isBlocked: { $ne: true } };

// Bir istifadəçinin açıq (gizli olmayan, arxivsiz) vərdişlərini streak ilə qaytarır
const buildHabits = async (userId, today) => {
  const habits = await Habit.find({
    user: userId,
    isArchived: false,
    isPrivate: { $ne: true },
  }).sort({ createdAt: -1 });

  const logs = await HabitLog.find({
    habit: { $in: habits.map((h) => h._id) },
  });

  return habits.map((habit) => {
    const dates = logs
      .filter((l) => l.habit.toString() === habit._id.toString())
      .map((l) => l.date);
    const { current, longest } = calculateStreaks(dates, today);
    return {
      id: habit._id,
      title: habit.title,
      icon: habit.icon,
      color: habit.color,
      category: habit.category || "Digər",
      doneToday: dates.includes(today),
      currentStreak: current,
      longestStreak: longest,
      totalDone: dates.length,
    };
  });
};

// Liderbord
exports.getLeaderboard = async (req, res) => {
  try {
    const today = toDateString(new Date());
    const weekStart = shiftDay(today, -6);

    const users = await User.find(visibleUsers);

    const rows = await Promise.all(
      users.map(async (u) => {
        const habits = await buildHabits(u._id, today);
        const habitIds = habits.map((h) => h.id);

        const weekCount = await HabitLog.countDocuments({
          habit: { $in: habitIds },
          date: { $gte: weekStart, $lte: today },
        });

        return {
          id: u._id,
          name: u.name,
          habitCount: habits.length,
          doneToday: habits.filter((h) => h.doneToday).length,
          bestStreak: Math.max(0, ...habits.map((h) => h.currentStreak)),
          weekCount,
          totalDone: habits.reduce((sum, h) => sum + h.totalDone, 0),
          isMe: u._id.toString() === req.user.id,
        };
      })
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Başqasının açıq profili
exports.getPublicProfile = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, ...visibleUsers });
    if (!user) {
      return res.status(404).json({ message: "Profil tapılmadı və ya gizlidir" });
    }

    const today = toDateString(new Date());
    const from = shiftDay(today, -119);

    const habits = await buildHabits(user._id, today);
    const habitIds = habits.map((h) => h.id);

    const recentLogs = await HabitLog.find({
      habit: { $in: habitIds },
      date: { $gte: from, $lte: today },
    });

    const counts = {};
    recentLogs.forEach((l) => {
      counts[l.date] = (counts[l.date] || 0) + 1;
    });

    const last120Days = [];
    for (let i = 119; i >= 0; i--) {
      const date = shiftDay(today, -i);
      last120Days.push({ date, count: counts[date] || 0 });
    }

    res.json({
      id: user._id,
      name: user.name,
      joinedAt: user.createdAt,
      habits,
      last120Days,
    });
  } catch (error) {
    res.status(404).json({ message: "Profil tapılmadı və ya gizlidir" });
  }
};