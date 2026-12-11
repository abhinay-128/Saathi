const cron =require("node-cron");
const Medicine = require("../models/Medicine");
const DoseLog = require("../models/DoseLog");
const sendTelegram = require("../utils/telegram");
const GRACE_MINUTES = 30;

cron.schedule("* * * * *",async ()=> {
    try {
    const now=new Date();
    const hh = String(now.getHours()).padStart(2,"0");
    const mm= String(now.getMinutes()).padStart(2,"0");
    const current = `${hh}:${mm}`;

    console.log("Reminder check at",current);

    const due = await Medicine.find({times:current}).populate("elder");
    for(const m of due){
        await sendTelegram(`Reminder:${m.elder.name},time for ${m.name}`);
    }
    const past =new Date(now.getTime()-GRACE_MINUTES * 60 *1000);
    const pastTime=
    String(past.getHours()).padStart(2, "0") + ":" +
    String(past.getMinutes()).padStart(2,"0");
   const overdue = await Medicine.find({ times: pastTime }).populate("elder");
    const dueMoment = new Date(past);
   dueMoment.setSeconds(0, 0); 
    for (const m of overdue) {
      const logged = await DoseLog.findOne({
        medicine: m._id,
        createdAt: { $gte: dueMoment },
      });
       if (!logged) {
        await DoseLog.create({
          elder: m.elder._id,
          medicine: m._id,
          status: "missed",
        });
        await sendTelegram(`Saathi alert: ${m.elder.name} missed ${m.name}`);
      }
    }
} catch (error){
    console.log("Reminder job error:", error.message);
}

});