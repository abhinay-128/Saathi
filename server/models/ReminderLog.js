const mongoose = require("mongoose");

const reminderLogSchema = new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
  dueAt: { type: Date, required: true },          // exact date and time of the dose
  missedChecked: { type: Boolean, default: false },
}, { timestamps: true });

// one record per dose, so it can't be reminded twice
reminderLogSchema.index({ medicine: 1, dueAt: 1 }, { unique: true });

module.exports = mongoose.model("ReminderLog", reminderLogSchema);