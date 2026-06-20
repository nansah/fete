import { useApp } from '../context/AppContext';
import { Calendar, Users, DollarSign, ChevronRight, MapPin } from 'lucide-react';

function formatDate(dateStr) {
  if (!dateStr) return 'No date set';
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
}

export default function Dashboard({ setPage }) {
  const { activeEvent, checklists, budgets, guests, vendors } = useApp();
  if (!activeEvent) return null;

  const checklist = checklists[activeEvent.id] || [];
  const budget = budgets[activeEvent.id] || [];
  const guestList = guests[activeEvent.id] || [];
  const vendorList = vendors[activeEvent.id] || [];

  const pct = checklist.length ? Math.round(checklist.filter(t => t.done).length / checklist.length * 100) : 0;
  const totalBudget = budget.reduce((s, b) => s + b.budgeted, 0) || activeEvent.budget || 0;
  const totalSpent = budget.reduce((s, b) => s + b.spent, 0);
  const days = daysUntil(activeEvent.date);
  const confirmed = guestList.filter(g => g.rsvp === 'confirmed').length;
  const booked = vendorList.filter(v => v.status === 'booked').length;

  const phases = [...new Set(checklist.map(t => t.phase))];

  return (
    <div style={{ paddingBottom: 100 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #A4547A 0%, #8a3d62 100%)', padding: '52px 20px 28px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
        <span className="tag" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 10, display: 'inline-block' }}>{activeEvent.type}</span>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: '#fff', fontStyle: 'italic', marginBottom: 8 }}>{activeEvent.name}</h1>
        <div style={{ display: 'flex', gap: 16, color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Calendar size={13} />{formatDate(activeEvent.date)}</span>
        </div>
        {activeEvent.venue && (
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={13} />{activeEvent.venue}
          </div>
        )}
        {days !== null && (
          <div style={{ marginTop: 16, background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '10px 16px', display: 'inline-block' }}>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: '#D4AF37', fontWeight: 700 }}>{Math.max(0, days)}</span>
            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginLeft: 8 }}>days to go</span>
          </div>
        )}
      </div>

      <div style={{ padding: '20px' }}>
        {/* Overall Progress */}
        <div className="card" style={{ padding: 20, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 16 }}>Overall Progress</h3>
            <span style={{ fontSize: 22, fontWeight: 700, color: '#A4547A' }}>{pct}%</span>
          </div>
          <div className="progress-bar-track" style={{ height: 10 }}>
            <div className="progress-bar-fill" style={{ width: pct + '%' }} />
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          {[
            { icon: <DollarSign size={18} />, label: 'Budget Used', val: `$${totalSpent.toLocaleString()} / $${totalBudget.toLocaleString()}`, sub: `${totalBudget ? Math.round(totalSpent/totalBudget*100) : 0}% spent`, page: 'budget' },
            { icon: <Users size={18} />, label: 'Guest List', val: `${confirmed} / ${guestList.length}`, sub: 'confirmed', page: 'guests' },
          ].map(s => (
            <div key={s.page} className="card" style={{ padding: 16, cursor: 'pointer' }} onClick={() => setPage(s.page)}>
              <div style={{ color: '#A4547A', marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 11, color: '#9b7a88', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: '#2d1a24' }}>{s.val}</div>
              <div style={{ fontSize: 11, color: '#9b7a88' }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Checklist by phase */}
        <div className="card" style={{ padding: 20, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 16 }}>Checklist</h3>
            <button onClick={() => setPage('checklist')} style={{ background: 'none', border: 'none', color: '#A4547A', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              View all <ChevronRight size={14} />
            </button>
          </div>
          {phases.map(phase => {
            const phaseTasks = checklist.filter(t => t.phase === phase);
            const phaseDone = phaseTasks.filter(t => t.done).length;
            return (
              <div key={phase} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0dce4' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#2d1a24' }}>{phase}</div>
                  <div style={{ fontSize: 11, color: '#9b7a88', marginTop: 2 }}>{phaseDone} of {phaseTasks.length} complete</div>
                </div>
                <div style={{ width: 80 }}>
                  <div className="progress-bar-track" style={{ height: 6 }}>
                    <div className="progress-bar-fill" style={{ width: `${phaseTasks.length ? phaseDone/phaseTasks.length*100 : 0}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
          {checklist.length === 0 && <p style={{ color: '#9b7a88', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>No tasks yet — add some in Checklist</p>}
        </div>

        {/* Vendors */}
        <div className="card" style={{ padding: 20, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 16 }}>Vendors</h3>
            <button onClick={() => setPage('vendors')} style={{ background: 'none', border: 'none', color: '#A4547A', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: '#9b7a88' }}>{booked} booked · {vendorList.length - booked} pending</span>
          </div>
          {vendorList.slice(0, 3).map(v => (
            <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0dce4' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{v.name}</div>
                <div style={{ fontSize: 11, color: '#9b7a88' }}>{v.category}</div>
              </div>
              <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 600, background: v.status === 'booked' ? '#d4edda' : '#fff3cd', color: v.status === 'booked' ? '#155724' : '#856404' }}>
                {v.status}
              </span>
            </div>
          ))}
          {vendorList.length === 0 && <p style={{ color: '#9b7a88', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>No vendors yet</p>}
        </div>
      </div>
    </div>
  );
}
