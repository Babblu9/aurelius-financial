require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sql = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// Format rupees: 2450000 → "₹24,50,000"
function formatRupees(amount) {
  if (amount === 0 || amount === null) return "₹0";
  const s = String(amount);
  // Indian numbering: last 3 digits, then groups of 2
  if (s.length <= 3) return "₹" + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return "₹" + grouped + "," + last3;
}

// Format date: "2026-06-25" → "June 25, 2026"
function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

// ── 1. GET /getClientPortfolio ──────────────────────────────────────────────
app.post("/getClientPortfolio", async (req, res) => {
  const { client_name } = req.body;
  if (!client_name) {
    return res.status(400).json({ error: "client_name is required" });
  }
  try {
    const rows = await sql`
      SELECT p.portfolio_value, p.risk_profile, c.relationship_manager
      FROM portfolios p
      JOIN clients c ON c.id = p.client_id
      WHERE LOWER(c.name) = LOWER(${client_name})
      LIMIT 1
    `;
    if (rows.length === 0) {
      return res.status(404).json({ error: "Client not found" });
    }
    const r = rows[0];
    res.json({
      portfolio_value: formatRupees(r.portfolio_value),
      risk_profile: r.risk_profile,
      relationship_manager: r.relationship_manager,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ── 2. POST /getInvoiceStatus ───────────────────────────────────────────────
app.post("/getInvoiceStatus", async (req, res) => {
  const { client_name } = req.body;
  if (!client_name) {
    return res.status(400).json({ error: "client_name is required" });
  }
  try {
    const rows = await sql`
      SELECT i.paid_amount, i.pending_amount, i.due_date
      FROM invoices i
      JOIN clients c ON c.id = i.client_id
      WHERE LOWER(c.name) = LOWER(${client_name})
      ORDER BY i.due_date DESC
      LIMIT 1
    `;
    if (rows.length === 0) {
      return res.status(404).json({ error: "Client not found" });
    }
    const r = rows[0];
    res.json({
      paid_amount: formatRupees(r.paid_amount),
      pending_amount: formatRupees(r.pending_amount),
      due_date: formatDate(r.due_date),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ── 3. POST /getUpcomingMeeting ─────────────────────────────────────────────
app.post("/getUpcomingMeeting", async (req, res) => {
  const { client_name } = req.body;
  if (!client_name) {
    return res.status(400).json({ error: "client_name is required" });
  }
  try {
    const rows = await sql`
      SELECT m.date, m.time, m.advisor
      FROM meetings m
      JOIN clients c ON c.id = m.client_id
      WHERE LOWER(c.name) = LOWER(${client_name})
        AND m.date >= CURRENT_DATE
      ORDER BY m.date ASC
      LIMIT 1
    `;
    if (rows.length === 0) {
      return res
        .status(404)
        .json({ error: "No upcoming meetings found for this client" });
    }
    const r = rows[0];
    res.json({
      date: formatDate(r.date),
      time: r.time,
      advisor: r.advisor,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ── Health check ────────────────────────────────────────────────────────────
app.get("/health", (_, res) => res.json({ status: "ok", service: "Aurelius Financial Advisory API" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Aurelius Financial API running on port ${PORT}`);
});
