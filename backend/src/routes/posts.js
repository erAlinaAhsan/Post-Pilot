const express = require("express");
const prisma = require("../lib/prisma");
const authMiddleware = require("../middleware/auth");
const { generateCaption, generateHashtags, generatePoster } = require("../services/ai");

const router = express.Router();

router.post("/generate", authMiddleware, (req, res) => {
  (async () => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { type, offer } = req.body;
    const result = {};

    if (type === "caption" || type === "all") {
      result.caption = await generateCaption(user.category, user.city);
    }
    if (type === "hashtags" || type === "all") {
      result.hashtags = await generateHashtags(user.category, user.city);
    }
    if (type === "poster" || type === "all") {
      result.imageUrl = await generatePoster(
        user.category,
        offer || "special discount"
      );
    }

    res.json(result);
  })().catch((err) => {
    const detail = err.response?.data || { message: err.message };
    console.log("GENERATE_ERROR:", JSON.stringify(detail));
    if (!res.headersSent) {
      res.status(500).json({ error: "AI generation failed", detail });
    }
  });
});

router.post("/create", authMiddleware, async (req, res) => {
  try {
    const { caption, imageUrl, hashtags, status, scheduledTime } = req.body;

    const post = await prisma.post.create({
      data: {
        userId: req.userId,
        caption,
        imageUrl: imageUrl || null,
        hashtags: hashtags || "",
        status: status || "draft",
        scheduledTime: scheduledTime ? new Date(scheduledTime) : null,
      },
    });

    res.status(201).json(post);
  } catch (err) {
    console.error("Create post error:", err);
    res.status(500).json({ error: "Failed to create post" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const where = { userId: req.userId };
    if (status) where.status = status;

    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { comments: true },
    });

    res.json(posts);
  } catch (err) {
    console.error("Get posts error:", err);
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await prisma.post.findFirst({
      where: { id: parseInt(req.params.id), userId: req.userId },
      include: { comments: true },
    });

    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (err) {
    console.error("Get post error:", err);
    res.status(500).json({ error: "Failed to fetch post" });
  }
});

router.post("/schedule", authMiddleware, async (req, res) => {
  try {
    const { postId, scheduledTime } = req.body;

    const post = await prisma.post.update({
      where: { id: postId },
      data: {
        status: "scheduled",
        scheduledTime: new Date(scheduledTime),
      },
    });

    res.json(post);
  } catch (err) {
    console.error("Schedule error:", err);
    res.status(500).json({ error: "Failed to schedule post" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await prisma.post.delete({
      where: { id: parseInt(req.params.id) },
    });
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("Delete post error:", err);
    res.status(500).json({ error: "Failed to delete post" });
  }
});

module.exports = router;
