const jwt = require("jsonwebtoken");
const { rateLimit } = require('express-rate-limit');

const redeemLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true, // only wrong tries count
  message: { error: "Too many wrong codes. Wait 15 minutes." },
});

const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const User = require("../models/User");
const LinkCode = require("../models/LinkCode");
const requireAuth = require("../middleware/requireAuth");
const Elder = require("../models/Elder");

router.post("/code", requireAuth, async (req, res) => {
  try {
    const { elderIds } = req.body;
    const user = await User.findById(req.userId);
    const mine = user?.elders.map(String) || [];
    if (!Array.isArray(elderIds) || elderIds.length === 0 ||
 !elderIds.every((id) => mine.includes(String(id)))) {
  return res.status(403).json({ error: "Choose your own elders" });
}
    await LinkCode.deleteMany({
  createdBy: req.userId,
  elderIds: { $in: elderIds }
});
    const code = String(crypto.randomInt(100000, 1000000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await LinkCode.create({
  code,
  elderIds,
  createdBy: req.userId,
  expiresAt
});
res.status(201).json({ code, expiresAt });
} catch (error) {
  res.status(500).json({ error: error.message });
}
});

// Elder's phone: no login needed, the code is the proof
router.post("/redeem", redeemLimiter, async (req, res) => {
  try {
    // find and delete in one step, so a code works only once
    const link = await LinkCode.findOneAndDelete({
      code: String(req.body.code),
      expiresAt: { $gt: new Date() },
    });
    if (!link) {
      return res.status(400).json({ error: "Wrong or expired code" });
    }

    const elderIds = link.elderIds.map(String);
    const token = jwt.sign({ role: "elder", elderIds }, process.env.JWT_SECRET, {
      expiresIn: "90d",
    });
    res.json({ token, elderIds });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Family: cut off every phone linked to this elder
router.post("/disconnect", requireAuth, async (req, res) => {
  try {
    const elderId = String(req.body.elderId);
    if (!req.elderIds.includes(elderId)) {
      return res.status(403).json({ error: "Not your elder" });
    }
    await Elder.findByIdAndUpdate(elderId, { phoneRevokedAt: new Date() });
    await LinkCode.deleteMany({ elderIds: elderId }); // kill unused codes too
    res.json({ message: "Phones disconnected" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;