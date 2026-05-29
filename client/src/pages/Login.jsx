import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, PackageCheck, Pill, ShieldAlert, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';
import hero from '../assets/pharma-hero.png';

export default function Login() {
  const [email, setEmail] = useState('admin@pharmaflow.com');
  const [password, setPassword] = useState('admin123');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.login(email, password);
      localStorage.setItem('pharmaflow_token', data.token);
      localStorage.setItem('pharmaflow_user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch {
      setError('Login failed. Use admin@pharmaflow.com / admin123.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen relative overflow-hidden bg-[#061424]">
      <img src={hero} className="absolute inset-0 h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#03101f] via-[#061424]/92 to-[#06263a]/72" />
      <div className="relative z-10 min-h-screen grid lg:grid-cols-[1.05fr_.95fr]">
        <section className="hidden lg:flex flex-col justify-between p-14">
          <div className="inline-flex w-fit items-center gap-3 rounded-full border border-cyan-200/20 bg-cyan-300/10 px-4 py-2 text-sm font-black text-cyan-100">
            <Sparkles size={16} /> Pharmaceutical Distribution Intelligence
          </div>
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-cyan-300 to-emerald-300 text-slate-950 grid place-items-center"><Pill size={28} /></div>
              <div>
                <h1 className="text-4xl font-black">PharmaFlow AI</h1>
                <p className="text-cyan-100/65">Smart inventory intelligence for pharmacies and distributors.</p>
              </div>
            </div>
            <h2 className="text-6xl font-black leading-[1.02] max-w-3xl">Prevent expiry losses before they hit your shelves.</h2>
            <p className="mt-5 text-lg text-cyan-50/70 max-w-2xl">Track batches, expiry risk, reorder pressure, supplier exposure, and damaged stock from one premium medical ERP dashboard.</p>
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-2xl">
            {[['Expiry Alerts', ShieldAlert], ['Stock Intelligence', PackageCheck], ['Batch Tracking', Pill]].map(([text, Icon]) => (
              <div key={text} className="rounded-2xl border border-cyan-100/15 bg-white/10 p-4 backdrop-blur-xl">
                <Icon size={18} className="text-emerald-200 mb-2" />
                <div className="text-sm font-black">{text}</div>
              </div>
            ))}
          </div>
        </section>
        <section className="grid place-items-center p-5">
          <motion.form initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} className="glass-card w-full max-w-md p-8 md:p-10">
            <div className="lg:hidden flex items-center gap-3 mb-7">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-300 to-emerald-300 text-slate-950 grid place-items-center"><Pill /></div>
              <div>
                <div className="text-2xl font-black">PharmaFlow AI</div>
                <div className="text-xs text-cyan-100/55">Smart inventory intelligence</div>
              </div>
            </div>
            <h2 className="text-3xl font-black">Admin Login</h2>
            <p className="text-sm text-cyan-50/60 mt-2 mb-7">Demo credentials are prefilled for review.</p>
            <label className="block text-xs font-black uppercase tracking-widest text-cyan-100/50 mb-2">Email</label>
            <input className="control w-full mb-4" value={email} onChange={e => setEmail(e.target.value)} />
            <label className="block text-xs font-black uppercase tracking-widest text-cyan-100/50 mb-2">Password</label>
            <div className="relative mb-4">
              <input className="control w-full pr-12" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-100/50" onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
            {error && <div className="mb-4 rounded-xl border border-red-300/20 bg-red-500/10 px-3 py-2 text-sm text-red-100">{error}</div>}
            <button className="btn-primary w-full" disabled={loading}>{loading ? 'Opening workspace...' : 'Enter PharmaFlow'}</button>
            <p className="text-xs text-cyan-100/45 mt-5 text-center">admin@pharmaflow.com / admin123</p>
          </motion.form>
        </section>
      </div>
    </main>
  );
}
