const CATEGORIES = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Medical Device'];
const d = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};
const daysUntil = (date) => Math.ceil((new Date(`${date}T23:59:59`) - new Date()) / 86400000);
const expiryStatus = (date) => {
  const days = daysUntil(date);
  if (days < 0) return 'expired';
  if (days <= 30) return 'critical';
  if (days <= 60) return 'warning';
  if (days <= 90) return 'moderate';
  return 'safe';
};
const stockStatus = (quantity, minimum) => Number(quantity) <= 5 ? 'critical' : Number(quantity) <= Number(minimum) ? 'low' : 'healthy';
const enrich = (m) => ({ ...m, quantity: Number(m.quantity), minimumStockLevel: Number(m.minimumStockLevel), unitPrice: Number(m.unitPrice), stockStatus: stockStatus(m.quantity, m.minimumStockLevel), expiryStatus: expiryStatus(m.expiryDate), inventoryValue: Number(m.quantity) * Number(m.unitPrice) });
const row = (id, medicineName, batchNumber, manufacturer, supplier, category, quantity, minimumStockLevel, unitPrice, mfgOffset, expOffset, rackLocation, notes = '') => enrich({ id, medicineName, batchNumber, manufacturer, supplier, category, quantity, minimumStockLevel, unitPrice, manufacturingDate: d(mfgOffset), expiryDate: d(expOffset), rackLocation, notes, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
const seed = () => ({
  medicines: [
    row(1,'Paracetamol 500mg','PCM-2401-A','Cipla Labs','MediLink Distributors','Tablet',320,80,1.8,-220,420,'A-01'),
    row(2,'Amoxicillin 250mg','AMX-2402-B','Sun Pharma','HealthBridge Supply','Capsule',42,50,6.5,-180,24,'A-03'),
    row(3,'Cetirizine 10mg','CTZ-2405-C','Dr Reddy Labs','CarePlus Wholesale','Tablet',4,30,2.2,-90,160,'B-02'),
    row(4,'Azithromycin 500mg','AZT-2309-D','Alkem Pharma','MediLink Distributors','Tablet',18,40,14,-330,-12,'A-05'),
    row(5,'Metformin 500mg','MTF-2410-E','USV Pharma','WellCare Distribution','Tablet',260,70,3.1,-120,540,'C-01'),
    row(6,'Pantoprazole 40mg','PTZ-2407-F','Torrent Pharma','CarePlus Wholesale','Tablet',67,65,4.8,-150,58,'C-03'),
    row(7,'Vitamin D3 60000 IU','VD3-2411-G','Mankind Pharma','HealthBridge Supply','Capsule',120,45,18.5,-65,88,'B-06'),
    row(8,'Cough Syrup 100ml','CSY-2403-H','Glenmark','MediLink Distributors','Syrup',22,35,62,-200,28,'S-02'),
    row(9,'Insulin Injection','INS-2406-I','NovoCare','ColdChain Pharma','Injection',9,25,420,-70,44,'Cold-01'),
    row(10,'Eye Drops Lubricant','EYE-2412-J','FDC Limited','OptiMed Supply','Drops',55,30,78,-40,75,'D-01'),
    row(11,'ORS Sachets','ORS-2408-K','Electral Health','WellCare Distribution','Tablet',500,100,3.5,-160,300,'A-09'),
    row(12,'Antiseptic Cream','ANT-2308-L','Himalaya Wellness','CarePlus Wholesale','Ointment',13,35,48,-360,-4,'O-01'),
    row(13,'Dolo 650','DOL-2415-M','Micro Labs','MediLink Distributors','Tablet',140,75,2.4,-80,240,'A-02'),
    row(14,'Rabeprazole 20mg','RAB-2416-N','Lupin Pharma','WellCare Distribution','Tablet',29,45,5.8,-95,33,'C-05'),
    row(15,'Montelukast 10mg','MON-2417-O','Glenmark','HealthBridge Supply','Tablet',96,40,9.5,-88,125,'B-04'),
    row(16,'Salbutamol Inhaler','SAL-2418-P','Cipla Respiratory','RespiraMed Supply','Medical Device',7,20,185,-130,64,'MD-02'),
    row(17,'Diclofenac Gel','DIC-2419-Q','Novartis India','CarePlus Wholesale','Ointment',61,25,86,-110,390,'O-04'),
    row(18,'Hydrogen Peroxide','HPX-2420-R','Merck Life','SurgiPlus Supply','Medical Device',25,20,32,-60,92,'MD-05'),
    row(19,'Cefixime 200mg','CFX-2421-S','Macleods','HealthBridge Supply','Tablet',3,30,12,-40,210,'A-07'),
    row(20,'Domperidone Syrup','DOM-2422-T','Torrent Pharma','CarePlus Wholesale','Syrup',36,30,54,-70,55,'S-03'),
    row(21,'Atorvastatin 10mg','ATO-2423-U','Zydus Lifesciences','WellCare Distribution','Tablet',180,60,4.2,-50,700,'C-06'),
    row(22,'Losartan 50mg','LOS-2424-V','Intas Pharma','WellCare Distribution','Tablet',52,55,3.9,-100,15,'C-08'),
    row(23,'Iron Folic Acid','IFA-2425-W','Abbott India','MediLink Distributors','Tablet',210,75,2.9,-90,260,'B-08'),
    row(24,'Multivitamin Syrup','MVS-2426-X','Apex Labs','HealthBridge Supply','Syrup',5,25,96,-30,34,'S-05'),
    row(25,'Sterile Gloves Box','GLV-2427-Y','SurgiCare','SurgiPlus Supply','Medical Device',160,50,310,-20,620,'MD-01'),
    row(26,'Insulin Pen Needles','IPN-2428-Z','BD Medical','ColdChain Pharma','Medical Device',8,30,290,-50,180,'Cold-02'),
    row(27,'Chloramphenicol Eye Drops','CED-2429-A1','FDC Limited','OptiMed Supply','Drops',24,20,64,-65,-2,'D-03'),
    row(28,'Calcium Tablets','CAL-2430-B1','Shelcal','MediLink Distributors','Tablet',90,50,5.5,-45,95,'B-09'),
    row(29,'Ondansetron Injection','OND-2431-C1','GSK Pharma','ColdChain Pharma','Injection',17,25,34,-70,27,'Cold-03'),
    row(30,'Betadine Gargle','BET-2432-D1','Win Medicare','CarePlus Wholesale','Syrup',73,35,138,-110,160,'S-08'),
  ],
  damaged: [],
  nextMedicineId: 31,
  nextDamageId: 1,
});
const store = globalThis.__pharmaflowStore || (globalThis.__pharmaflowStore = seed());
const user = { id: 1, name: 'Pharma Admin', email: 'admin@pharmaflow.com', role: 'admin' };
const json = (res, status, payload) => { res.statusCode = status; res.setHeader('Content-Type','application/json'); res.setHeader('Access-Control-Allow-Origin','*'); res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization'); res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, DELETE, OPTIONS'); res.end(JSON.stringify(payload)); };
const readBody = async (req) => { const chunks = []; for await (const chunk of req) chunks.push(chunk); const raw = Buffer.concat(chunks).toString(); return raw ? JSON.parse(raw) : {}; };
const auth = (req) => req.headers.authorization?.startsWith('Bearer ');
const group = (items, key, valueKey = 'count') => [...items.reduce((map, item) => map.set(item[key], (map.get(item[key]) || 0) + (valueKey === 'value' ? item.inventoryValue : 1)), new Map())].map(([name, value]) => ({ [key]: name, [valueKey]: value }));
const medicineList = (query = {}) => store.medicines.map(enrich).filter(m => !query.search || `${m.medicineName} ${m.batchNumber} ${m.supplier} ${m.manufacturer}`.toLowerCase().includes(query.search.toLowerCase())).filter(m => !query.category || query.category === 'All' || m.category === query.category).filter(m => !query.expiryStatus || query.expiryStatus === 'All' || m.expiryStatus === query.expiryStatus).filter(m => !query.stockStatus || query.stockStatus === 'All' || m.stockStatus === query.stockStatus).sort((a,b)=>new Date(a.expiryDate)-new Date(b.expiryDate)||a.quantity-b.quantity);
const buckets = (items) => ({ expired: items.filter(m=>m.expiryStatus==='expired'), in30Days: items.filter(m=>m.expiryStatus==='critical'), in60Days: items.filter(m=>m.expiryStatus==='warning'), in90Days: items.filter(m=>m.expiryStatus==='moderate') });
const dashboard = () => {
  const items = medicineList();
  const b = buckets(items);
  const low = items.filter(m => m.stockStatus === 'low');
  const critical = items.filter(m => m.stockStatus === 'critical');
  return {
    summary: { totalMedicines: new Set(items.map(m=>m.medicineName)).size, totalBatches: items.length, lowStockItems: low.length, criticalLowStock: critical.length, expiringSoon: b.in30Days.length + b.in60Days.length + b.in90Days.length, expiredStock: b.expired.length, totalInventoryValue: items.reduce((s,m)=>s+m.inventoryValue,0), damagedStockValue: store.damaged.reduce((s,d)=>s+d.lossValue,0) },
    urgentAlerts: [...b.expired, ...critical, ...b.in30Days].slice(0,6),
    expiringThisWeek: items.filter(m => m.expiryStatus !== 'expired' && daysUntil(m.expiryDate) <= 7).slice(0,6),
    lowStockPriority: [...critical, ...low].slice(0,6),
    categoryDistribution: group(items, 'category'),
    expiryTimeline: [{ bucket:'Expired', count:b.expired.length }, { bucket:'30 Days', count:b.in30Days.length }, { bucket:'60 Days', count:b.in60Days.length }, { bucket:'90 Days', count:b.in90Days.length }, { bucket:'Safe', count:items.filter(m=>m.expiryStatus==='safe').length }],
    supplierSnapshot: group(items, 'supplier', 'value').map(s => ({ supplier: s.supplier, value: s.value, batches: items.filter(m=>m.supplier===s.supplier).length })).slice(0,8),
  };
};

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return json(res, 204, {});
  try {
    const url = new URL(req.url, 'https://pharmaflow.local');
    const path = url.pathname.replace(/^\/api/, '') || '/';
    if (req.method === 'GET' && path === '/') return json(res, 200, { name: 'PharmaFlow AI API', status: 'online' });
    if (req.method === 'POST' && path === '/auth/login') {
      const body = await readBody(req);
      if (body.email === 'admin@pharmaflow.com' && body.password === 'admin123') return json(res, 200, { token: Buffer.from(JSON.stringify(user)).toString('base64url'), user });
      return json(res, 401, { message: 'Invalid email or password' });
    }
    if (!auth(req)) return json(res, 401, { message: 'Missing authorization token' });
    if (path === '/auth/me') return json(res, 200, { user });
    if (path === '/stats/dashboard') return json(res, 200, dashboard());
    if (path === '/stats/analytics') { const data = dashboard(); const items = medicineList(); return json(res, 200, { categoryDistribution: data.categoryDistribution, valueByCategory: group(items,'category','value'), expiryRiskTimeline: data.expiryTimeline, lowStockTrend: [{week:'W1',low:5,critical:2},{week:'W2',low:7,critical:3},{week:'W3',low:6,critical:4},{week:'W4',low:data.summary.lowStockItems,critical:data.summary.criticalLowStock}], supplierValue: data.supplierSnapshot }); }
    if (path === '/alerts/expiry') return json(res, 200, buckets(medicineList()));
    if (path === '/alerts/low-stock') { const items = medicineList().map(m => ({ ...m, suggestedReorderQuantity: Math.max(m.minimumStockLevel * 2 - m.quantity, 0) })); return json(res, 200, { critical: items.filter(m=>m.stockStatus==='critical'), low: items.filter(m=>m.stockStatus==='low') }); }
    if (path === '/damaged-stock' && req.method === 'GET') return json(res, 200, { records: store.damaged });
    if (path === '/damaged-stock' && req.method === 'POST') { const body = await readBody(req); const med = store.medicines.find(m => m.id === Number(body.medicineId)); if (!med) return json(res, 404, { message: 'Medicine not found' }); const record = { id: store.nextDamageId++, medicineId: med.id, medicineName: med.medicineName, batchNumber: med.batchNumber, quantity: Number(body.quantity), reason: body.reason, lossValue: Number(body.quantity) * med.unitPrice, createdAt: new Date().toISOString() }; store.damaged.unshift(record); return json(res, 201, { record }); }
    if (path === '/medicines' && req.method === 'GET') return json(res, 200, { medicines: medicineList(Object.fromEntries(url.searchParams.entries())) });
    if (path === '/medicines' && req.method === 'POST') { const med = enrich({ id: store.nextMedicineId++, ...(await readBody(req)), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); store.medicines.push(med); return json(res, 201, { medicine: med }); }
    const match = path.match(/^\/medicines\/(\d+)$/);
    if (match) {
      const id = Number(match[1]); const med = store.medicines.find(m => m.id === id); if (!med) return json(res, 404, { message: 'Medicine not found' });
      if (req.method === 'GET') return json(res, 200, { medicine: enrich(med) });
      if (req.method === 'PUT') { Object.assign(med, await readBody(req), { updatedAt: new Date().toISOString() }); return json(res, 200, { medicine: enrich(med) }); }
      if (req.method === 'DELETE') { store.medicines = store.medicines.filter(m => m.id !== id); store.damaged = store.damaged.filter(d => d.medicineId !== id); return json(res, 200, { message: 'Medicine deleted' }); }
    }
    return json(res, 404, { message: 'Route not found', path });
  } catch (error) {
    return json(res, 500, { message: 'Serverless API error', detail: error.message });
  }
}
