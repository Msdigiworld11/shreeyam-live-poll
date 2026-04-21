/**
 * Shreeyam Power & Steel — Live Workshop Polling Server v2.0 (Cloud Edition)
 * MDP: AI for Workplace Productivity | TMIMS, Adipur | Dr. Sagar S. Tanna
 *
 * Deploy FREE on Railway:  https://railway.app
 * Deploy FREE on Render:   https://render.com
 *
 * Local usage:
 *   npm install
 *   node server.js
 */

const express   = require("express");
const http      = require("http");
const WebSocket = require("ws");
const path      = require("path");
const fs        = require("fs");

const app    = express();
const server = http.createServer(app);
const wss    = new WebSocket.Server({ server });
const PORT   = process.env.PORT || 3000;

// ── Question Bank ─────────────────────────────────────────────────────────────
const QUESTION_BANK = [
  { id:"q1",  session:"Icebreaker",            type:"mcq",       chart:"bar",  text:"What does AI mean to you right now?",                                            options:["It's exciting & I'm curious","It feels complicated & technical","It might replace my job","I use it already daily"] },
  { id:"q2",  session:"Session 1 — AI Fundamentals", type:"mcq", chart:"pie",  text:"Which department do you work in?",                                               options:["Operations / Production","HR & Administration","Finance & Accounts","Procurement / Stores","Quality & Safety","Other"] },
  { id:"q3",  session:"Session 1 — AI Fundamentals", type:"mcq", chart:"bar",  text:"Have you ever used an AI tool (ChatGPT, Gemini, Siri etc.)?",                   options:["Yes — I use it regularly","Yes — tried it once or twice","Heard of it, never tried","No idea what it is"] },
  { id:"q4",  session:"Session 1 — AI Fundamentals", type:"wordcloud", chart:"wordcloud", text:"In ONE word — what comes to mind when you hear 'Artificial Intelligence'?", options:[] },
  { id:"q5",  session:"Session 2 — Prompt Engineering", type:"mcq", chart:"bar", text:"Before this session, how did you write AI instructions?",                     options:["Very short — just a few words","A full sentence or two","Detailed with role & context","I never used AI before today"] },
  { id:"q6",  session:"Session 2 — Prompt Engineering", type:"rating", chart:"bar", text:"Rate your confidence in writing a good AI prompt RIGHT NOW (1–5)",         options:["1 — Not at all","2 — Slightly","3 — Somewhat","4 — Fairly confident","5 — Very confident"] },
  { id:"q7",  session:"Session 3 — Prompt Lab 1", type:"mcq", chart:"bar",     text:"Which task would help you MOST at work if AI could do it faster?",              options:["Writing emails & communication","Shift reports & documentation","Summarising long reports","Creating checklists & SOPs","Meeting minutes & agendas","Vendor emails & follow-ups"] },
  { id:"q8",  session:"Session 3 — Prompt Lab 1", type:"rating", chart:"bar",  text:"How useful was Prompt Lab 1? (1–5)",                                            options:["1 — Not useful","2 — Slightly useful","3 — Moderately useful","4 — Very useful","5 — Extremely useful"] },
  { id:"q9",  session:"Session 4 — Daily Work Functions", type:"mcq", chart:"pie", text:"Which AI function will you USE FIRST starting tomorrow?",                   options:["Drafting professional emails","Writing reports & memos","Summarising documents","Creating checklists / SOPs","Decision support & comparisons","Translating notices"] },
  { id:"q10", session:"Session 5 — AI Tools",    type:"mcq",    chart:"bar",   text:"Which AI tool are you most excited to try after today?",                        options:["ChatGPT","Google Gemini","Microsoft Copilot","Claude","Canva AI","Grammarly"] },
  { id:"q11", session:"Session 6 — Prompt Lab 2", type:"rating", chart:"bar",  text:"Rate your confidence in using AI independently for work tasks now (1–5)",      options:["1 — Not confident","2 — Slightly confident","3 — Somewhat confident","4 — Fairly confident","5 — Very confident"] },
  { id:"q12", session:"Session 7 — Responsible AI", type:"mcq", chart:"bar",   text:"Which data should you NEVER share with public AI tools? (Quiz!)",              options:["Employee salary data","Generic email templates","Dummy production data","Publicly available news"], correctAnswer:0 },
  { id:"q13", session:"Wrap-Up",                 type:"wordcloud", chart:"wordcloud", text:"In ONE word — what will you remember most from today's workshop?",        options:[] },
  { id:"q14", session:"Wrap-Up",                 type:"rating", chart:"bar",   text:"Overall, how would you rate today's workshop? (1–5)",                           options:["1 — Poor","2 — Below average","3 — Average","4 — Good","5 — Excellent"] },
  { id:"q15", session:"Wrap-Up",                 type:"mcq",    chart:"pie",   text:"Will you use AI at work within the next 7 days?",                              options:["Definitely yes!","Probably yes","Maybe, need more practice","Not sure yet"] },
];

