const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");
const { CATEGORIES } = require("../models/Habit");
const { toDateString, shiftDay, calculateStreaks } = require("../utils/streak");

// Bütün vərdişlər (bugünkü vəziyyət və streak ilə birlikdə)
exports.getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({
      user: req.user.id,
      isArchived: false,
    }).sort({ createdAt: -1 });

    const logs = await HabitLog.find({ user: req.user.id });
    const today = toDateString(new Date());

    const result = habits.map((habit) => {
      const dates = logs
        .filter((l) => l.habit.toString() === habit._id.toString())
        .map((l) => l.date);
      const { current, longest } = calculateStreaks(dates, today);

      return {
        id: habit._id,
        title: habit.title,
        description: habit.description,
        color: habit.color,
        icon: habit.icon,
        category: habit.category || "Digər",
        isPrivate: habit.isPrivate === true,
        doneToday: dates.includes(today),
        currentStreak: current,
        longestStreak: longest,
        totalDone: dates.length,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Yeni vərdiş
exports.createHabit = async (req, res) => {
  try {
    const { title, description, color, icon, isPrivate, category } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Vərdişin adı tələb olunur" });
    }

    const habit = await Habit.create({
      user: req.user.id,
      title,
      description,
      color,
      icon,
      category: CATEGORIES.includes(category) ? category : "Digər",
      isPrivate: isPrivate === true,
    });

    res.status(201).json(habit);
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Vərdişi redaktə et
exports.updateHabit = async (req, res) => {
  try {
    const { title, description, color, icon, isArchived, isPrivate, category } =
      req.body;

    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!habit) {
      return res.status(404).json({ message: "Vərdiş tapılmadı" });
    }

    if (title !== undefined) habit.title = title;
    if (description !== undefined) habit.description = description;
    if (color !== undefined) habit.color = color;
    if (icon !== undefined) habit.icon = icon;
    if (isArchived !== undefined) habit.isArchived = isArchived;
    if (isPrivate !== undefined) habit.isPrivate = isPrivate === true;
    if (category !== undefined && CATEGORIES.includes(category)) {
      habit.category = category;
    }

    await habit.save();
    res.json(habit);
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Vərdişi sil (loglarla birlikdə)
exports.deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!habit) {
      return res.status(404).json({ message: "Vərdiş tapılmadı" });
    }

    await HabitLog.deleteMany({ habit: habit._id });
    res.json({ message: "Vərdiş silindi" });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Bu gün işarələ / geri al
exports.checkHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!habit) {
      return res.status(404).json({ message: "Vərdiş tapılmadı" });
    }

    const today = toDateString(new Date());
    const existing = await HabitLog.findOne({ habit: habit._id, date: today });

    let doneToday;
    if (existing) {
      await existing.deleteOne();
      doneToday = false;
    } else {
      await HabitLog.create({ habit: habit._id, user: req.user.id, date: today });
      doneToday = true;
    }

    const logs = await HabitLog.find({ habit: habit._id });
    const { current, longest } = calculateStreaks(
      logs.map((l) => l.date),
      today
    );

    res.json({
      id: habit._id,
      doneToday,
      currentStreak: current,
      longestStreak: longest,
      totalDone: logs.length,
    });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Statistika: ümumi rəqəmlər, son 30 gün və heatmap üçün son 120 gün
exports.getStats = async (req, res) => {
  try {
    const today = toDateString(new Date());
    const from120 = shiftDay(today, -119);

    const habitCount = await Habit.countDocuments({
      user: req.user.id,
      isArchived: false,
    });
    const totalLogs = await HabitLog.countDocuments({ user: req.user.id });
    const recentLogs = await HabitLog.find({
      user: req.user.id,
      date: { $gte: from120, $lte: today },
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

    const last30Days = last120Days.slice(-30);

    res.json({ habitCount, totalLogs, last30Days, last120Days });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};