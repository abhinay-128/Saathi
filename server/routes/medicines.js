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
    const medicines = await Medicine.find({ elder: { $in: req.elderIds } });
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

router.delete("/:id", async (req, res) => {
  try {
    if (req.role === "elder") {
      return res.status(403).json({ error: "Only family can delete" });
    }
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      elder: { $in: req.elderIds },
    });
    if (!medicine) return res.status(404).json({ error: "Medicine not found" });
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports= router;