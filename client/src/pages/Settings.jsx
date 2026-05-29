export default function Settings() {
  return (
    <div className="page-container">
      <section className="glass-card p-6 max-w-4xl">
        <h2 className="text-2xl font-black">Admin Profile</h2>
        <p className="text-cyan-100/55 mt-2">PharmaFlow AI demo workspace for pharmacy and pharmaceutical distribution inventory control.</p>
        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <Info label="Name" value="Pharma Admin" />
          <Info label="Email" value="admin@pharmaflow.com" />
          <Info label="Role" value="Inventory Administrator" />
          <Info label="App Version" value="1.0 Internship Prototype" />
        </div>
      </section>
    </div>
  );
}
function Info({ label, value }) {
  return <div className="rounded-2xl border border-cyan-100/10 bg-white/[0.045] p-4"><div className="text-xs uppercase tracking-widest text-cyan-100/45">{label}</div><div className="font-black mt-1">{value}</div></div>;
}
