const cron =require("node-cron");
const Medicine = require("../models/Medicine");
const DoseLog = require("../models/DoseLog");
const sendTelegram = require("../utils/telegram");
const GRACE_MINUTES = 30;
const EARLY_MINUTES = 60;

function istTime(date){
   return new Intl.DateTimeFormat("en-GB",{
    timeZone: "Asia/Kolkata",
    hour:"2-digit",
    minute:"2-digit",
    hourCycle:"h23",
   }).format(date);
}

cron.schedule("* * * * *",async ()=> {
    try {
    const now=new Date();
    const current = istTime(now);
    console.log("Reminder check at",current);

    const due = await Medicine.find({times:current}).populate("elder");
    for(const m of due){
        await sendTelegram(m.elder.telegramChatId,`Reminder:${m.elder.name},time for ${m.name}`);
    }
    const past =new Date(now.getTime()-GRACE_MINUTES * 60 *1000);
   const pastTime  = istTime(past);
   const overdue = await Medicine.find({ times: pastTime }).populate("elder");
    const dueMoment = new Date(past);
   dueMoment.setSeconds(0, 0); 
    for (const m of overdue) {
      const logged = await DoseLog.findOne({
        medicine: m._id,
        createdAt: { $gte: new Date(dueMoment.getTime() - EARLY_MINUTES * 60 * 1000) },
      });
       if (!logged) {
        await DoseLog.create({
          elder: m.elder._id,
          medicine: m._id,
          status: "missed",
        });
        await sendTelegram(m.elder.telegramChatId,`Saathi alert: ${m.elder.name} missed ${m.name}`);
      }
    }
} catch (error){
    console.log("Reminder job error:", error.message);
}

});
