require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const habitRoutes = require("./routes/habitRoutes");
const adminRoutes = require("./routes/adminRoutes");
const templateRoutes = require("./routes/templateRoutes");
const communityRoutes = require("./routes/communityRoutes");

const app = express();

// Sondakı "/" işarəsini təmizləyir (məs. https://site.vercel.app/ -> https://site.vercel.app)
const clientUrl = (process.env.CLIENT_URL || "").replace(/\/+$/, "");

app.use(cors({ origin: clientUrl }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "HabitFlow API" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "HabitFlow API işləyir" });
});

app.use("/api/auth", authRoutes);
app.use("/api/habits", habitRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/community", communityRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server ${PORT} portunda işləyir`));
});