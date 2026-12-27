function ownsElder(req, res, next) {
  const elderId = req.params.elderId || req.body.elder || req.body.elderId;
  if (!elderId || !req.elderIds.includes(String(elderId))) {
    return res.status(403).json({ error: "Not your elder" });
  }
  next();
}

module.exports = ownsElder;