const express = require("express");
const router = express.Router();
const Elder = require("../models/Elder");
const User = require("../models/User");
const ownsElder = require("../middleware/ownsElder");

router.post("/", async (req, res) => {
  const elder = await Elder.create(req.body);
    await User.findByIdAndUpdate(req.userId, { $push: { elders: elder._id } });
  res.status(201).json(elder);
});

router.get("/", async (req, res) => {
   const user = await User.findById(req.userId);
  const elders = await Elder.find({ _id: { $in: user.elders } });
  res.json(elders);
});

module.exports = router;