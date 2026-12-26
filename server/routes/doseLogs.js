const express = require("express");
const router = express.Router();

const DoseLog = require("../models/DoseLog");
const sendTelegram = require("../utils/telegram");
const ownsElder = require("../middleware/ownsElder");
const User = require("../models/User");
const Medicine = require("../models/Medicine");

// Create Dose Log
router.post("/", ownsElder,async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.body.medicine,
      elder: req.body.elder,
    });
    if(!medicine){
       return res.status(403).json({ error: "Medicine does not belong to this elder" });
    }
    const recent = await DoseLog.findOne({
      medicine: medicine._id,
      createdAt: { $gte: new Date(Date.now() - 90 * 60 * 1000) },
    }).sort({ createdAt: -1 });
     
    if (recent && recent.status === req.body.status) {
      return res.status(200).json(recent); // nothing new to save or send
    }   

    let doseLog;
    if (recent) {
      recent.status = req.body.status; // e.g. missed -> taken late
      doseLog = await recent.save();
    } else {
      doseLog = await DoseLog.create(req.body);
    }
    res.status(201).json(doseLog);

    if (doseLog.status === "missed") {
      const full = await DoseLog.findById(doseLog._id)
        .populate("elder")
        .populate("medicine");
      sendTelegram(full.elder.telegramChatId, `Saathi alert: ${full.elder.name} missed ${full.medicine.name}`).catch(() => {});
    }
  } catch (error) {
    if (!res.headersSent) res.status(400).json({ error: error.message });
  }
});
// Get All Dose Logs

router.get("/", async (req, res) => {
  try {
       const user = await User.findById(req.userId);
    const doseLogs = await DoseLog.find({ elder: { $in: user.elders } })
      .populate("elder")
      .populate("medicine");

    res.json(doseLogs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Get Dose Logs For One Elder

router.get("/elder/:elderId",ownsElder, async (req, res) => {
  try {
    const doseLogs = await DoseLog.find({
      elder: req.params.elderId,
    })
      .populate("elder")
      .populate("medicine");

    res.json(doseLogs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Dashboard Stats
router.get("/stats/:elderId",ownsElder, async (req, res) => {
  try {
    const total = await DoseLog.countDocuments({
      elder: req.params.elderId,
    });

    const taken = await DoseLog.countDocuments({
      elder: req.params.elderId,
      status: "taken",
    });

    const missed = await DoseLog.countDocuments({
      elder: req.params.elderId,
      status: "missed",
    });

 const adherence =
  total === 0 ? 0 : ((taken / total) * 100).toFixed(2);

res.json({
  total,
  taken,
  missed,
  adherence,
});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/medicine/:medicineId", async (req, res) => {
  try {
        const medicine = await Medicine.findById(req.params.medicineId);
    const user = await User.findById(req.userId);
    if (!medicine || !user.elders.map(String).includes(String(medicine.elder))) {
      return res.status(403).json({ error: "Not your elder" });
    }
    const logs = await DoseLog.find({
      medicine: req.params.medicineId,
    })
      .populate("elder")
      .populate("medicine")
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;
