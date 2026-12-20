const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isPublic: user.isPublic === true,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Bütün sahələri doldurun" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Şifrə ən azı 6 simvol olmalıdır" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: "Bu email artıq qeydiyyatdadır" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    res.status(201).json({ token: createToken(user), user: userResponse(user) });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email və şifrəni daxil edin" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Email və ya şifrə səhvdir" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: "Email və ya şifrə səhvdir" });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: "Hesabınız bloklanıb" });
    }

    res.json({ token: createToken(user), user: userResponse(user) });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    }
    res.json({ user: userResponse(user) });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

// Profil ayarı: hazırda yalnız "profilim başqalarına görünsün"
exports.updateProfile = async (req, res) => {
  try {
    const { isPublic } = req.body;

    if (typeof isPublic !== "boolean") {
      return res.status(400).json({ message: "Yanlış dəyər" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    }

    user.isPublic = isPublic;
    await user.save();

    res.json({ user: userResponse(user) });
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};