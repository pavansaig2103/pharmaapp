import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Badge from '../components/Badge';

export default function LowStockAlerts() {
  const [data, setData] = useState(null);
  useEffect(() => { api.lowStockAlerts().then(setData); }, []);
  if (!data) return <div className="page-container text-cyan-100/60">Loading low stock alerts...</div>;
  return (
    <div className="page-container grid xl:grid-cols-2 gap-6">
      <List title="Critical Stock Items" items={data.critical} />
      <List title="Low Stock Items" items={data.low} />
    </div>
  );
}

function List({ title, items }) {
  return (
    <section className="glass-card p-5">
      <h2 className="font-black mb-4">{title}</h2>
      <div className="space-y-3">{items.map(item => (
        <Link key={item.id} to={`/inventory/${item.id}`} className="block rounded-2xl border border-cyan-100/10 bg-white/[0.045] p-4">
          <div className="flex justify-between"><span className="font-black">{item.medicineName}</span><Badge type="stock" value={item.stockStatus} /></div>
          <div className="grid grid-cols-3 gap-3 text-sm text-cyan-100/60 mt-3"><span>Qty: <b>{item.quantity}</b></span><span>Min: <b>{item.minimumStockLevel}</b></span><span>Reorder: <b>{item.suggestedReorderQuantity}</b></span></div>
          <p className="text-xs text-cyan-100/45 mt-2">Supplier contact: procurement@{item.supplier.toLowerCase().replaceAll(' ', '')}.example</p>
        </Link>
      ))}</div>
    </section>
  );
}
