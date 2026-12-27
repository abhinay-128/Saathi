const express = require("express");
const router = express.Router();
const Elder = require("../models/Elder");
const User = require("../models/User");
const ownsElder = require("../middleware/ownsElder");

router.post("/", async (req, res) => {
  try {
  const elder = await Elder.create(req.body);
    await User.findByIdAndUpdate(req.userId, { $push: { elders: elder._id } });
  res.status(201).json(elder);
  } catch (error){
    res.status(400).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const query = Elder.find({ _id: { $in: req.elderIds } });
    if (req.role === "elder") query.select("name language"); // hide chat ID
    res.json(await query);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:elderId/telegram", ownsElder, async (req, res) => {
  try {
    const chatId = String(req.body.telegramChatId || "").trim();
    if (!/^-?\d+$/.test(chatId)) {
      return res.status(400).json({ error: "Chat ID must be a number" });
    }
    const elder = await Elder.findByIdAndUpdate(
      req.params.elderId,
      { telegramChatId: chatId },
      { new: true }
    );
    res.json(elder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;