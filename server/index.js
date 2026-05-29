import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { enrichMedicine, getDb, initDb } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'pharmaflow-dev-secret';

app.use(cors());
app.use(express.json());

let dbReady;
function ensureDb(_req, res, next) {
  dbReady ??= initDb();
  dbReady.then(() => next()).catch(error => {
    console.error(error);
    res.status(500).json({ message: 'Database initialization failed' });
  });
}

function signUser(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
}

function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Missing authorization token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

app.get('/', (_req, res) => res.json({ name: 'PharmaFlow AI API', status: 'online' }));
app.use('/api', ensureDb);

app.post('/api/auth/login', async (req, res) => {
  const user = await getDb().get('SELECT * FROM users WHERE email = ?', req.body.email);
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) return res.status(401).json({ message: 'Invalid email or password' });
  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.json({ token: signUser(user), user: safeUser });
});

app.get('/api/auth/me', auth, async (req, res) => {
  const user = await getDb().get('SELECT id, name, email, role, createdAt FROM users WHERE id = ?', req.user.id);
  res.json({ user });
});

async function medicines(query = {}) {
  const rows = await getDb().all('SELECT * FROM medicines ORDER BY expiryDate ASC, quantity ASC');
  const search = (query.search || '').toLowerCase();
  return rows
    .map(enrichMedicine)
    .filter(m => !search || `${m.medicineName} ${m.batchNumber} ${m.supplier} ${m.manufacturer}`.toLowerCase().includes(search))
    .filter(m => !query.category || query.category === 'All' || m.category === query.category)
    .filter(m => !query.expiryStatus || query.expiryStatus === 'All' || m.expiryStatus === query.expiryStatus)
    .filter(m => !query.stockStatus || query.stockStatus === 'All' || m.stockStatus === query.stockStatus);
}

