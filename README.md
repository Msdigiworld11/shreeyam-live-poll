# Shreeyam Live Poll — Cloud Edition
### MDP: AI for Workplace Productivity | TMIMS, Adipur | Dr. Sagar S. Tanna

**Zero network dependency** — participants join from any network, any device, anywhere.

---

## Deploy in 5 Minutes — Choose One

---

## Option A: Railway (Recommended — Easiest)

### Step 1: Create a GitHub repository

1. Go to **https://github.com** → Sign in (or create free account)
2. Click **"New repository"** (green button, top right)
3. Name it: `shreeyam-live-poll`
4. Keep it **Public**
5. Click **"Create repository"**

### Step 2: Upload your files to GitHub

On the new repository page, click **"uploading an existing file"**

Upload ALL these files:
```
server.js
package.json
facilitator.html
participant.html
Procfile
render.yaml
```

Click **"Commit changes"**

### Step 3: Deploy on Railway

1. Go to **https://railway.app** → Sign in with GitHub
2. Click **"New Project"**
3. Click **"Deploy from GitHub repo"**
4. Select **`shreeyam-live-poll`**
5. Railway auto-detects Node.js → Click **"Deploy Now"**
6. Wait ~2 minutes

### Step 4: Get your URL

- Go to your project → Click **"Settings"** tab → **"Domains"**
- Click **"Generate Domain"**
- You get a URL like: `shreeyam-live-poll.railway.app`

**That's it!**
- Facilitator: `https://shreeyam-live-poll.railway.app/facilitator`
- Participant:  `https://shreeyam-live-poll.railway.app`

---

## Option B: Render (Also Free)

### Step 1: Create GitHub repo (same as Railway Step 1 & 2 above)

### Step 2: Deploy on Render

1. Go to **https://render.com** → Sign in with GitHub
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo `shreeyam-live-poll`
4. Settings (Render auto-fills most from render.yaml):
   - **Name:** shreeyam-live-poll
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free
5. Click **"Create Web Service"**
6. Wait ~3 minutes for build

### Step 3: Get your URL

Render gives you: `https://shreeyam-live-poll.onrender.com`

- Facilitator: `https://shreeyam-live-poll.onrender.com/facilitator`
- Participant:  `https://shreeyam-live-poll.onrender.com`

---

## Day-of-Workshop Usage

### Before the session starts:
1. Open `https://your-app.railway.app/facilitator` on your laptop
2. Project your laptop screen to the room projector
3. Click **"Show QR Code"** button → a large QR appears on screen

### Participants join:
1. Participants open their phone camera
2. Scan the QR code on screen
3. Tap the link → opens in their browser (no app needed)
4. They're connected — from any network!

### During each session:
1. Select the question for that session from the left panel
2. Click **"Launch"** → question appears on participant phones instantly
3. Watch live bar charts / pie charts / word clouds update in real time
4. Click **"Stop"** when done → final results freeze on screen
5. Discuss the results → Click **"Clear"** → pick next question

---

## 15 Questions — Workshop Synced

| # | When to Use | Question | Type |
|---|---|---|---|
| Q1 | Icebreaker | What does AI mean to you right now? | Bar chart |
| Q2 | Session 1 | Which department do you work in? | Pie chart |
| Q3 | Session 1 | Have you ever used an AI tool? | Bar chart |
| Q4 | Session 1 | One word for "AI" | Word Cloud |
| Q5 | Session 2 | How did you write AI instructions before? | Bar chart |
| Q6 | Session 2 | Rate your prompt confidence now (1-5) | Rating bar |
| Q7 | Session 3 | Which task would help you most? | Bar chart |
| Q8 | Session 3 | How useful was Prompt Lab 1? | Rating bar |
| Q9 | Session 4 | Which AI function will you use first? | Pie chart |
| Q10 | Session 5 | Which AI tool excites you most? | Bar chart |
| Q11 | Session 6 | Rate your AI confidence now (1-5) | Rating bar |
| Q12 | Session 7 | **QUIZ:** What should never go in AI? | Bar chart |
| Q13 | Wrap-Up | One word from today's workshop | Word Cloud |
| Q14 | Wrap-Up | Rate the overall workshop (1-5) | Rating bar |
| Q15 | Wrap-Up | Will you use AI in 7 days? | Pie chart |

---

## Important: Free Tier Limits

### Railway Free Tier:
- $5 free credit/month (enough for many workshop hours)
- No sleep/spin-down on free tier
- **Best choice** for day-of reliability

### Render Free Tier:
- **Spins down after 15 minutes of inactivity**
- Takes ~30 seconds to wake up on first visit
- **Fix:** Open your facilitator URL 5 minutes before the session starts to wake it up

---

## Troubleshooting

**"WebSocket connection failed"**
→ Refresh the page. The server may have restarted.

**QR code not loading**
→ The QR uses api.qrserver.com (free public API). Needs internet on facilitator laptop.
→ If blocked: manually share the URL `https://your-app.railway.app` via WhatsApp.

**Render app takes 30 seconds to load**
→ Free tier sleeps after inactivity. Open it 5 min before workshop. After that it stays fast.

**Responses not showing**
→ Check that participants are on the correct URL (not localhost).
→ Refresh the facilitator screen.

---

## Files in This Package

```
live_poll_cloud/
├── server.js          ← Main server (cloud-ready)
├── package.json       ← Dependencies + start script
├── facilitator.html   ← Facilitator dashboard
├── participant.html   ← Participant mobile screen
├── Procfile           ← Railway deployment config
├── render.yaml        ← Render deployment config
└── README.md          ← This file
```

---

**Dr. Sagar S. Tanna** | TMIMS, Adipur | MDP: AI for Workplace Productivity | Shreeyam Power & Steel
