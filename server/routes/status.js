const express = require("express");
const router = express.Router();
const DoseLog = require("../models/DoseLog");
const CheckIn = require("../models/CheckIn");
const Elder = require("../models/Elder");
const User = require("../models/User");

router.get("/:elderId", async (req, res) => {
  try {
        const user = await User.findById(req.userId);
    if (!user || !user.elders.map(String).includes(req.params.elderId)) {
      return res.status(403).json({ error: "Not your elder" });
    }
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const missedToday = await DoseLog.countDocuments({
      elder: req.params.elderId,
      status: "missed",
      createdAt: { $gte: startOfDay },
    });

        const checkInToday = await CheckIn.findOne({
      elderId: req.params.elderId,
      createdAt: { $gte: startOfDay },
    }).sort({ createdAt: -1 });
    let status= "green";
    if (missedToday >= 2){
        status="red";
    }
    else if(missedToday===1 || !checkInToday){
      status="yellow";
    }
const elder = await Elder.findById(req.params.elderId);   
    res.json({
      status,
      missedToday,
      checkedIn: !!checkInToday,
      mood: checkInToday?.mood || null,
      checkInTime: checkInToday?.createdAt || null,
      alertFailedAt: elder?.lastAlertFailedAt || null,     
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;