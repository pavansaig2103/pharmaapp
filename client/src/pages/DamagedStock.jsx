import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { money } from '../utils/pharma';

export default function DamagedStock() {
  const [medicines, setMedicines] = useState([]);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ medicineId: '', quantity: 1, reason: 'Damaged packaging' });
  async function load() { setMedicines(await api.medicines()); setRecords(await api.damagedStock()); }
  useEffect(() => {
    let active = true;
    Promise.all([api.medicines(), api.damagedStock()]).then(([medicineData, recordData]) => {
      if (!active) return;
      setMedicines(medicineData);
      setRecords(recordData);
    });
    return () => { active = false; };
  }, []);
  async function submit(e) {
    e.preventDefault();
    await api.createDamagedStock(form);
    setForm({ medicineId: '', quantity: 1, reason: 'Damaged packaging' });
    load();
  }
  return (
    <div className="page-container grid xl:grid-cols-[420px_1fr] gap-6">
      <form onSubmit={submit} className="glass-card p-5 h-fit">
        <h2 className="font-black mb-4">Mark Damaged / Expired Stock</h2>
        <select required className="control w-full mb-3" value={form.medicineId} onChange={e => setForm({ ...form, medicineId: e.target.value })}><option value="">Select medicine batch</option>{medicines.map(m => <option key={m.id} value={m.id}>{m.medicineName} · {m.batchNumber}</option>)}</select>
        <input className="control w-full mb-3" type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
        <textarea className="control textarea w-full mb-3" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
        <button className="btn-primary w-full">Record Loss</button>
      </form>
      <section className="glass-card table-wrap">
        <table className="data-table"><thead><tr>{['Medicine', 'Batch', 'Quantity', 'Reason', 'Loss Value', 'Date'].map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{records.map(r => <tr key={r.id}><td>{r.medicineName}</td><td>{r.batchNumber}</td><td>{r.quantity}</td><td>{r.reason}</td><td>{money(r.lossValue)}</td><td>{new Date(r.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>
      </section>
    </div>
  );
}
