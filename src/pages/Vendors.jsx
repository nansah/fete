import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Phone, Mail } from 'lucide-react';

const CATEGORIES = ['Florist', 'Photographer', 'Videographer', 'Caterer', 'DJ / Band', 'Venue', 'Wedding Planner', 'Hair & Makeup', 'Baker', 'Transport', 'Officiant', 'Other'];
const STATUS_COLORS = { booked: { bg: '#d4edda', color: '#155724' }, inquiry: { bg: '#fff3cd', color: '#856404' }, considering: { bg: '#e2e3f3', color: '#383d6e' }, declined: { bg: '#f8d7da', color: '#721c24' } };

export default function Vendors() {
  const { activeEvent, vendors, setVendors, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', category: CATEGORIES[0], contact: '', phone: '', status: 'inquiry', notes: '', price: '' });

  if (!activeEvent) return null;
  const list = vendors[activeEvent.id] || [];

  function add() {
    if (!form.name.trim()) return;
    setVendors(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), { id: 'v' + Date.now(), ...form }] }));
    setForm({ name: '', category: CATEGORIES[0], contact: '', phone: '', status: 'inquiry', notes: '', price: '' });
    setShowModal(false);
    showToast('Vendor added ✦');
  }

  function updateStatus(id, status) {
    setVendors(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].map(v => v.id === id ? { ...v, status } : v) }));
  }

  function remove(id) {
    setVendors(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].filter(v => v.id !== id) }));
    showToast('Vendor removed');
  }

  const byStatus = { booked: list.filter(v => v.status === 'booked'), inquiry: list.filter(v => v.status === 'inquiry'), considering: list.filter(v => v.status === 'considering'), declined: list.filter(v => v.status === 'declined') };

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic', marginBottom: 6 }}>Vendors</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 16 }}>Your dream team, all in one place.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          {Object.entries(byStatus).map(([status, items]) => items.length > 0 && (
            <div key={status} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#fff' }}>{items.length}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', textTransform: 'capitalize' }}>{status}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        {list.length === 0 && (
          <div className="card empty-state">
            <div style={{ fontSize: 36 }}>🏪</div>
            <h3>No vendors yet</h3>
            <p>Add your caterer, florist, photographer and more</p>
          </div>
        )}

        {Object.entries(byStatus).map(([status, items]) => items.length === 0 ? null : (
          <div key={status} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#9b7a88', marginBottom: 10, paddingLeft: 4 }}>{status}</div>
            {items.map(v => (
              <div key={v.id} className="card" style={{ padding: '16px', marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#2d1a24', marginBottom: 3 }}>{v.name}</div>
                    <span className="tag">{v.category}</span>
                    {v.price && <span style={{ fontSize: 12, color: '#A4547A', fontWeight: 600, marginLeft: 8 }}>${v.price}</span>}
                  </div>
                  <select value={v.status} onChange={e => updateStatus(v.id, e.target.value)}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 20, border: 'none', fontWeight: 600, cursor: 'pointer', fontFamily: "'Montserrat', sans-serif", ...STATUS_COLORS[v.status] }}>
                    <option value="inquiry">Inquiry</option><option value="considering">Considering</option><option value="booked">Booked</option><option value="declined">Declined</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: v.notes ? 8 : 0 }}>
                  {v.contact && <a href={`mailto:${v.contact}`} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#A4547A', textDecoration: 'none' }}><Mail size={12} />{v.contact}</a>}
                  {v.phone && <a href={`tel:${v.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#A4547A', textDecoration: 'none' }}><Phone size={12} />{v.phone}</a>}
                </div>
                {v.notes && <div style={{ fontSize: 12, color: '#9b7a88', fontStyle: 'italic', borderTop: '1px solid #f0dce4', paddingTop: 8, marginTop: 8 }}>{v.notes}</div>}
                <button onClick={() => remove(v.id)} style={{ background: 'none', border: 'none', color: '#E8B7C6', marginTop: 8 }}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <button className="fab" onClick={() => setShowModal(true)}><Plus size={24} /></button>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-sheet">
            <div className="modal-handle" />
            <div className="modal-title">Add Vendor</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              <div><label className="input-label">Business Name *</label><input className="input-field" placeholder="e.g. Bloom Florals" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label className="input-label">Category</label>
                  <select className="input-field" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className="input-label">Status</label>
                  <select className="input-field" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                    <option value="inquiry">Inquiry</option><option value="considering">Considering</option><option value="booked">Booked</option>
                  </select>
                </div>
              </div>
              <div><label className="input-label">Email</label><input className="input-field" type="email" value={form.contact} onChange={e => setForm(p => ({ ...p, contact: e.target.value }))} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label className="input-label">Phone</label><input className="input-field" type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
                <div><label className="input-label">Price ($)</label><input className="input-field" type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} /></div>
              </div>
              <div><label className="input-label">Notes</label><textarea className="input-field" rows={3} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} style={{ resize: 'none' }} /></div>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} onClick={add}>Add Vendor</button>
          </div>
        </div>
      )}
    </div>
  );
}
