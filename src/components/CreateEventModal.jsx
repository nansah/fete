import { useState } from 'react';
import { useApp } from '../context/AppContext';

const EVENT_TYPES = ['Wedding', 'Birthday Party', 'Baby Shower', 'Bridal Shower', 'Corporate Event', 'Graduation', 'Anniversary', 'Fundraiser', 'Holiday Party', 'Other'];

export default function CreateEventModal({ onClose, onCreated }) {
  const { addEvent, showToast } = useApp();
  const [form, setForm] = useState({ name: '', type: 'Wedding', date: '', venue: '', guestCount: '', budget: '', notes: '' });
  const [step, setStep] = useState(0);

  function create() {
    if (!form.name.trim()) return;
    const id = addEvent({ ...form, guestCount: Number(form.guestCount) || 0, budget: Number(form.budget) || 0 });
    showToast('Event created ✦');
    onCreated && onCreated(id);
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="modal-handle" />
        <div className="modal-title">Create New Event</div>

        {step === 0 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              <div>
                <label className="input-label">Event Name *</label>
                <input className="input-field" placeholder="e.g. Emma's Baby Shower" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} autoFocus />
              </div>
              <div>
                <label className="input-label">Event Type</label>
                <select className="input-field" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                  {EVENT_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="input-label">Event Date</label>
                <input className="input-field" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
              </div>
              <div>
                <label className="input-label">Venue / Location</label>
                <input className="input-field" placeholder="e.g. The Garden Estate" value={form.venue} onChange={e => setForm(p => ({ ...p, venue: e.target.value }))} />
              </div>
            </div>
            <button className="btn-primary" style={{ width: '100%', marginBottom: 10 }} onClick={() => form.name.trim() && setStep(1)}>Continue</button>
            <button onClick={onClose} style={{ width: '100%', background: 'none', border: 'none', color: '#9b7a88', padding: 10, fontFamily: "'Montserrat', sans-serif", cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          </>
        )}

        {step === 1 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="input-label">Expected Guests</label>
                  <input className="input-field" type="number" placeholder="80" value={form.guestCount} onChange={e => setForm(p => ({ ...p, guestCount: e.target.value }))} />
                </div>
                <div>
                  <label className="input-label">Total Budget ($)</label>
                  <input className="input-field" type="number" placeholder="10000" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="input-label">Notes / Vision</label>
                <textarea className="input-field" rows={3} placeholder="Describe your dream event…" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} style={{ resize: 'none' }} />
              </div>
            </div>
            <button className="btn-primary" style={{ width: '100%', marginBottom: 10 }} onClick={create}>Create Event ✦</button>
            <button onClick={() => setStep(0)} style={{ width: '100%', background: 'none', border: 'none', color: '#9b7a88', padding: 10, fontFamily: "'Montserrat', sans-serif", cursor: 'pointer', fontSize: 13 }}>Back</button>
          </>
        )}
      </div>
    </div>
  );
}
