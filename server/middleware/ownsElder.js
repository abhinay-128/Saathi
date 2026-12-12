const User = require("../models/User");

async function ownsElder(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    const elderId = req.params.elderId || req.body.elder || req.body.elderId;
    if (!user || !elderId || !user.elders.map(String).includes(String(elderId))) {
      return res.status(403).json({ error: "Not your elder" });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = ownsElder;