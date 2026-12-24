const express = require("express");
const router = express.Router();

const CheckIn = require("../models/CheckIn");
const ownsElder = require("../middleware/ownsElder");
const User = require("../models/User");

router.post("/",ownsElder, async (req, res) => {
  try {
    if (req.body.elder) {
      return res.status(400).json({ error: "Use elderId only" });
    }   
    const checkIn = await CheckIn.create(req.body);
    res.status(201).json(checkIn);
  } catch (error) {
    const message = error.errors
      ? Object.values(error.errors)[0].message
      : error.message;
    res.status(400).json({ error: message });
  }
});

router.get("/", async (req, res) => {
  try {
      const user = await User.findById(req.userId);
    const checkIns = await CheckIn.find({ elderId: { $in: user.elders } })
      .populate("elderId");

    res.json(checkIns);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/elder/:elderId", ownsElder, async (req, res) => {
  try {
    const checkIns = await CheckIn.find({
      elderId: req.params.elderId,
    }).populate("elderId");

    res.json(checkIns);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/latest/:elderId",ownsElder, async (req, res) => {
  try {
    const checkIn = await CheckIn.findOne({
      elderId: req.params.elderId,
    })
      .sort({ createdAt: -1 })
      .populate("elderId");

    res.json(checkIn);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;