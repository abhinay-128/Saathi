const mongoose = require("mongoose");


const checkInSchema = new mongoose.Schema(
  {
    elderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Elder",
      required: true,
    },

mood: {
  type: String,
  required: [true, "Please choose how you feel"],
  enum: {
    values: ["good", "okay", "not well"],
    message: "Mood must be good, okay or not well",
  },
},

    note: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CheckIn", checkInSchema);