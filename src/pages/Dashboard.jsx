import { useApp } from '../context/AppContext';
import { Calendar, Users, DollarSign, ChevronRight, MapPin, CheckCircle2, TrendingUp } from 'lucide-react';

function formatDate(d) {
  if (!d) return 'No date set';
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}
function daysUntil(d) {
  if (!d) return null;
  return Math.ceil((new Date(d) - new Date()) / 86400000);
}

export default function Dashboard({ setPage }) {
  const { activeEvent, checklists, budgets, guests, vendors } = useApp();
  if (!activeEvent) return (
    <div className="page-content">
      <div className="card empty-state"><h3>No event selected</h3><p>Go to Home and select or create an event.</p></div>
    </div>
  );

  const checklist = checklists[activeEvent.id] || [];
  const budget    = budgets[activeEvent.id] || [];
  const guestList = guests[activeEvent.id] || [];
  const vendorList= vendors[activeEvent.id] || [];

  const pct = checklist.length ? Math.round(checklist.filter(t => t.done).length / checklist.length * 100) : 0;
  const totalBudget = budget.reduce((s, b) => s + Number(b.budgeted), 0) || activeEvent.budget || 0;
  const totalSpent  = budget.reduce((s, b) => s + Number(b.spent), 0);
  const days = daysUntil(activeEvent.date);
  const confirmed = guestList.filter(g => g.rsvp === 'confirmed').length;
  const booked = vendorList.filter(v => v.status === 'booked').length;
  const phases = [...new Set(checklist.map(t => t.phase))];

  return (
    <div className="page-content" style={{ paddingBottom: 60 }}>
      {/* Hero banner */}
      <div className="page-hero" style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="tag" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 10, display: 'inline-block' }}>{activeEvent.type}</span>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: 36, color: '#fff', marginBottom: 6 }}>{activeEvent.name}</h2>
            <div style={{ display: 'flex', gap: 20, color: 'rgba(255,255,255,0.8)', fontSize: 14, flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={14} />{formatDate(activeEvent.date)}</span>
              {activeEvent.venue && <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} />{activeEvent.venue}</span>}
            </div>
          </div>
          {days !== null && (
            <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: '16px 24px', textAlign: 'center', backdropFilter: 'blur(8px)' }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 48, color: '#D4AF37', fontWeight: 700, lineHeight: 1 }}>{Math.max(0, days)}</div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 }}>days to go</div>
            </div>
          )}
        </div>
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>Overall Progress</span>
            <span style={{ color: '#D4AF37', fontWeight: 700, fontSize: 18 }}>{pct}%</span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 4, height: 8 }}>
            <div style={{ background: '#D4AF37', height: '100%', width: pct + '%', borderRadius: 4, transition: 'width 0.5s' }} />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { label: 'Budget Spent', val: `$${totalSpent.toLocaleString()}`, sub: `of $${totalBudget.toLocaleString()}`, icon: <DollarSign size={18} color="#A4547A" />, page: 'budget' },
          { label: 'Guest List', val: guestList.length, sub: `${confirmed} confirmed`, icon: <Users size={18} color="#A4547A" />, page: 'guests' },
          { label: 'Vendors', val: vendorList.length, sub: `${booked} booked`, icon: <TrendingUp size={18} color="#A4547A" />, page: 'vendors' },
          { label: 'Tasks Done', val: checklist.filter(t=>t.done).length, sub: `of ${checklist.length} total`, icon: <CheckCircle2 size={18} color="#A4547A" />, page: 'checklist' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ cursor: 'pointer', transition: 'box-shadow 0.2s' }}
            onClick={() => setPage(s.page)}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(164,84,122,0.14)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>
            <div style={{ marginBottom: 10 }}>{s.icon}</div>
            <div className="stat-val">{s.val}</div>
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Two column */}
      <div className="two-col" style={{ marginBottom: 24 }}>
        {/* Checklist phases */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18 }}>Checklist by Phase</h3>
            <button onClick={() => setPage('checklist')} style={{ background: 'none', border: 'none', color: '#A4547A', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontFamily: "'Montserrat', sans-serif" }}>
              View all <ChevronRight size={14} />
            </button>
          </div>
          {phases.length === 0 && <p style={{ color: '#9b7a88', fontSize: 13 }}>No tasks yet — add some in Checklist</p>}
          {phases.map(phase => {
            const t = checklist.filter(x => x.phase === phase);
            const done = t.filter(x => x.done).length;
            return (
              <div key={phase} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: '#2d1a24' }}>{phase}</span>
                  <span style={{ color: '#9b7a88' }}>{done}/{t.length}</span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: (t.length ? done/t.length*100 : 0) + '%' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Budget breakdown */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18 }}>Budget Breakdown</h3>
            <button onClick={() => setPage('budget')} style={{ background: 'none', border: 'none', color: '#A4547A', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontFamily: "'Montserrat', sans-serif" }}>
              View all <ChevronRight size={14} />
            </button>
          </div>
          {budget.length === 0 && <p style={{ color: '#9b7a88', fontSize: 13 }}>No budget items yet</p>}
          {budget.map(b => {
            const p = b.budgeted ? Math.min(Math.round(b.spent/b.budgeted*100), 100) : 0;
            return (
              <div key={b.id} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                  <span style={{ fontWeight: 600 }}>{b.category}</span>
                  <span style={{ color: b.spent > b.budgeted ? '#c0392b' : '#9b7a88' }}>${b.spent.toLocaleString()} / ${b.budgeted.toLocaleString()}</span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: p + '%', background: b.spent > b.budgeted ? '#c0392b' : undefined }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vendors table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0dce4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18 }}>Vendors</h3>
          <button onClick={() => setPage('vendors')} style={{ background: 'none', border: 'none', color: '#A4547A', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontFamily: "'Montserrat', sans-serif" }}>View all <ChevronRight size={14} /></button>
        </div>
        {vendorList.length === 0 ? <p style={{ padding: '24px', color: '#9b7a88', fontSize: 13 }}>No vendors added yet.</p> : (
          <table className="data-table">
            <thead><tr><th>Vendor</th><th>Category</th><th>Contact</th><th>Status</th></tr></thead>
            <tbody>
              {vendorList.map(v => (
                <tr key={v.id}>
                  <td style={{ fontWeight: 600 }}>{v.name}</td>
                  <td><span className="tag">{v.category}</span></td>
                  <td style={{ color: '#9b7a88' }}>{v.contact || '—'}</td>
                  <td><span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 600, background: v.status==='booked'?'#d4edda':v.status==='inquiry'?'#fff3cd':'#e2e3f3', color: v.status==='booked'?'#155724':v.status==='inquiry'?'#856404':'#383d6e' }}>{v.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
