import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';

const DEFAULT_PHASES = ['12-9 Months Before', '8-6 Months Before', '5-3 Months Before', '2-1 Months Before', 'Final Month'];

export default function Checklist() {
  const { activeEvent, checklists, setChecklists, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ text: '', phase: DEFAULT_PHASES[0] });

  if (!activeEvent) return null;
  const list = checklists[activeEvent.id] || [];
  const done = list.filter(t => t.done).length;
  const pct = list.length ? Math.round(done / list.length * 100) : 0;
  const phases = [...new Set([...DEFAULT_PHASES, ...list.map(t => t.phase)])];

  function toggle(id) {
    setChecklists(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].map(t => t.id === id ? { ...t, done: !t.done } : t) }));
  }
  function remove(id) {
    setChecklists(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].filter(t => t.id !== id) }));
    showToast('Task removed');
  }
  function addTask() {
    if (!form.text.trim()) return;
    setChecklists(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), { id: 'c' + Date.now(), text: form.text.trim(), phase: form.phase, done: false }] }));
    setForm({ text: '', phase: DEFAULT_PHASES[0] });
    setShowModal(false);
    showToast('Task added ✦');
  }

  return (
    <div style={{ paddingBottom: 100 }}>
      <div className="page-header" style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <h2 style={{ color: '#fff', fontStyle: 'italic' }}>Checklist</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)' }}>Stay on track, beautifully.</p>
        <div style={{ marginTop: 16, background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: '#D4AF37', fontWeight: 700 }}>{pct}%</span>
            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginLeft: 8 }}>Overall Progress</span>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>{done} / {list.length}</span>
        </div>
        <div className="progress-bar-track" style={{ marginTop: 10, height: 8, background: 'rgba(255,255,255,0.2)' }}>
          <div className="progress-bar-fill" style={{ width: pct + '%', background: '#D4AF37' }} />
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        {phases.map(phase => {
          const tasks = list.filter(t => t.phase === phase);
          if (!tasks.length) return null;
          const pdone = tasks.filter(t => t.done).length;
          return (
            <div key={phase} className="card" style={{ marginBottom: 16, overflow: 'hidden' }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0dce4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fdf8fa' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#A4547A', letterSpacing: 0.5 }}>{phase}</span>
                <span style={{ fontSize: 12, color: '#9b7a88' }}>{pdone} / {tasks.length}</span>
              </div>
              {tasks.map(task => (
                <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderBottom: '1px solid #f0dce4' }}>
                  <button onClick={() => toggle(task.id)} style={{ background: 'none', border: 'none', color: task.done ? '#A4547A' : '#E8B7C6', flexShrink: 0 }}>
                    <CheckCircle2 size={22} fill={task.done ? '#A4547A' : 'none'} />
                  </button>
                  <span style={{ flex: 1, fontSize: 14, color: task.done ? '#9b7a88' : '#2d1a24', textDecoration: task.done ? 'line-through' : 'none' }}>{task.text}</span>
                  <button onClick={() => remove(task.id)} style={{ background: 'none', border: 'none', color: '#E8B7C6' }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          );
        })}

        {list.length === 0 && (
          <div className="card empty-state">
            <CheckCircle2 size={36} />
            <h3>No tasks yet</h3>
            <p>Add your planning tasks below</p>
          </div>
        )}
      </div>

      <button className="fab" onClick={() => setShowModal(true)}><Plus size={24} /></button>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-sheet">
            <div className="modal-handle" />
            <div className="modal-title">Add Task</div>
            <div style={{ marginBottom: 16 }}>
              <label className="input-label">Task</label>
              <input className="input-field" placeholder="e.g. Book the florist" value={form.text} onChange={e => setForm(p => ({ ...p, text: e.target.value }))} onKeyDown={e => e.key === 'Enter' && addTask()} autoFocus />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label className="input-label">Planning Phase</label>
              <select className="input-field" value={form.phase} onChange={e => setForm(p => ({ ...p, phase: e.target.value }))}>
                {phases.map(ph => <option key={ph}>{ph}</option>)}
              </select>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} onClick={addTask}>Add Task</button>
          </div>
        </div>
      )}
    </div>
  );
}
