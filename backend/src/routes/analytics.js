const express = require("express");
const prisma = require("../lib/prisma");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const [totalPosts, draftPosts, scheduledPosts, publishedPosts, recentPosts] =
      await Promise.all([
        prisma.post.count({ where: { userId } }),
        prisma.post.count({ where: { userId, status: "draft" } }),
        prisma.post.count({ where: { userId, status: "scheduled" } }),
        prisma.post.count({ where: { userId, status: "published" } }),
        prisma.post.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            caption: true,
            status: true,
            createdAt: true,
          },
        }),
      ]);

    res.json({
      totalPosts,
      draftPosts,
      scheduledPosts,
      publishedPosts,
      recentPosts,
    });
  } catch (err) {
    console.error("Analytics error:", err);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

module.exports = router;
