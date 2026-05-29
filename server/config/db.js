import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let db;

const d = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const CATEGORIES = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Medical Device'];
export const FINAL_BAD = ['expired'];

export function daysUntil(expiryDate) {
  return Math.ceil((new Date(`${expiryDate}T23:59:59`) - new Date()) / 86400000);
}

export function getExpiryStatus(expiryDate) {
  const days = daysUntil(expiryDate);
  if (days < 0) return 'expired';
  if (days <= 30) return 'critical';
  if (days <= 60) return 'warning';
  if (days <= 90) return 'moderate';
  return 'safe';
}

export function getStockStatus(quantity, minimumStockLevel) {
  if (Number(quantity) <= 5) return 'critical';
  if (Number(quantity) <= Number(minimumStockLevel)) return 'low';
  return 'healthy';
}

export function enrichMedicine(input) {
  const quantity = Number(input.quantity || 0);
  const minimumStockLevel = Number(input.minimumStockLevel || 0);
  const unitPrice = Number(input.unitPrice || 0);
  return {
    ...input,
    quantity,
    minimumStockLevel,
    unitPrice,
    stockStatus: getStockStatus(quantity, minimumStockLevel),
    expiryStatus: getExpiryStatus(input.expiryDate),
    inventoryValue: quantity * unitPrice,
  };
}

const seedMedicines = [
  ['Paracetamol 500mg','PCM-2401-A','Cipla Labs','MediLink Distributors','Tablet',320,80,1.8,d(-220),d(420),'A-01','Fast moving analgesic stock.'],
  ['Amoxicillin 250mg','AMX-2402-B','Sun Pharma','HealthBridge Supply','Capsule',42,50,6.5,d(-180),d(24),'A-03','Near expiry antibiotic batch.'],
  ['Cetirizine 10mg','CTZ-2405-C','Dr Reddy Labs','CarePlus Wholesale','Tablet',4,30,2.2,d(-90),d(160),'B-02','Critical stock after seasonal demand.'],
  ['Azithromycin 500mg','AZT-2309-D','Alkem Pharma','MediLink Distributors','Tablet',18,40,14.0,d(-330),d(-12),'A-05','Expired stock, remove from sale.'],
  ['Metformin 500mg','MTF-2410-E','USV Pharma','WellCare Distribution','Tablet',260,70,3.1,d(-120),d(540),'C-01','Diabetes chronic care stock.'],
  ['Pantoprazole 40mg','PTZ-2407-F','Torrent Pharma','CarePlus Wholesale','Tablet',67,65,4.8,d(-150),d(58),'C-03','Monitor reorder after current demand.'],
  ['Vitamin D3 60000 IU','VD3-2411-G','Mankind Pharma','HealthBridge Supply','Capsule',120,45,18.5,d(-65),d(88),'B-06','Moderate expiry window.'],
  ['Cough Syrup 100ml','CSY-2403-H','Glenmark','MediLink Distributors','Syrup',22,35,62,d(-200),d(28),'S-02','Push sale before expiry.'],
  ['Insulin Injection','INS-2406-I','NovoCare','ColdChain Pharma','Injection',9,25,420,d(-70),d(44),'Cold-01','Cold chain storage required.'],
  ['Eye Drops Lubricant','EYE-2412-J','FDC Limited','OptiMed Supply','Drops',55,30,78,d(-40),d(75),'D-01','Sterile stock.'],
  ['ORS Sachets','ORS-2408-K','Electral Health','WellCare Distribution','Tablet',500,100,3.5,d(-160),d(300),'A-09','Summer demand stock.'],
  ['Antiseptic Cream','ANT-2308-L','Himalaya Wellness','CarePlus Wholesale','Ointment',13,35,48,d(-360),d(-4),'O-01','Expired ointment batch.'],
  ['Dolo 650','DOL-2415-M','Micro Labs','MediLink Distributors','Tablet',140,75,2.4,d(-80),d(240),'A-02','High velocity fever medicine.'],
  ['Rabeprazole 20mg','RAB-2416-N','Lupin Pharma','WellCare Distribution','Tablet',29,45,5.8,d(-95),d(33),'C-05','Critical expiry window.'],
  ['Montelukast 10mg','MON-2417-O','Glenmark','HealthBridge Supply','Tablet',96,40,9.5,d(-88),d(125),'B-04','Respiratory stock.'],
  ['Salbutamol Inhaler','SAL-2418-P','Cipla Respiratory','RespiraMed Supply','Medical Device',7,20,185,d(-130),d(64),'MD-02','Low stock inhaler.'],
  ['Diclofenac Gel','DIC-2419-Q','Novartis India','CarePlus Wholesale','Ointment',61,25,86,d(-110),d(390),'O-04','Pain relief topical gel.'],
  ['Hydrogen Peroxide','HPX-2420-R','Merck Life','SurgiPlus Supply','Medical Device',25,20,32,d(-60),d(92),'MD-05','Moderate expiry.'],
  ['Cefixime 200mg','CFX-2421-S','Macleods','HealthBridge Supply','Tablet',3,30,12,d(-40),d(210),'A-07','Critical stock.'],
  ['Domperidone Syrup','DOM-2422-T','Torrent Pharma','CarePlus Wholesale','Syrup',36,30,54,d(-70),d(55),'S-03','Warning expiry window.'],
  ['Atorvastatin 10mg','ATO-2423-U','Zydus Lifesciences','WellCare Distribution','Tablet',180,60,4.2,d(-50),d(700),'C-06','Healthy chronic care medicine.'],
  ['Losartan 50mg','LOS-2424-V','Intas Pharma','WellCare Distribution','Tablet',52,55,3.9,d(-100),d(15),'C-08','Low and expiring soon.'],
  ['Iron Folic Acid','IFA-2425-W','Abbott India','MediLink Distributors','Tablet',210,75,2.9,d(-90),d(260),'B-08','Maternal care stock.'],
  ['Multivitamin Syrup','MVS-2426-X','Apex Labs','HealthBridge Supply','Syrup',5,25,96,d(-30),d(34),'S-05','Critical stock and near expiry.'],
  ['Sterile Gloves Box','GLV-2427-Y','SurgiCare','SurgiPlus Supply','Medical Device',160,50,310,d(-20),d(620),'MD-01','Device stock.'],
  ['Insulin Pen Needles','IPN-2428-Z','BD Medical','ColdChain Pharma','Medical Device',8,30,290,d(-50),d(180),'Cold-02','Low device stock.'],
  ['Chloramphenicol Eye Drops','CED-2429-A1','FDC Limited','OptiMed Supply','Drops',24,20,64,d(-65),d(-2),'D-03','Expired drops.'],
  ['Calcium Tablets','CAL-2430-B1','Shelcal','MediLink Distributors','Tablet',90,50,5.5,d(-45),d(95),'B-09','Safe expiry just beyond 90 days.'],
  ['Ondansetron Injection','OND-2431-C1','GSK Pharma','ColdChain Pharma','Injection',17,25,34,d(-70),d(27),'Cold-03','Expiry critical.'],
  ['Betadine Gargle','BET-2432-D1','Win Medicare','CarePlus Wholesale','Syrup',73,35,138,d(-110),d(160),'S-08','Healthy antiseptic gargle.'],
];

