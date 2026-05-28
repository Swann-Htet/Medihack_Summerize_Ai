import { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../../examples/patient_large_data.json');
const RESULT_FILE = path.resolve(__dirname, '../../../examples/result.json');

const router = Router();

// GET — returns the large patient dataset (path matches the file name)
async function readPatients(req, res, next) {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    res.json(JSON.parse(raw));
  } catch (err) {
    next(err);
  }
}

// PUT — appends the AI summary into examples/result.json
async function writeResult(req, res, next) {
  try {
    let store = [];
    try {
      const raw = await fs.readFile(RESULT_FILE, 'utf-8');
      const parsed = raw.trim() ? JSON.parse(raw) : [];
      store = Array.isArray(parsed) ? parsed : [];
    } catch {
      store = [];
    }
    const entry = { ...req.body, received_at: new Date().toISOString() };
    store.push(entry);
    await fs.writeFile(RESULT_FILE, JSON.stringify(store, null, 2), 'utf-8');
    res.json({ success: true, stored: entry });
  } catch (err) {
    next(err);
  }
}

async function readResult(req, res, next) {
  try {
    const raw = await fs.readFile(RESULT_FILE, 'utf-8').catch(() => '[]');
    const parsed = raw.trim() ? JSON.parse(raw) : [];
    res.json({ records: Array.isArray(parsed) ? parsed : [] });
  } catch (err) {
    next(err);
  }
}

// New, file-name style paths
router.get('/examples/patient_large_data.json', readPatients);
router.put('/examples/result.json', writeResult);
router.get('/examples/result.json', readResult);

// Legacy aliases (kept for backward compatibility)
router.get('/patients', readPatients);
router.put('/patient-summary', writeResult);
router.get('/patient-summary', readResult);

export default router;