app.get('/api/medicines', auth, async (req, res) => res.json({ medicines: await medicines(req.query) }));
app.get('/api/medicines/:id', auth, async (req, res) => {
  const item = await getDb().get('SELECT * FROM medicines WHERE id = ?', req.params.id);
  if (!item) return res.status(404).json({ message: 'Medicine not found' });
  res.json({ medicine: enrichMedicine(item) });
});
app.post('/api/medicines', auth, async (req, res) => {
  const med = enrichMedicine(req.body);
  const now = new Date().toISOString();
  const result = await getDb().run(
    `INSERT INTO medicines (medicineName, batchNumber, manufacturer, supplier, category, quantity, minimumStockLevel, unitPrice, manufacturingDate, expiryDate, rackLocation, notes, stockStatus, expiryStatus, inventoryValue, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    med.medicineName, med.batchNumber, med.manufacturer, med.supplier, med.category, med.quantity, med.minimumStockLevel, med.unitPrice, med.manufacturingDate, med.expiryDate, med.rackLocation, med.notes || '', med.stockStatus, med.expiryStatus, med.inventoryValue, now, now
  );
  res.status(201).json({ medicine: { id: result.lastID, ...med, createdAt: now, updatedAt: now } });
});
app.put('/api/medicines/:id', auth, async (req, res) => {
  const current = await getDb().get('SELECT * FROM medicines WHERE id = ?', req.params.id);
  if (!current) return res.status(404).json({ message: 'Medicine not found' });
  const med = enrichMedicine({ ...current, ...req.body });
  const now = new Date().toISOString();
  await getDb().run(
    `UPDATE medicines SET medicineName=?, batchNumber=?, manufacturer=?, supplier=?, category=?, quantity=?, minimumStockLevel=?, unitPrice=?, manufacturingDate=?, expiryDate=?, rackLocation=?, notes=?, stockStatus=?, expiryStatus=?, inventoryValue=?, updatedAt=? WHERE id=?`,
    med.medicineName, med.batchNumber, med.manufacturer, med.supplier, med.category, med.quantity, med.minimumStockLevel, med.unitPrice, med.manufacturingDate, med.expiryDate, med.rackLocation, med.notes || '', med.stockStatus, med.expiryStatus, med.inventoryValue, now, req.params.id
  );
  res.json({ medicine: { ...med, id: Number(req.params.id), updatedAt: now } });
});
app.delete('/api/medicines/:id', auth, async (req, res) => {
  await getDb().run('DELETE FROM damagedStock WHERE medicineId = ?', req.params.id);
  await getDb().run('DELETE FROM medicines WHERE id = ?', req.params.id);
  res.json({ message: 'Medicine deleted' });
});

function buckets(items) {
  return {
    expired: items.filter(m => m.expiryStatus === 'expired'),
    in30Days: items.filter(m => m.expiryStatus === 'critical'),
    in60Days: items.filter(m => m.expiryStatus === 'warning'),
    in90Days: items.filter(m => m.expiryStatus === 'moderate'),
  };
}

app.get('/api/alerts/expiry', auth, async (_req, res) => res.json(buckets(await medicines())));
app.get('/api/alerts/low-stock', auth, async (_req, res) => {
  const items = (await medicines()).map(m => ({ ...m, suggestedReorderQuantity: Math.max(m.minimumStockLevel * 2 - m.quantity, 0) }));
  res.json({ critical: items.filter(m => m.stockStatus === 'critical'), low: items.filter(m => m.stockStatus === 'low') });
});
app.get('/api/damaged-stock', auth, async (_req, res) => {
  const records = await getDb().all('SELECT d.*, m.medicineName, m.batchNumber FROM damagedStock d JOIN medicines m ON m.id = d.medicineId ORDER BY d.createdAt DESC');
  res.json({ records });
});
app.post('/api/damaged-stock', auth, async (req, res) => {
  const med = await getDb().get('SELECT * FROM medicines WHERE id = ?', req.body.medicineId);
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  const quantity = Number(req.body.quantity || 0);
  const lossValue = quantity * Number(med.unitPrice);
  const now = new Date().toISOString();
  const result = await getDb().run('INSERT INTO damagedStock (medicineId, quantity, reason, lossValue, createdAt) VALUES (?, ?, ?, ?, ?)', med.id, quantity, req.body.reason, lossValue, now);
  res.status(201).json({ record: { id: result.lastID, medicineId: med.id, medicineName: med.medicineName, batchNumber: med.batchNumber, quantity, reason: req.body.reason, lossValue, createdAt: now } });
});

function group(items, key, valueKey = 'count') {
  const map = new Map();
  items.forEach(item => map.set(item[key], (map.get(item[key]) || 0) + (valueKey === 'value' ? item.inventoryValue : 1)));
  return [...map.entries()].map(([name, value]) => ({ [key]: name, [valueKey]: value }));
}

async function dashboardData() {
  const items = await medicines();
  const damaged = await getDb().all('SELECT * FROM damagedStock');
  const low = items.filter(m => m.stockStatus === 'low');
  const critical = items.filter(m => m.stockStatus === 'critical');
  const expiringSoon = items.filter(m => ['critical', 'warning', 'moderate'].includes(m.expiryStatus));
  const expired = items.filter(m => m.expiryStatus === 'expired');
  const expiryBuckets = buckets(items);
  return {
    summary: {
      totalMedicines: new Set(items.map(m => m.medicineName)).size,
      totalBatches: items.length,
      lowStockItems: low.length,
      criticalLowStock: critical.length,
      expiringSoon: expiringSoon.length,
      expiredStock: expired.length,
      totalInventoryValue: items.reduce((sum, m) => sum + m.inventoryValue, 0),
      damagedStockValue: damaged.reduce((sum, d) => sum + d.lossValue, 0),
    },
    urgentAlerts: [...expired, ...critical, ...items.filter(m => m.expiryStatus === 'critical')].slice(0, 6),
    expiringThisWeek: items.filter(m => m.expiryStatus !== 'expired' && Math.ceil((new Date(m.expiryDate) - new Date()) / 86400000) <= 7).slice(0, 6),
    lowStockPriority: [...critical, ...low].slice(0, 6),
    categoryDistribution: group(items, 'category'),
    expiryTimeline: [
      { bucket: 'Expired', count: expiryBuckets.expired.length },
      { bucket: '30 Days', count: expiryBuckets.in30Days.length },
      { bucket: '60 Days', count: expiryBuckets.in60Days.length },
      { bucket: '90 Days', count: expiryBuckets.in90Days.length },
      { bucket: 'Safe', count: items.filter(m => m.expiryStatus === 'safe').length },
    ],
    supplierSnapshot: group(items, 'supplier', 'value').map(s => ({ supplier: s.supplier, value: s.value, batches: items.filter(m => m.supplier === s.supplier).length })).slice(0, 8),
  };
}

app.get('/api/stats/dashboard', auth, async (_req, res) => res.json(await dashboardData()));
app.get('/api/stats/analytics', auth, async (_req, res) => {
  const data = await dashboardData();
  const items = await medicines();
  res.json({
    categoryDistribution: data.categoryDistribution,
    valueByCategory: group(items, 'category', 'value'),
    expiryRiskTimeline: data.expiryTimeline,
    lowStockTrend: [{ week: 'W1', low: 5, critical: 2 }, { week: 'W2', low: 7, critical: 3 }, { week: 'W3', low: 6, critical: 4 }, { week: 'W4', low: data.summary.lowStockItems, critical: data.summary.criticalLowStock }],
    supplierValue: data.supplierSnapshot,
  });
});

if (!process.env.VERCEL) {
  await initDb();
  app.listen(PORT, () => console.log(`PharmaFlow AI API running on http://localhost:${PORT}`));
}

export default app;