export async function initDb() {
  db = await open({ filename: process.env.VERCEL ? '/tmp/pharmaflow.sqlite' : path.join(__dirname, '..', 'pharmaflow.sqlite'), driver: sqlite3.Database });
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      medicineName TEXT NOT NULL,
      batchNumber TEXT UNIQUE NOT NULL,
      manufacturer TEXT NOT NULL,
      supplier TEXT NOT NULL,
      category TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      minimumStockLevel INTEGER NOT NULL,
      unitPrice REAL NOT NULL,
      manufacturingDate TEXT NOT NULL,
      expiryDate TEXT NOT NULL,
      rackLocation TEXT NOT NULL,
      notes TEXT,
      stockStatus TEXT NOT NULL,
      expiryStatus TEXT NOT NULL,
      inventoryValue REAL NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS damagedStock (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      medicineId INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      reason TEXT NOT NULL,
      lossValue REAL NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (medicineId) REFERENCES medicines(id)
    );
  `);

  const existingUser = await db.get('SELECT id FROM users WHERE email = ?', 'admin@pharmaflow.com');
  if (!existingUser) {
    await db.run('INSERT INTO users (name, email, passwordHash, role, createdAt) VALUES (?, ?, ?, ?, ?)', 'Pharma Admin', 'admin@pharmaflow.com', await bcrypt.hash('admin123', 10), 'admin', new Date().toISOString());
  }

  const count = await db.get('SELECT COUNT(*) AS count FROM medicines');
  if (count.count === 0) {
    for (const row of seedMedicines) {
      const now = new Date().toISOString();
      const med = enrichMedicine({
        medicineName: row[0], batchNumber: row[1], manufacturer: row[2], supplier: row[3], category: row[4],
        quantity: row[5], minimumStockLevel: row[6], unitPrice: row[7], manufacturingDate: row[8], expiryDate: row[9],
        rackLocation: row[10], notes: row[11],
      });
      await db.run(
        `INSERT INTO medicines (medicineName, batchNumber, manufacturer, supplier, category, quantity, minimumStockLevel, unitPrice, manufacturingDate, expiryDate, rackLocation, notes, stockStatus, expiryStatus, inventoryValue, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        med.medicineName, med.batchNumber, med.manufacturer, med.supplier, med.category, med.quantity, med.minimumStockLevel, med.unitPrice, med.manufacturingDate, med.expiryDate, med.rackLocation, med.notes, med.stockStatus, med.expiryStatus, med.inventoryValue, now, now
      );
    }
  }
}

export function getDb() {
  if (!db) throw new Error('Database has not been initialized');
  return db;
}
