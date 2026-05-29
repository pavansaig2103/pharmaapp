import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import Badge from '../components/Badge';
import { CATEGORIES, EXPIRY_STATUSES, STOCK_STATUSES, money } from '../utils/pharma';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [expiryStatus, setExpiryStatus] = useState('All');
  const [stockStatus, setStockStatus] = useState('All');

  async function load() {
    setItems(await api.medicines({ search, category, expiryStatus, stockStatus }));
  }
  useEffect(() => { api.medicines().then(setItems); }, []);

  const visible = useMemo(() => items.filter(item => [item.medicineName, item.batchNumber, item.supplier, item.manufacturer].join(' ').toLowerCase().includes(search.toLowerCase())), [items, search]);

  async function remove(id) {
    await api.deleteMedicine(id);
    setItems(prev => prev.filter(item => item.id !== id));
  }

  return (
    <div className="page-container space-y-5">
      <div className="flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-100/40" />
            <input className="control pl-9 w-80" placeholder="Search medicine, batch, supplier..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} />
          </div>
          <Select value={category} onChange={setCategory} options={['All', ...CATEGORIES]} />
          <Select value={expiryStatus} onChange={setExpiryStatus} options={['All', ...EXPIRY_STATUSES]} />
          <Select value={stockStatus} onChange={setStockStatus} options={['All', ...STOCK_STATUSES]} />
          <button className="btn-ghost" onClick={load}>Apply</button>
        </div>
        <Link className="btn-primary inline-flex items-center justify-center gap-2" to="/inventory/new"><Plus size={17} /> Add Batch</Link>
      </div>
      <div className="glass-card table-wrap">
        <table className="data-table">
          <thead>
            <tr>{['Medicine Name', 'Batch Number', 'Manufacturer', 'Supplier', 'Category', 'Quantity', 'Price', 'Expiry Date', 'Stock Status', 'Expiry Status', 'Rack Location', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {visible.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate) || a.quantity - b.quantity).map(item => (
              <tr key={item.id} className={item.expiryStatus === 'expired' || item.stockStatus === 'critical' ? 'danger-row' : item.expiryStatus === 'critical' || item.stockStatus === 'low' ? 'warning-row' : ''}>
                <td className="font-black text-cyan-50">{item.medicineName}</td>
                <td className="font-mono text-cyan-200">{item.batchNumber}</td>
                <td>{item.manufacturer}</td>
                <td>{item.supplier}</td>
                <td><Badge type="category" value={item.category} /></td>
                <td className="font-black">{item.quantity}</td>
                <td>{money(item.unitPrice)}</td>
                <td>{item.expiryDate}</td>
                <td><Badge type="stock" value={item.stockStatus} /></td>
                <td><Badge type="expiry" value={item.expiryStatus} /></td>
                <td>{item.rackLocation}</td>
                <td><div className="flex gap-2"><Link className="icon-button" to={`/inventory/${item.id}`}><Eye size={15} /></Link><button className="icon-button text-red-200" onClick={() => remove(item.id)}><Trash2 size={15} /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Select({ value, onChange, options }) {
  return <select className="control" value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o} value={o}>{o}</option>)}</select>;
}
