const express = require("express");
const prisma = require("../lib/prisma");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        businessName: true,
        city: true,
        category: true,
        instagramToken: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { businessName, city, category, instagramToken } = req.body;

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        ...(businessName && { businessName }),
        ...(city && { city }),
        ...(category && { category }),
        ...(instagramToken !== undefined && { instagramToken }),
      },
      select: {
        id: true,
        email: true,
        businessName: true,
        city: true,
        category: true,
        instagramToken: true,
        createdAt: true,
      },
    });

    res.json(user);
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

module.exports = router;
