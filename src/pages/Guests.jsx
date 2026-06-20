import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Search } from 'lucide-react';

const RSVP_COLORS = {
  confirmed: { bg: '#d4edda', color: '#155724' },
  pending: { bg: '#fff3cd', color: '#856404' },
  declined: { bg: '#f8d7da', color: '#721c24' },
};

export default function Guests() {
  const { activeEvent, guests, setGuests, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ name: '', email: '', rsvp: 'pending', plusOne: false, dietary: '', table: '' });

  if (!activeEvent) return null;
  const list = guests[activeEvent.id] || [];

  const filtered = list.filter(g => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase()) || g.email?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || g.rsvp === filter;
    return matchSearch && matchFilter;
  });

  const confirmed = list.filter(g => g.rsvp === 'confirmed').length;
  const pending = list.filter(g => g.rsvp === 'pending').length;
  const declined = list.filter(g => g.rsvp === 'declined').length;
  const plusOnes = list.filter(g => g.rsvp === 'confirmed' && g.plusOne).length;

  function add() {
    if (!form.name.trim()) return;
    setGuests(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), { id: 'g' + Date.now(), ...form, table: form.table ? Number(form.table) : null }] }));
    setForm({ name: '', email: '', rsvp: 'pending', plusOne: false, dietary: '', table: '' });
    setShowModal(false);
    showToast('Guest added ✦');
  }

  function updateRsvp(id, rsvp) {
    setGuests(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].map(g => g.id === id ? { ...g, rsvp } : g) }));
  }

  function remove(id) {
    setGuests(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].filter(g => g.id !== id) }));
    showToast('Guest removed');
  }

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic', marginBottom: 16 }}>Guest List</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {[
            { label: 'Total', val: list.length },
            { label: 'Confirmed', val: confirmed + plusOnes },
            { label: 'Pending', val: pending },
            { label: 'Declined', val: declined },
          ].map(s => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '10px 6px', textAlign: 'center' }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#fff', fontWeight: 700 }}>{s.val}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '16px 20px' }}>
        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#9b7a88' }} />
          <input className="input-field" placeholder="Search guests…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['all', 'confirmed', 'pending', 'declined'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 14px', borderRadius: 20, border: '1.5px solid', borderColor: filter === f ? '#A4547A' : '#f0dce4', background: filter === f ? '#A4547A' : 'transparent', color: filter === f ? '#fff' : '#9b7a88', fontSize: 12, fontWeight: 600, textTransform: 'capitalize', fontFamily: "'Montserrat', sans-serif" }}>
              {f}
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="card empty-state">
            <div style={{ fontSize: 36 }}>👥</div>
            <h3>{search ? 'No results' : 'No guests yet'}</h3>
            <p>{search ? 'Try a different search' : 'Add your first guest below'}</p>
          </div>
        )}

        {filtered.map(guest => (
          <div key={guest.id} className="card" style={{ padding: '14px 16px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #A4547A, #E8B7C6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 15, flexShrink: 0 }}>
              {guest.name.charAt(0)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#2d1a24' }}>{guest.name}{guest.plusOne && <span style={{ fontSize: 11, color: '#9b7a88', marginLeft: 6 }}>+1</span>}</div>
              {guest.email && <div style={{ fontSize: 12, color: '#9b7a88', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{guest.email}</div>}
              {guest.dietary && <div style={{ fontSize: 11, color: '#A4547A' }}>🍽 {guest.dietary}</div>}
              {guest.table && <div style={{ fontSize: 11, color: '#9b7a88' }}>Table {guest.table}</div>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
              <select value={guest.rsvp} onChange={e => updateRsvp(guest.id, e.target.value)}
                style={{ fontSize: 11, padding: '3px 8px', borderRadius: 20, border: 'none', fontWeight: 600, cursor: 'pointer', fontFamily: "'Montserrat', sans-serif", ...RSVP_COLORS[guest.rsvp] }}>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="declined">Declined</option>
              </select>
              <button onClick={() => remove(guest.id)} style={{ background: 'none', border: 'none', color: '#E8B7C6' }}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>

      <button className="fab" onClick={() => setShowModal(true)}><Plus size={24} /></button>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-sheet">
            <div className="modal-handle" />
            <div className="modal-title">Add Guest</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              <div><label className="input-label">Name *</label><input className="input-field" placeholder="Full name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div><label className="input-label">Email</label><input className="input-field" type="email" placeholder="email@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label className="input-label">RSVP</label>
                  <select className="input-field" value={form.rsvp} onChange={e => setForm(p => ({ ...p, rsvp: e.target.value }))}>
                    <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="declined">Declined</option>
                  </select>
                </div>
                <div><label className="input-label">Table #</label><input className="input-field" type="number" placeholder="1" value={form.table} onChange={e => setForm(p => ({ ...p, table: e.target.value }))} /></div>
              </div>
              <div><label className="input-label">Dietary Requirements</label><input className="input-field" placeholder="e.g. Vegetarian" value={form.dietary} onChange={e => setForm(p => ({ ...p, dietary: e.target.value }))} /></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#2d1a24', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.plusOne} onChange={e => setForm(p => ({ ...p, plusOne: e.target.checked }))} />
                Bringing a +1
              </label>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} onClick={add}>Add Guest</button>
          </div>
        </div>
      )}
    </div>
  );
}
