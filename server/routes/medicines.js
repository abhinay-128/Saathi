const express=require("express");
const router=express.Router();
const Medicine=require("../models/Medicine");
const User = require("../models/User");
const ownsElder = require("../middleware/ownsElder");

router.post("/",ownsElder, async (req, res) => {
    try {
  const medicine = await Medicine.create(req.body);
  res.status(201).json(medicine);
   } catch (error) {
        res.status(400).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const medicines = await Medicine.find({ elder: { $in: user.elders } });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/elder/:elderId", ownsElder,  async (req, res) => {
  try {
    const medicines = await Medicine.find({
      elder: req.params.elderId,
    });

    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/today/:elderId", ownsElder, async (req, res) => {
  try {
 const medicines = await Medicine.find({
  elder: req.params.elderId,
}).select("name times");

    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports= router;