# Saathi

A voice-first health companion for elders who live alone, with a dashboard and Telegram alerts for their family.

**Live demo:** https://saathi-app-6z8f.onrender.com

> Built solo as a second-year CSE student.

![Saathi dashboard](docs/dashboard.png)
![Elder screen](docs/elder.png)

## The problem

Many elders live alone while their children work in other cities. A missed medicine or a health problem can go unnoticed because nobody is there to ask. Elders often don't look after themselves, sometimes mix up their medicines, and say everything is fine when their children ask. Most health apps rely on small text, small buttons and English, which is exactly what many elders find hard.

## What Saathi does

- **Self-service setup.** A family signs up, adds their elders, and adds medicines with their times, all from the website.
- **Multiple elders.** One family account can manage more than one elder.
- **Elder phone linking.** Family connects an elder's phone with a 6-digit code, and can disconnect it if the phone is lost.
- **Speaks and listens.** The check-in question is read aloud and the answer is transcribed in Hindi, Bengali or English, using the browser's built-in speech tools.
- **Mood check-ins.** The elder taps how they feel and can add a spoken note.
- **Medicine schedule.** Each medicine has its own times, and a background job checks them every minute.
- **Telegram reminders and alerts.** A reminder is sent when a dose is due. If nobody confirms it within 30 minutes, the dose is recorded as missed and an alert is sent.
- **Family dashboard.** A green, yellow or red status for today:
  - green: no missed doses and a check-in done
  - yellow: one missed dose, or no check-in yet
  - red: two or more missed doses
- **Private by design.** Family and elder data needs a login token, and a family account can only access its own elders.

## How it works

```mermaid
flowchart LR
  B[React app in the browser] -->|REST + JWT| A[Express API]
  A --> D[(MongoDB Atlas)]
  J[node-cron reminder job] --> D
  J --> T[Telegram Bot API]
  A --> T
```

1. The React app logs in and gets a JWT, which it sends with its requests.
2. The Express API checks the token, then checks that the elder belongs to that account before touching any data.
3. A cron job inside the server runs every minute, sends due reminders, records unconfirmed doses as missed and alerts the family.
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

Create `server/.env`:

```
PORT=5000
MONGO_URI=
JWT_SECRET=
TELEGRAM_BOT_TOKEN=
CLIENT_URL=http://localhost:5173
```

Set `DISABLE_JOBS=true` if you don't want this copy to send reminders.

```bash
npm run dev
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000
```

In a second terminal:

```bash
cd Saathi/client
npm install
npm run dev
```

Open http://localhost:5173 in Chrome or Edge.

## Limitations and what I'd do next

- **Free hosting.** The server is kept awake with a scheduled ping. If it goes down, doses more than 2 hours old are skipped when it restarts.
- **One Telegram chat per elder.** Reminders and missed-dose alerts go to the same chat. Separate messages for elder and family are next.
- **India time only.** Medicine times are treated as IST.
- **Limited editing.** Medicines can be deleted but not edited, and elders can't be removed yet.
- **Voice depends on the browser.** It works best in Chrome and Edge and needs internet. Kokborok isn't supported.
- **No automated tests yet.**
- **It is not a medical device.** It reminds and reports. It doesn't diagnose or handle emergencies.