"use strict";
const express = require("express");
const app = express();

app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
const timeBlockRouter = require("./routes/timeBlockRouter");
const taskRouter      = require("./routes/taskRouter");

app.use("/timeBlock", timeBlockRouter);
app.use("/task",      taskRouter);

// ── Health check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "Time Planner API is running." });
});

// ── 404 handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Time Planner backend running on http://localhost:${PORT}`);
});

module.exports = app;
