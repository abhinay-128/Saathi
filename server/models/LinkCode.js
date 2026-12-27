const mongoose = require("mongoose");

const linkCodeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  elderIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Elder", required: true }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  // MongoDB deletes the document after this time (checks about once a minute)
  expiresAt: { type: Date, required: true, expires: 0 },
});

module.exports = mongoose.model("LinkCode", linkCodeSchema);