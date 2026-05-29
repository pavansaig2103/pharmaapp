import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save } from 'lucide-react';
import { api } from '../services/api';
import { CATEGORIES, expiryStatus, inventoryValue, stockStatus } from '../utils/pharma';

const initial = {
  medicineName: '', batchNumber: '', manufacturer: '', supplier: '', category: 'Tablet',
  quantity: 50, minimumStockLevel: 20, unitPrice: 25, manufacturingDate: new Date().toISOString().slice(0, 10),
  expiryDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10), rackLocation: '', notes: '',
};

export default function AddMedicine() {
  const [form, setForm] = useState(initial);
  const navigate = useNavigate();
  const computed = {
    stockStatus: stockStatus(form.quantity, form.minimumStockLevel),
    expiryStatus: expiryStatus(form.expiryDate),
    inventoryValue: inventoryValue(form.quantity, form.unitPrice),
  };
  function set(name, value) { setForm(prev => ({ ...prev, [name]: value })); }
  async function submit(event) {
    event.preventDefault();
    const medicine = await api.createMedicine({ ...form, ...computed });
    navigate(`/inventory/${medicine.id}`);
  }
  return (
    <div className="page-container">
      <form onSubmit={submit} className="glass-card p-6 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-3 gap-4">
          <Field label="Medicine Name" value={form.medicineName} onChange={v => set('medicineName', v)} placeholder="Paracetamol 500mg" required />
          <Field label="Batch Number" value={form.batchNumber} onChange={v => set('batchNumber', v)} placeholder="PCM-2401-A" required />
          <Field label="Manufacturer" value={form.manufacturer} onChange={v => set('manufacturer', v)} placeholder="Sun Pharma" required />
          <Field label="Supplier" value={form.supplier} onChange={v => set('supplier', v)} placeholder="MediLink Distributors" required />
          <Select label="Category" value={form.category} onChange={v => set('category', v)} options={CATEGORIES} />
          <Field label="Quantity" type="number" value={form.quantity} onChange={v => set('quantity', v)} required />
          <Field label="Minimum Stock Level" type="number" value={form.minimumStockLevel} onChange={v => set('minimumStockLevel', v)} required />
          <Field label="Unit Price" type="number" value={form.unitPrice} onChange={v => set('unitPrice', v)} required />
          <Field label="Manufacturing Date" type="date" value={form.manufacturingDate} onChange={v => set('manufacturingDate', v)} required />
          <Field label="Expiry Date" type="date" value={form.expiryDate} onChange={v => set('expiryDate', v)} required />
          <Field label="Rack Location" value={form.rackLocation} onChange={v => set('rackLocation', v)} placeholder="A-04 / Cold Room" required />
          <div className="rounded-2xl border border-cyan-100/10 bg-white/[0.045] p-4">
            <div className="text-xs uppercase tracking-widest text-cyan-100/45">Calculated</div>
            <div className="mt-2 text-sm">Stock: <b>{computed.stockStatus}</b></div>
            <div className="text-sm">Expiry: <b>{computed.expiryStatus}</b></div>
            <div className="text-sm">Value: <b>₹{computed.inventoryValue.toFixed(0)}</b></div>
          </div>
        </div>
        <label className="block mt-4"><span className="block mb-2 text-xs font-black uppercase tracking-widest text-cyan-100/50">Notes</span><textarea className="control textarea w-full" value={form.notes} onChange={e => set('notes', e.target.value)} /></label>
        <div className="mt-6 flex justify-end gap-3"><button type="button" className="btn-ghost" onClick={() => navigate('/inventory')}>Cancel</button><button className="btn-primary inline-flex items-center gap-2"><Save size={17} /> Save Batch</button></div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, ...props }) {
  return <label className="block"><span className="block mb-2 text-xs font-black uppercase tracking-widest text-cyan-100/50">{label}</span><input className="control w-full" value={value} onChange={e => onChange(e.target.value)} {...props} /></label>;
}
function Select({ label, value, onChange, options }) {
  return <label className="block"><span className="block mb-2 text-xs font-black uppercase tracking-widest text-cyan-100/50">{label}</span><select className="control w-full" value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select></label>;
}
