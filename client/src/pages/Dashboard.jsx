import { useEffect, useState } from 'react';
import { AlertTriangle, Boxes, IndianRupee, PackageX, Pill, ShieldAlert, TrendingDown, Warehouse } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Badge from '../components/Badge';
import { money } from '../utils/pharma';

const colors = ['#22d3ee', '#34d399', '#a7f3d0', '#60a5fa', '#c4b5fd', '#fbbf24', '#fb7185'];

function Stat({ icon: Icon, label, value, sub, tone }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 relative overflow-hidden">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tone}`} />
      <div className="flex items-center justify-between">
        <div className="h-11 w-11 rounded-2xl bg-white/8 grid place-items-center"><Icon size={20} /></div>
        <div className="text-2xl font-black text-right">{value}</div>
      </div>
      <div className="mt-4 text-sm font-black">{label}</div>
      {sub && <div className="text-xs text-cyan-100/45 mt-1">{sub}</div>}
    </motion.div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.dashboard().then(setData); }, []);
  if (!data) return <div className="page-container text-cyan-100/60">Loading pharma intelligence...</div>;
  const s = data.summary;

  return (
    <div className="page-container space-y-6">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-8 gap-4">
        <Stat icon={Pill} label="Total Medicines" value={s.totalMedicines} tone="from-cyan-400 to-teal-400" />
        <Stat icon={Boxes} label="Total Batches" value={s.totalBatches} tone="from-sky-400 to-cyan-400" />
        <Stat icon={TrendingDown} label="Low Stock Items" value={s.lowStockItems} tone="from-amber-300 to-orange-400" />
        <Stat icon={ShieldAlert} label="Critical Low Stock" value={s.criticalLowStock} tone="from-rose-400 to-red-500" />
        <Stat icon={AlertTriangle} label="Expiring Soon" value={s.expiringSoon} tone="from-yellow-300 to-amber-500" />
        <Stat icon={PackageX} label="Expired Stock" value={s.expiredStock} tone="from-red-400 to-rose-600" />
        <Stat icon={IndianRupee} label="Inventory Value" value={money(s.totalInventoryValue)} tone="from-emerald-300 to-green-500" />
        <Stat icon={Warehouse} label="Damaged Stock" value={money(s.damagedStockValue)} tone="from-slate-300 to-slate-500" />
      </div>

      <div className="grid xl:grid-cols-[1.3fr_.7fr] gap-6">
        <section className="glass-card p-6">
          <h2 className="font-black mb-1">Inventory Health Overview</h2>
          <p className="text-sm text-cyan-100/45 mb-5">Category distribution and stock risk across all batches</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.categoryDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" />
              <XAxis dataKey="category" tick={{ fill: '#9fb9c9', fontSize: 11 }} />
              <YAxis tick={{ fill: '#9fb9c9', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#061424', border: '1px solid rgba(178,235,242,.14)', borderRadius: 14 }} />
              <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                {data.categoryDistribution.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="glass-card p-6">
          <h2 className="font-black mb-1">Expiry Timeline Chart</h2>
          <p className="text-sm text-cyan-100/45 mb-5">Risk buckets by expiry window</p>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.expiryTimeline} dataKey="count" nameKey="bucket" innerRadius={62} outerRadius={102} stroke="none">
                {data.expiryTimeline.map((_, i) => <Cell key={i} fill={colors[(i + 2) % colors.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#061424', border: '1px solid rgba(178,235,242,.14)', borderRadius: 14 }} />
            </PieChart>
          </ResponsiveContainer>
        </section>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <MedicineList title="Urgent Alerts" items={data.urgentAlerts} />
        <MedicineList title="Expiring This Week" items={data.expiringThisWeek} />
        <MedicineList title="Low Stock Priority" items={data.lowStockPriority} />
      </div>

      <section className="glass-card p-5">
        <h2 className="font-black mb-4">Supplier Performance Snapshot</h2>
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
          {data.supplierSnapshot.map(supplier => (
            <div key={supplier.supplier} className="rounded-2xl border border-cyan-100/10 bg-white/[0.045] p-4">
              <div className="font-black">{supplier.supplier}</div>
              <div className="text-sm text-cyan-100/50 mt-1">{supplier.batches} batches</div>
              <div className="text-emerald-200 font-black mt-3">{money(supplier.value)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function MedicineList({ title, items }) {
  return (
    <section className="glass-card p-5">
      <h2 className="font-black mb-4">{title}</h2>
      <div className="space-y-3">
        {items.length === 0 && <div className="text-sm text-cyan-100/45">No records in this bucket.</div>}
        {items.map(item => (
          <Link to={`/inventory/${item.id}`} key={item.id} className="block rounded-2xl border border-cyan-100/10 bg-white/[0.045] p-3 hover:bg-white/[0.075]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-black text-cyan-100">{item.medicineName}</span>
              <Badge type="expiry" value={item.expiryStatus} />
            </div>
            <div className="text-xs text-cyan-100/50 mt-1">{item.batchNumber} · {item.supplier} · {item.expiryDate}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