// ── State ─────────────────────────────────────────────────────────────────────
let state = {
  currentQuestion:  null,
  active:           false,
  responses:        {},   // questionId → { key: count }
  totalResponded:   {},   // questionId → Set of participantIds
  participantCount: 0,
};

// ── WebSocket helpers ─────────────────────────────────────────────────────────
function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(c => { if (c.readyState === WebSocket.OPEN) c.send(msg); });
}

function sendTo(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}

// ── WebSocket connections ─────────────────────────────────────────────────────
wss.on("connection", (ws, req) => {
  const url = new URL(req.url, `http://localhost`);
  ws.role = url.searchParams.get("role") === "facilitator" ? "facilitator" : "participant";
  ws.pid  = Math.random().toString(36).slice(2, 9);

  if (ws.role === "participant") state.participantCount++;

  // Send initial state
  sendTo(ws, {
    type:             "init",
    role:             ws.role,
    pid:              ws.pid,
    question:         state.currentQuestion,
    active:           state.active,
    results:          state.currentQuestion ? (state.responses[state.currentQuestion.id] || {}) : {},
    totalVotes:       state.currentQuestion ? (state.totalResponded[state.currentQuestion.id]?.size || 0) : 0,
    participantCount: state.participantCount,
    questions:        ws.role === "facilitator" ? QUESTION_BANK : undefined,
  });

  // Notify facilitators of new participant count
  if (ws.role === "participant") {
    wss.clients.forEach(c => {
      if (c.role === "facilitator" && c.readyState === WebSocket.OPEN) {
        sendTo(c, { type: "participant_count", count: state.participantCount });
      }
    });
  }

  ws.on("message", raw => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    // ── FACILITATOR ACTIONS ──
    if (msg.type === "launch_question" && ws.role === "facilitator") {
      const q = QUESTION_BANK.find(x => x.id === msg.questionId);
      if (!q) return;
      state.currentQuestion = q;
      state.active = true;
      if (!state.responses[q.id])     state.responses[q.id]     = {};
      if (!state.totalResponded[q.id]) state.totalResponded[q.id] = new Set();
      broadcast({ type: "question", question: q, active: true });
    }

    if (msg.type === "stop_question" && ws.role === "facilitator") {
      state.active = false;
      broadcast({
        type:       "stopped",
        results:    state.responses[state.currentQuestion?.id] || {},
        totalVotes: state.totalResponded[state.currentQuestion?.id]?.size || 0,
      });
    }

    if (msg.type === "clear" && ws.role === "facilitator") {
      state.currentQuestion = null;
      state.active = false;
      broadcast({ type: "cleared" });
    }

    // ── PARTICIPANT RESPONSE ──
    if (msg.type === "response" && ws.role === "participant") {
      const q = state.currentQuestion;
      if (!q || !state.active) return;
      const responded = state.totalResponded[q.id];
      if (responded.has(ws.pid)) return; // one vote per participant
      responded.add(ws.pid);
      const key = String(msg.value);
      state.responses[q.id][key] = (state.responses[q.id][key] || 0) + 1;
      // Confirm to participant
      sendTo(ws, { type: "confirmed", value: msg.value });
      // Broadcast live update
      broadcast({
        type:       "update",
        questionId: q.id,
        results:    state.responses[q.id],
        totalVotes: responded.size,
      });
    }
  });

  ws.on("close", () => {
    if (ws.role === "participant") {
      state.participantCount = Math.max(0, state.participantCount - 1);
      wss.clients.forEach(c => {
        if (c.role === "facilitator" && c.readyState === WebSocket.OPEN) {
          sendTo(c, { type: "participant_count", count: state.participantCount });
        }
      });
    }
  });
});

// ── HTTP routes ───────────────────────────────────────────────────────────────
// Serve HTML from files (works locally and on cloud with same code)
const FACILITATOR_HTML = fs.readFileSync(path.join(__dirname, "facilitator.html"), "utf8");
const PARTICIPANT_HTML = fs.readFileSync(path.join(__dirname, "participant.html"), "utf8");

app.get("/facilitator", (_req, res) => res.send(FACILITATOR_HTML));
app.get("/", (_req, res) => res.send(PARTICIPANT_HTML));
app.get("/health", (_req, res) => res.json({ status: "ok", participants: state.participantCount }));
app.get("/questions", (_req, res) => res.json(QUESTION_BANK));

// ── Start ─────────────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  const local = `http://localhost:${PORT}`;
  console.log(`\n╔══════════════════════════════════════════════════════╗`);
  console.log(`║   Shreeyam Live Poll  —  Cloud Edition v2.0         ║`);
  console.log(`╠══════════════════════════════════════════════════════╣`);
  console.log(`║   Facilitator : ${local}/facilitator          ║`);
  console.log(`║   Participant : ${local}                      ║`);
  console.log(`║   Health check: ${local}/health               ║`);
  console.log(`╚══════════════════════════════════════════════════════╝\n`);
});
