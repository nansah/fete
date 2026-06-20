import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, Plus, ChevronRight, Calendar, Users, DollarSign, TrendingUp } from 'lucide-react';
import CreateEventModal from '../components/CreateEventModal';

function daysUntil(d) {
  if (!d) return null;
  return Math.ceil((new Date(d) - new Date()) / 86400000);
}
function formatDate(d) {
  if (!d) return '';
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function Home({ setPage }) {
  const { user, events, activeEvent, setActiveEventId, checklists, guests } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  function getProgress(id) {
    const l = checklists[id] || [];
    return l.length ? Math.round(l.filter(t => t.done).length / l.length * 100) : 0;
  }

  const firstName = user?.name?.split(' ')[0] || 'Lovely';

  return (
    <div className="page-content" style={{ paddingBottom: 80 }}>
      {/* Welcome row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: '#2d1a24', fontStyle: 'italic' }}>
            Good morning, {firstName} ✦
          </h2>
          <p style={{ color: '#9b7a88', fontSize: 14, marginTop: 4 }}>
            {events.length} event{events.length !== 1 ? 's' : ''} in progress · Let's make today count.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> Create Event
        </button>
      </div>

      {/* Stats row */}
      {events.length > 0 && (
        <div className="stats-grid" style={{ marginBottom: 32 }}>
          {[
            { label: 'Active Events', val: events.length, sub: 'in planning', icon: <Calendar size={18} color="#A4547A" /> },
            { label: 'Tasks Complete', val: (() => { const all = Object.values(checklists).flat(); return all.filter(t=>t.done).length + '/' + all.length; })(), sub: 'across all events', icon: <TrendingUp size={18} color="#A4547A" /> },
            { label: 'Total Guests', val: Object.values(guests).flat().length, sub: 'across all events', icon: <Users size={18} color="#A4547A" /> },
            { label: 'Confirmed', val: Object.values(guests).flat().filter(g=>g.rsvp==='confirmed').length, sub: 'RSVPs received', icon: <Bell size={18} color="#A4547A" /> },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>{s.icon}</div>
              <div className="stat-val">{s.val}</div>
              <div className="stat-lbl">{s.label}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Events grid */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#2d1a24' }}>My Events</h3>
      </div>

      {events.length === 0 ? (
        <div className="card empty-state" style={{ padding: '80px 40px' }}>
          <Calendar size={48} />
          <h3>No events yet</h3>
          <p>Create your first event to start planning beautifully.</p>
          <button className="btn-primary" style={{ marginTop: 20 }} onClick={() => setShowCreate(true)}>
            <Plus size={15} /> Create Event
          </button>
        </div>
      ) : (
        <div className="three-col">
          {events.map(ev => {
            const days = daysUntil(ev.date);
            const pct = getProgress(ev.id);
            const guestList = guests[ev.id] || [];
            const confirmed = guestList.filter(g => g.rsvp === 'confirmed').length;
            const isActive = activeEvent?.id === ev.id;
            return (
              <div key={ev.id} className="card" style={{ padding: 24, cursor: 'pointer', border: isActive ? '2px solid #A4547A' : '1px solid #f0dce4', transition: 'box-shadow 0.2s, transform 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 28px rgba(164,84,122,0.14)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
                onClick={() => { setActiveEventId(ev.id); setPage('dashboard'); }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#A4547A', fontStyle: 'italic', marginBottom: 6 }}>{ev.name}</h3>
                    <span className="tag">{ev.type}</span>
                  </div>
                  {isActive && <span style={{ fontSize: 10, background: '#A4547A', color: '#fff', padding: '3px 9px', borderRadius: 20, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Active</span>}
                </div>
                <div style={{ fontSize: 13, color: '#9b7a88', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={13} /> {formatDate(ev.date)}
                  {days !== null && <span style={{ color: days < 30 ? '#A4547A' : '#9b7a88', fontWeight: 600 }}>· {Math.max(0, days)}d</span>}
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9b7a88', marginBottom: 16 }}>
                  <span><Users size={12} style={{ marginRight: 3 }} />{confirmed} confirmed</span>
                  {ev.budget > 0 && <span><DollarSign size={12} style={{ marginRight: 2 }} />${ev.budget.toLocaleString()}</span>}
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: pct + '%' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9b7a88', marginTop: 5 }}>
                  <span>{pct}% planned</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#A4547A', fontWeight: 600 }}>Open <ChevronRight size={12} /></span>
                </div>
              </div>
            );
          })}

          {/* Add new event card */}
          <div className="card" style={{ padding: 24, cursor: 'pointer', border: '2px dashed #E8B7C6', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 200, gap: 12, color: '#A4547A', transition: 'background 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#fdf5f8'}
            onMouseLeave={e => e.currentTarget.style.background = '#fff'}
            onClick={() => setShowCreate(true)}>
            <Plus size={32} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>New Event</span>
          </div>
        </div>
      )}

      {/* Quick access */}
      {activeEvent && (
        <div style={{ marginTop: 40 }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#2d1a24', marginBottom: 18 }}>
            Quick Access — <span style={{ fontStyle: 'italic', color: '#A4547A' }}>{activeEvent.name}</span>
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 }}>
            {[
              { icon: '☑', label: 'Checklist', page: 'checklist' },
              { icon: '💰', label: 'Budget', page: 'budget' },
              { icon: '👥', label: 'Guests', page: 'guests' },
              { icon: '🏪', label: 'Vendors', page: 'vendors' },
              { icon: '🖼', label: 'Inspiration', page: 'inspiration' },
              { icon: '📝', label: 'Notes', page: 'notes' },
            ].map(q => (
              <button key={q.page} onClick={() => setPage(q.page)}
                style={{ background: '#fff', border: '1px solid #f0dce4', borderRadius: 14, padding: '20px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontSize: 12, fontWeight: 600, color: '#A4547A', cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Montserrat', sans-serif" }}
                onMouseEnter={e => { e.currentTarget.style.background = '#fdf5f8'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = ''; }}>
                <span style={{ fontSize: 28 }}>{q.icon}</span>
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {showCreate && <CreateEventModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
