# Saathi

A voice-first health companion for elders who live alone, with a dashboard and Telegram alerts for their family.

> Built solo as a second-year CSE student. 
![Saathi dashboard](docs/dashboard.png)

## The problem

Many elders live alone while their children work in other cities. A missed medicine or an unnoticed health problem can go unseen simply because nobody is there to ask and elders genrally dont care for themself and somtimes they mismind the mrdicine nad wwhen the children asks they say its all fine. Most health apps rely on reading small text and tapping small buttons, in English, which is exactly what many elders find hard.

## What Saathi does
- **Self-service setup.** A family signs up, adds their elder, and adds medicines with their times, all from the website.
- **Speaks and listens in the elder's language.** The check-in question is read aloud and the answer is transcribed in Hindi, Bengali or English, using the browser's built-in speech tools.
- **Mood check-ins.** The elder taps how they feel and can add a spoken note.
- **Medicine schedule.** Each medicine has its own times, and a background job checks them every minute.
- **Telegram reminders and alerts.** A reminder is sent when a dose is due. If nobody confirms it within a grace period (30 minutes by default), the dose is recorded as missed and an alert is sent.
- **Family dashboard.** A green, yellow or red status for today:
  - green: no missed doses and a check-in done
  - yellow: one missed dose, or no check-in yet
  - red: two or more missed doses
- **Private by design.** Every request needs a login token, and a family account can only read or write data for its own elders.

## How it works

```mermaid
flowchart LR
  B[React app in the browser] -->|REST + JWT| A[Express API]
  A --> D[(MongoDB Atlas)]
  J[node-cron reminder job] --> D
  J --> T[Telegram Bot API]
  A --> T
```

1. The React app logs in and gets a JWT, which it sends with every request.
2. The Express API checks the token, then checks that the elder belongs to that account before touching any data.
3. A cron job inside the server runs every minute, finds medicines due now, and sends reminders. It also records doses that were never confirmed as missed and alerts the family.
4. The status route turns today's dose logs and check-ins into the green, yellow or red colour.

## Tech stack

- **Frontend:** React (Vite), Web Speech API
- **Backend:** Node.js, Express, JWT, bcrypt
- **Database:** MongoDB Atlas with Mongoose
- **Alerts:** Telegram Bot API
- **Scheduling:** node-cron

## Run it locally

You need Node.js, a free MongoDB Atlas cluster, and a Telegram bot token (from @BotFather).

```bash
git clone https://github.com/abhinay-128/Saathi.git
cd Saathi/server
npm install
```

Create `server/.env` with these names and your own values:

```
PORT=5000
MONGO_URI=
JWT_SECRET=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

```bash
npm run dev
```

In a second terminal:

```bash
cd Saathi/client
npm install
npm run dev
```

Open http://localhost:5173 in Chrome or Edge.

## Limitations and what I'd do next

I'd rather be upfront about these:

- **Reminders only run while the server is running.** The job lives inside the Express server, so a sleeping free-tier host won't send them. A real deployment needs an always-on server or a separate scheduler.
- **Alerts go to one Telegram chat** set in the server's settings, not to each family's own chat. Linking each account to its own Telegram chat is the next step.
- **Voice listening depends on the browser.** It works in Chrome and Edge and needs an internet connection, because the browser sends audio to a speech service. Some networks block it. Kokborok isn't supported.
- **One elder per account in the interface.** Sign-up, add-elder and add-medicine screens exist, but the app only shows the first elder linked to an account. There are no edit or delete screens yet, so changes to an elder or a medicine still go through the API.
- **The elder and family views share one page.** They should be separate screens.
- **The dashboard doesn't update live.** It loads the status when the page opens.
- **Time comes from the server's clock.** There's no time zone handling yet.
- **No automated tests yet.**
- **It is not a medical device.** It reminds and reports. It doesn't diagnose anything.

[def]: image.png