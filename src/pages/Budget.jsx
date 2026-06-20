import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, TrendingUp } from 'lucide-react';

const CATEGORIES = ['Venue', 'Catering', 'Photography', 'Florals', 'Music / DJ', 'Attire', 'Invitations', 'Decor', 'Cake', 'Transport', 'Honeymoon', 'Miscellaneous'];

export default function Budget() {
  const { activeEvent, budgets, setBudgets, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category: CATEGORIES[0], budgeted: '', spent: '' });

  if (!activeEvent) return null;
  const list = budgets[activeEvent.id] || [];

  const totalBudgeted = list.reduce((s, b) => s + Number(b.budgeted), 0);
  const totalSpent = list.reduce((s, b) => s + Number(b.spent), 0);
  const remaining = totalBudgeted - totalSpent;
  const pct = totalBudgeted ? Math.round(totalSpent / totalBudgeted * 100) : 0;

  function add() {
    if (!form.budgeted) return;
    setBudgets(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), { id: 'b' + Date.now(), category: form.category, budgeted: Number(form.budgeted), spent: Number(form.spent || 0) }] }));
    setForm({ category: CATEGORIES[0], budgeted: '', spent: '' });
    setShowModal(false);
    showToast('Budget item added ✦');
  }

  function updateSpent(id, val) {
    setBudgets(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].map(b => b.id === id ? { ...b, spent: Number(val) || 0 } : b) }));
  }

  function remove(id) {
    setBudgets(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].filter(b => b.id !== id) }));
    showToast('Item removed');
  }

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic', marginBottom: 4 }}>Budget</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 20 }}>Every penny, beautifully tracked.</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {[
            { label: 'Total Budget', val: `$${totalBudgeted.toLocaleString()}`, color: '#fff' },
            { label: 'Spent', val: `$${totalSpent.toLocaleString()}`, color: '#D4AF37' },
            { label: 'Remaining', val: `$${remaining.toLocaleString()}`, color: remaining < 0 ? '#ff9999' : '#c8f0d8' },
          ].map(s => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '12px 10px', textAlign: 'center' }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: s.color, fontWeight: 700 }}>{s.val}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 3, textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="progress-bar-track" style={{ marginTop: 16, height: 8, background: 'rgba(255,255,255,0.2)' }}>
          <div className="progress-bar-fill" style={{ width: Math.min(pct, 100) + '%', background: pct > 90 ? '#ff9999' : '#D4AF37' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5, fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>
          <span>{pct}% of budget used</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><TrendingUp size={11} /> {list.length} categories</span>
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        {list.length === 0 && (
          <div className="card empty-state">
            <div style={{ fontSize: 36 }}>💰</div>
            <h3>No budget items yet</h3>
            <p>Add categories to track your spending</p>
          </div>
        )}

        {list.map(item => {
          const spentPct = item.budgeted ? Math.min(Math.round(item.spent / item.budgeted * 100), 100) : 0;
          const over = item.spent > item.budgeted;
          return (
            <div key={item.id} className="card" style={{ padding: 18, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#2d1a24', marginBottom: 2 }}>{item.category}</div>
                  <div style={{ fontSize: 12, color: '#9b7a88' }}>Budget: <strong>${Number(item.budgeted).toLocaleString()}</strong></div>
                </div>
                <button onClick={() => remove(item.id)} style={{ background: 'none', border: 'none', color: '#E8B7C6' }}>
                  <Trash2 size={15} />
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 12, color: '#9b7a88', whiteSpace: 'nowrap' }}>Spent $</span>
                <input
                  type="number" value={item.spent}
                  onChange={e => updateSpent(item.id, e.target.value)}
                  style={{ width: 100, border: '1.5px solid #f0dce4', borderRadius: 8, padding: '6px 10px', fontSize: 14, fontWeight: 600, color: over ? '#c0392b' : '#2d1a24', outline: 'none', fontFamily: "'Montserrat', sans-serif" }}
                />
                {over && <span style={{ fontSize: 11, color: '#c0392b', fontWeight: 600 }}>Over budget!</span>}
              </div>

              <div className="progress-bar-track" style={{ height: 6 }}>
                <div className="progress-bar-fill" style={{ width: spentPct + '%', background: over ? '#c0392b' : undefined }} />
              </div>
              <div style={{ fontSize: 11, color: '#9b7a88', marginTop: 4 }}>{spentPct}% of category used</div>
            </div>
          );
        })}
      </div>

      <button className="fab" onClick={() => setShowModal(true)}><Plus size={24} /></button>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-sheet">
            <div className="modal-handle" />
            <div className="modal-title">Add Budget Item</div>
            <div style={{ marginBottom: 16 }}>
              <label className="input-label">Category</label>
              <select className="input-field" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
              <div>
                <label className="input-label">Budgeted ($)</label>
                <input className="input-field" type="number" placeholder="0" value={form.budgeted} onChange={e => setForm(p => ({ ...p, budgeted: e.target.value }))} />
              </div>
              <div>
                <label className="input-label">Spent ($)</label>
                <input className="input-field" type="number" placeholder="0" value={form.spent} onChange={e => setForm(p => ({ ...p, spent: e.target.value }))} />
              </div>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} onClick={add}>Add Item</button>
          </div>
        </div>
      )}
    </div>
  );
}
