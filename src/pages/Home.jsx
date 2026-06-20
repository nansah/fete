import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, Plus, ChevronRight, Calendar, Users, DollarSign } from 'lucide-react';
import CreateEventModal from '../components/CreateEventModal';

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
  return diff;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function Home({ setPage }) {
  const { user, events, activeEvent, setActiveEventId, checklists, guests, notifications } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  function getProgress(eventId) {
    const list = checklists[eventId] || [];
    if (!list.length) return 0;
    return Math.round(list.filter(t => t.done).length / list.length * 100);
  }

  const firstName = user?.name?.split(' ')[0] || 'Lovely';

  return (
    <div style={{ paddingBottom: 100 }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #A4547A 0%, #c47a9a 100%)', padding: '52px 20px 32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', bottom: -20, left: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 4 }}>Good morning,</p>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, color: '#fff', fontStyle: 'italic' }}>{firstName} ✦</h1>
          </div>
          <button onClick={() => setPage('notifications')} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <Bell size={18} color="#fff" />
            {unread > 0 && <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, background: '#D4AF37', borderRadius: '50%' }} />}
          </button>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 8 }}>
          {events.length} event{events.length !== 1 ? 's' : ''} in progress
        </p>
      </div>

      <div style={{ padding: '20px 20px 0' }}>
        {/* My Events */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#2d1a24' }}>My Events</h2>
          <button onClick={() => setShowCreate(true)} className="btn-icon" style={{ width: 34, height: 34 }}>
            <Plus size={16} />
          </button>
        </div>

        {events.length === 0 ? (
          <div className="card empty-state" style={{ marginBottom: 20 }}>
            <Calendar size={36} />
            <h3>No events yet</h3>
            <p>Tap + to plan your first beautiful event</p>
            <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => setShowCreate(true)}>Create Event</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
            {events.map(ev => {
              const days = daysUntil(ev.date);
              const pct = getProgress(ev.id);
              const guestList = guests[ev.id] || [];
              const confirmed = guestList.filter(g => g.rsvp === 'confirmed').length;
              return (
                <div key={ev.id} className="card" style={{ padding: 18, cursor: 'pointer', border: activeEvent?.id === ev.id ? '2px solid #A4547A' : '1px solid #f0dce4' }}
                  onClick={() => { setActiveEventId(ev.id); setPage('dashboard'); }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: '#A4547A', fontStyle: 'italic' }}>{ev.name}</h3>
                      <span className="tag">{ev.type}</span>
                    </div>
                    <ChevronRight size={18} color="#9b7a88" />
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9b7a88', marginBottom: 14 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={12} /> {formatDate(ev.date)}</span>
                    {days !== null && <span style={{ color: days < 30 ? '#A4547A' : '#9b7a88', fontWeight: 600 }}>· {Math.max(0, days)} days to go</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9b7a88', marginBottom: 12 }}>
                    <span><Users size={12} style={{ marginRight: 4 }} />{confirmed} confirmed</span>
                    {ev.budget && <span><DollarSign size={12} style={{ marginRight: 4 }} />${ev.budget.toLocaleString()} budget</span>}
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: pct + '%' }} />
                  </div>
                  <div style={{ fontSize: 11, color: '#9b7a88', marginTop: 5 }}>{pct}% planned</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick actions */}
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#2d1a24', marginBottom: 14 }}>Quick Access</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 24 }}>
          {[
            { icon: '☑', label: 'Checklist', page: 'checklist' },
            { icon: '💰', label: 'Budget', page: 'budget' },
            { icon: '👥', label: 'Guests', page: 'guests' },
            { icon: '🏪', label: 'Vendors', page: 'vendors' },
            { icon: '🖼', label: 'Inspiration', page: 'inspiration' },
            { icon: '📝', label: 'Notes', page: 'notes' },
          ].map(q => (
            <button key={q.page} onClick={() => setPage(q.page)} style={{ background: '#fff', border: '1px solid #f0dce4', borderRadius: 14, padding: '18px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, color: '#A4547A', boxShadow: '0 2px 8px rgba(164,84,122,0.08)', transition: 'transform 0.15s' }}>
              <span style={{ fontSize: 24 }}>{q.icon}</span>
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {showCreate && <CreateEventModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
