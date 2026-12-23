const mongoose = require("mongoose");
const medicineSchema = new mongoose.Schema({
    elder:{type:mongoose.Schema.Types.ObjectId,ref:"Elder",required:true},
    name: {type:String,required:true},
    times: {
  type: [String],
  validate: {
    validator: (list) =>
      list.length > 0 && list.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)),
    message: "Give at least one time like 08:00 or 20:00",
  },
},
}, { timestamps: true });

module.exports = mongoose.model("Medicine", medicineSchema);