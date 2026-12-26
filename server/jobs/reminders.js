const cron = require("node-cron");
const Medicine = require("../models/Medicine");
const DoseLog = require("../models/DoseLog");
const ReminderLog = require("../models/ReminderLog");
const sendTelegram = require("../utils/telegram");

const GRACE_MINUTES = 30;
const EARLY_MINUTES = 60;
const CATCHUP_HOURS = 2; // ignore doses older than this
const MINUTE = 60 * 1000;


function istDay(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
}

async function handleDose(m, dueAt, now) {
  const age = now - dueAt;
  if (age < 0 || age > CATCHUP_HOURS * 60 * MINUTE || dueAt < m.createdAt) return;

  let record = await ReminderLog.findOne({ medicine: m._id, dueAt });
  const isNew = !record;
  if (isNew) record = await ReminderLog.create({ medicine: m._id, dueAt });
  if (record.missedChecked) return;

  const logged = await DoseLog.findOne({
    medicine: m._id,
    createdAt: { $gte: new Date(dueAt.getTime() - EARLY_MINUTES * MINUTE) },
  });

  if (age < GRACE_MINUTES * MINUTE) {
    if (isNew && !logged) {
      await sendTelegram(m.elder.telegramChatId, `Reminder: ${m.elder.name}, time for ${m.name}`);
    }
    return;
  }

  if (!logged) {
    await DoseLog.create({ elder: m.elder._id, medicine: m._id, status: "missed" });
  }
  record.missedChecked = true;
  await record.save();
  if (!logged) {
    await sendTelegram(m.elder.telegramChatId, `Saathi alert: ${m.elder.name} missed ${m.name}`);
  }
}

cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();
    const days = [istDay(new Date(now.getTime() - 24 * 60 * MINUTE)), istDay(now)];
    const medicines = await Medicine.find().populate("elder");

    for (const m of medicines) {
      if (!m.elder) continue;
      for (const day of days) {
        for (const time of m.times) {
          try {
            await handleDose(m, new Date(`${day}T${time}:00+05:30`), now);
          } catch (error) {
            console.log("Reminder error:", error.message);
          }
        }
      }
    }
  } catch (error) {
    console.log("Reminder job error:", error.message);
  }
});