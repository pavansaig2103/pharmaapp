import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../services/api';
import { money } from '../utils/pharma';

const colors = ['#22d3ee', '#34d399', '#60a5fa', '#c4b5fd', '#fbbf24', '#fb7185', '#a7f3d0'];

export default function Analytics() {
  const [data, setData] = useState(null);
  useEffect(() => { api.analytics().then(setData); }, []);
  if (!data) return <div className="page-container text-cyan-100/60">Loading analytics...</div>;
  return (
    <div className="page-container grid xl:grid-cols-2 gap-6">
      <Chart title="Medicine Category Distribution"><PieChart><Pie data={data.categoryDistribution} dataKey="count" nameKey="category" innerRadius={70} outerRadius={105} stroke="none">{data.categoryDistribution.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip /></PieChart></Chart>
      <Chart title="Inventory Value by Category"><BarChart data={data.valueByCategory}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" /><XAxis dataKey="category" tick={{ fill: '#9fb9c9', fontSize: 11 }} /><YAxis tick={{ fill: '#9fb9c9', fontSize: 11 }} /><Tooltip formatter={v => money(v)} /><Bar dataKey="value" fill="#34d399" radius={[10,10,0,0]} /></BarChart></Chart>
      <Chart title="Expiry Risk Timeline"><BarChart data={data.expiryRiskTimeline}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" /><XAxis dataKey="bucket" tick={{ fill: '#9fb9c9', fontSize: 11 }} /><YAxis tick={{ fill: '#9fb9c9', fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill="#22d3ee" radius={[10,10,0,0]} /></BarChart></Chart>
      <Chart title="Low Stock Trend"><LineChart data={data.lowStockTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" /><XAxis dataKey="week" tick={{ fill: '#9fb9c9', fontSize: 11 }} /><YAxis tick={{ fill: '#9fb9c9', fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="low" stroke="#fbbf24" strokeWidth={3} /><Line type="monotone" dataKey="critical" stroke="#fb7185" strokeWidth={3} /></LineChart></Chart>
      <section className="glass-card p-6 xl:col-span-2">
        <h2 className="font-black mb-4">Supplier-wise Stock Value</h2>
        <ResponsiveContainer width="100%" height={300}><BarChart data={data.supplierValue}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" /><XAxis dataKey="supplier" tick={{ fill: '#9fb9c9', fontSize: 11 }} /><YAxis tick={{ fill: '#9fb9c9', fontSize: 11 }} /><Tooltip formatter={v => money(v)} /><Bar dataKey="value" fill="#60a5fa" radius={[10,10,0,0]} /></BarChart></ResponsiveContainer>
      </section>
    </div>
  );
}

function Chart({ title, children }) {
  return <section className="glass-card p-6"><h2 className="font-black mb-5">{title}</h2><ResponsiveContainer width="100%" height={280}>{children}</ResponsiveContainer></section>;
}
