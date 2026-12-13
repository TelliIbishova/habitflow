const HabitTemplate = require("../models/HabitTemplate");

// Bütün şablonlar (giriş etmiş hər kəs görə bilər)
exports.getTemplates = async (req, res) => {
  try {
    const templates = await HabitTemplate.find().sort({ category: 1, title: 1 });
    res.json(
      templates.map((t) => ({
        id: t._id,
        title: t.title,
        description: t.description,
        category: t.category,
        icon: t.icon,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Yeni şablon (admin)
exports.createTemplate = async (req, res) => {
  try {
    const { title, description, category, icon } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Şablonun adı tələb olunur" });
    }

    const template = await HabitTemplate.create({
      title,
      description,
      category,
      icon,
    });

    res.status(201).json({
      id: template._id,
      title: template.title,
      description: template.description,
      category: template.category,
      icon: template.icon,
    });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Şablonu redaktə et (admin)
exports.updateTemplate = async (req, res) => {
  try {
    const { title, description, category, icon } = req.body;

    const template = await HabitTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: "Şablon tapılmadı" });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Şablonun adı boş ola bilməz" });
      }
      template.title = title;
    }
    if (description !== undefined) template.description = description;
    if (category !== undefined) template.category = category;
    if (icon !== undefined) template.icon = icon;

    await template.save();

    res.json({
      id: template._id,
      title: template.title,
      description: template.description,
      category: template.category,
      icon: template.icon,
    });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Şablonu sil (admin)
exports.deleteTemplate = async (req, res) => {
  try {
    const template = await HabitTemplate.findByIdAndDelete(req.params.id);
    if (!template) {
      return res.status(404).json({ message: "Şablon tapılmadı" });
    }
    res.json({ message: "Şablon silindi" });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};