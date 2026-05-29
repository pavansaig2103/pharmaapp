import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import Badge from '../components/Badge';
import { daysUntil, money, recommendedAction, suggestedReorder } from '../utils/pharma';

export default function MedicineDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  useEffect(() => { api.medicine(id).then(setItem); }, [id]);
  if (!item) return <div className="page-container text-cyan-100/60">Loading medicine profile...</div>;
  return (
    <div className="page-container grid xl:grid-cols-[1fr_380px] gap-6">
      <section className="space-y-6">
        <div className="glass-card p-6">
          <div className="flex flex-wrap justify-between gap-4">
            <div><div className="font-mono text-cyan-200 font-black">{item.batchNumber}</div><h2 className="text-3xl font-black mt-2">{item.medicineName}</h2><p className="text-cyan-100/55 mt-2">{item.manufacturer} · supplied by {item.supplier}</p></div>
            <div className="flex gap-2"><Badge type="stock" value={item.stockStatus} /><Badge type="expiry" value={item.expiryStatus} /></div>
          </div>
          <div className="grid sm:grid-cols-4 gap-3 mt-6">
            <Info label="Quantity" value={item.quantity} />
            <Info label="Minimum Level" value={item.minimumStockLevel} />
            <Info label="Expiry Countdown" value={`${daysUntil(item.expiryDate)} days`} sub={item.expiryDate} />
            <Info label="Inventory Value" value={money(item.inventoryValue)} />
          </div>
        </div>
        <div className="glass-card p-6">
          <h3 className="font-black mb-4">Batch Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Info label="Category" value={item.category} />
            <Info label="Unit Price" value={money(item.unitPrice)} />
            <Info label="Manufacturing Date" value={item.manufacturingDate} />
            <Info label="Rack Location" value={item.rackLocation} />
            <Info label="Suggested Reorder" value={suggestedReorder(item.quantity, item.minimumStockLevel)} />
            <Info label="Supplier Contact" value="contact@supplier.example" />
          </div>
        </div>
      </section>
      <aside className="space-y-6">
        <div className="glass-card p-5 border-emerald-200/20">
          <h3 className="font-black mb-2">Recommended Action</h3>
          <p className="text-sm text-emerald-100">{recommendedAction(item)}</p>
        </div>
        <div className="glass-card p-5">
          <h3 className="font-black mb-3">Notes</h3>
          <p className="text-sm text-cyan-100/55">{item.notes || 'No batch notes recorded.'}</p>
        </div>
      </aside>
    </div>
  );
}

function Info({ label, value, sub }) {
  return <div className="rounded-2xl border border-cyan-100/10 bg-white/[0.045] p-4"><div className="text-xs uppercase tracking-widest text-cyan-100/45">{label}</div><div className="text-lg font-black mt-1">{value}</div>{sub && <div className="text-xs text-cyan-100/45">{sub}</div>}</div>;
}
