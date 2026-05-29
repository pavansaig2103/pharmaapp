import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Badge from '../components/Badge';

export default function ExpiryAlerts() {
  const [data, setData] = useState(null);
  useEffect(() => { api.expiryAlerts().then(setData); }, []);
  if (!data) return <div className="page-container text-cyan-100/60">Loading expiry alerts...</div>;
  return <div className="page-container grid xl:grid-cols-4 gap-5">{[
    ['Expired', data.expired], ['Expiring in 30 days', data.in30Days], ['Expiring in 60 days', data.in60Days], ['Expiring in 90 days', data.in90Days],
  ].map(([title, items]) => <Column key={title} title={title} items={items} />)}</div>;
}

function Column({ title, items }) {
  return (
    <section className="glass-card p-5">
      <div className="flex justify-between mb-4"><h2 className="font-black">{title}</h2><span className="text-xs rounded-full bg-white/10 px-2 py-1">{items.length}</span></div>
      <div className="space-y-3">{items.length === 0 && <p className="text-sm text-cyan-100/45">No alerts.</p>}{items.map(item => (
        <Link key={item.id} to={`/inventory/${item.id}`} className="block rounded-2xl border border-cyan-100/10 bg-white/[0.045] p-3">
          <div className="flex justify-between gap-2"><span className="font-black">{item.medicineName}</span><Badge type="expiry" value={item.expiryStatus} /></div>
          <p className="text-xs text-cyan-100/50 mt-1">{item.batchNumber} · {item.expiryDate} · Qty {item.quantity}</p>
        </Link>
      ))}</div>
    </section>
  );
}
