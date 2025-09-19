import express from 'express';
import cors from 'cors';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { STAFF, KNOWN_CALLERS } from './staff-data.js';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const OPENMIC_API = 'https://api.openmic.ai/v1';
const AUTH = { headers: { Authorization: `Bearer ${process.env.OPENMIC_API_KEY}` } };

function findEmployee(query) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return null;

  let hit = STAFF.find(e => e.name.toLowerCase() === q || e.department.toLowerCase() === q);
  if (hit) return hit;

  hit = STAFF.find(e => e.name.toLowerCase().includes(q));
  return hit || null;
}

// 1) Pre-call webhook
app.post('/webhooks/precall', async (req, res) => {
  try {
    const { call } = req.body || {};
    const from = call?.from_number || '';

    const vars = KNOWN_CALLERS[from] || {};
    return res.json({ call: { dynamic_variables: vars } });
  } catch (e) {
    return res.status(200).json({ call: { dynamic_variables: {} } });
  }
});

// 2) In-call custom function endpoint

app.post('/functions/lookup-employee', async (req, res) => {
  const name = req.body?.name;
  const match = findEmployee(name);
  if (!match) {
    return res.json({ status: 'not_found' });
  }
  return res.json({
    status: 'ok',
    result: {
      name: match.name,
      department: match.department,
      location: match.location,
      extension: match.extension,
      availability: match.availability
    }
  });
});

// 3) Post-call webhook

app.post('/webhooks/postcall', async (req, res) => {
  const report = req.body || {};
  try {
    const outDir = path.join(process.cwd(), 'call_reports');
    fs.mkdirSync(outDir, { recursive: true });
    const f = path.join(outDir, `${report.sessionId || Date.now()}.json`);
    fs.writeFileSync(f, JSON.stringify(report, null, 2));
    const outcome = `${report.sessionId} | ${report.direction} | success=${report.isSuccessful} | ${report.disconnectionReason}`;
    console.log(outcome);
    return res.status(200).json({ stored: true });
  } catch (e) {
    return res.status(200).json({ stored: false });
  }
});


// List bots
app.get('/api/bots', async (req, res) => {
  try {
    const r = await axios.get(`${OPENMIC_API}/bots`, AUTH);
    return res.json(r.data);
  } catch (e) {
    return res.status(e.response?.status || 500).json({ error: e.response?.data || e.message });
  }
});

// Create bot
app.post('/api/bots', async (req, res) => {
  try {
    const payload = req.body || {};
    const r = await axios.post(`${OPENMIC_API}/bots`, payload, AUTH);
    return res.status(201).json(r.data);
  } catch (e) {
    return res.status(e.response?.status || 500).json({ error: e.response?.data || e.message });
  }
});

// Update bot
app.patch('/api/bots/:uid', async (req, res) => {
  try {
    const r = await axios.patch(`${OPENMIC_API}/bots/${req.params.uid}`, req.body || {}, AUTH);
    return res.json(r.data);
  } catch (e) {
    return res.status(e.response?.status || 500).json({ error: e.response?.data || e.message });
  }
});

// Delete bot
app.delete('/api/bots/:uid', async (req, res) => {
  try {
    const r = await axios.delete(`${OPENMIC_API}/bots/${req.params.uid}`, AUTH);
    return res.json(r.data);
  } catch (e) {
    return res.status(e.response?.status || 500).json({ error: e.response?.data || e.message });
  }
});

// Call logs
app.get('/api/calls', async (req, res) => {
  try {
    const params = {};
    if (req.query.bot_id) params.bot_id = req.query.bot_id;
    const r = await axios.get(`${OPENMIC_API}/calls`, { ...AUTH, params });
    return res.json(r.data);
  } catch (e) {
    return res.status(e.response?.status || 500).json({ error: e.response?.data || e.message });
  }
});

app.listen(process.env.PORT || 4000, () => {
  console.log(`Server on http://localhost:${process.env.PORT || 4000}`);
});
