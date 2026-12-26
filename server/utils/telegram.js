const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const Elder = require("../models/Elder");

async function markAlert(chatId, failedAt) {
  try {
    await Elder.updateMany({ telegramChatId: chatId }, { lastAlertFailedAt: failedAt });
  } catch (error) {
    console.log("Could not save alert status:", error.message);
  }
}
async function sendTelegram(chatId,text) {
  if(!chatId){
    console.log("Telegram skipped: no chat ID for this elder");
    return false;
  }
  const token = process.env.TELEGRAM_BOT_TOKEN;
  //const chatId = process.env.TELEGRAM_CHAT_ID;
 for (let attempt = 1; attempt <= 3; attempt++) {
  try{
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json();
      if (data.ok) {
        console.log("Telegram sent");
        await markAlert(chatId, null);
        return true;  
      }
 console.log(`Telegram error (try ${attempt}): ${data.description}`);
 if (res.status < 500 && res.status !== 429) break;
    } catch (error) {
      console.log(`Telegram network error (try ${attempt}): ${error.name}`);
    }
    if (attempt < 3) await wait(attempt * 2000);
  }
  await markAlert(chatId, new Date()); 
  return false;
}
module.exports = sendTelegram;