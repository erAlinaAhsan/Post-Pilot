require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./src/routes/auth");
const userRoutes = require("./src/routes/user");
const postRoutes = require("./src/routes/posts");
const analyticsRoutes = require("./src/routes/analytics");

const app = express();

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "PostPilot Backend Running", status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/posts", postRoutes);
app.use("/analytics", analyticsRoutes);

// Start scheduler if Redis is available
if (process.env.REDIS_URL) {
  const { addPublishJob } = require("./src/services/scheduler");
  addPublishJob().catch((err) =>
    console.warn("Scheduler not started (Redis unavailable):", err.message)
  );
}

app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err.response?.data || err.message || err);
  res
    .status(err.status || 500)
    .json({ error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`PostPilot server running on port ${PORT}`);
});
