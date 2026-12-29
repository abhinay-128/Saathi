const mongoose = require("mongoose");

const elderSchema = new mongoose.Schema({
  name: { type: String,
    trim: true,
    required: [true, "Please enter the elder's name"],
    },
  age: {
  type: Number,
  min: [1, "Age must be between 1 and 120"],
  max: [120, "Age must be between 1 and 120"],
},
  language: { type: String, default: "hi" },
 telegramChatId: {
  type: String,
  default: "",
  trim: true,
  match: [/^(-?\d+)?$/, "Chat ID must contain only numbers"],
},
phoneRevokedAt: { type: Date },
lastAlertFailedAt: { type: Date, default: null },
}, { timestamps: true });


module.exports=mongoose.model("Elder",elderSchema);