const cron =require("node-cron");
const Medicine = require("../models/Medicine");
const DoseLog = require("../models/DoseLog");
const sendTelegram = require("../utils/telegram");
const GRACE_MINUTES = 2;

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
    console.log("Checking for missed dose due at", pastTime);
} catch (error){
    console.log("Reminder job error:", error.message);
}

});