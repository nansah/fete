import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, CheckCircle2, Sparkles, Loader } from 'lucide-react';

const DEFAULT_PHASES = [
  '12-9 Months Before',
  '8-6 Months Before',
  '5-3 Months Before',
  '2-1 Months Before',
  'Final Month',
];

export default function Checklist() {
  const { activeEvent, checklists, setChecklists, showToast } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGenModal, setShowGenModal] = useState(false);
  const [form, setForm] = useState({ text: '', phase: DEFAULT_PHASES[0] });
  const [filter, setFilter] = useState('all');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [genDesc, setGenDesc] = useState('');

  if (!activeEvent) {
    return (
      <div className="page-content">
        <div className="card empty-state">
          <h3>No event selected</h3>
          <p>Go to Home and select or create an event first.</p>
        </div>
      </div>
    );
  }

  const list = checklists[activeEvent.id] || [];
  const displayed =
    filter === 'done' ? list.filter(t => t.done) :
    filter === 'todo' ? list.filter(t => !t.done) :
    list;
  const done = list.filter(t => t.done).length;
  const pct = list.length ? Math.round((done / list.length) * 100) : 0;
  const phases = [...new Set([...DEFAULT_PHASES, ...list.map(t => t.phase)])];

  function toggle(id) {
    setChecklists(p => ({
      ...p,
      [activeEvent.id]: p[activeEvent.id].map(t => t.id === id ? { ...t, done: !t.done } : t),
    }));
  }

  function remove(id) {
    setChecklists(p => ({
      ...p,
      [activeEvent.id]: p[activeEvent.id].filter(t => t.id !== id),
    }));
    showToast('Task removed');
  }

  function clearAll() {
    if (!window.confirm('Clear all tasks for this event?')) return;
    setChecklists(p => ({ ...p, [activeEvent.id]: [] }));
    showToast('Checklist cleared');
  }

  function addTask() {
    if (!form.text.trim()) return;
    setChecklists(p => ({
      ...p,
      [activeEvent.id]: [
        ...(p[activeEvent.id] || []),
        { id: 'c' + Date.now(), text: form.text.trim(), phase: form.phase, done: false },
      ],
    }));
    setForm({ text: '', phase: DEFAULT_PHASES[0] });
    setShowAddModal(false);
    showToast('Task added ✦');
  }

  async function generateChecklist() {
    setGenerating(true);
    setGenError('');
    try {
      const res = await fetch('/api/generate-checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventName: activeEvent.name,
          eventType: activeEvent.type,
          eventDate: activeEvent.date,
          venue: activeEvent.venue,
          guestCount: activeEvent.guestCount,
          description: genDesc || activeEvent.notes || '',
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate checklist');
      }

      const newTasks = data.items.map((item, i) => ({
        id: 'ai_' + Date.now() + '_' + i,
        text: item.task,
        phase: item.category,
        done: false,
      }));

      setChecklists(p => ({
        ...p,
        [activeEvent.id]: [...(p[activeEvent.id] || []), ...newTasks],
      }));

      setShowGenModal(false);
      setGenDesc('');
      showToast(`✦ ${newTasks.length} tasks generated!`);
    } catch (err) {
      setGenError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: '#A4547A', fontStyle: 'italic', marginBottom: 4 }}>
            Planning Checklist
          </h2>
          <p style={{ color: '#9b7a88', fontSize: 13 }}>
            {done} of {list.length} tasks complete · {pct}% done
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'todo', 'done'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: '7px 14px', borderRadius: 20, border: '1.5px solid', borderColor: filter === f ? '#A4547A' : '#f0dce4', background: filter === f ? '#A4547A' : 'transparent', color: filter === f ? '#fff' : '#9b7a88', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Montserrat', sans-serif" }}>
                {f === 'all' ? 'All' : f === 'todo' ? 'To Do' : 'Done'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowGenModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', borderRadius: 50, border: 'none', background: 'linear-gradient(135deg, #A4547A, #8a3d62)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Montserrat', sans-serif", boxShadow: '0 4px 14px rgba(164,84,122,0.35)', letterSpacing: 0.5 }}
          >
            <Sparkles size={15} /> Generate with AI
          </button>
          <button className="btn-primary" onClick={() => setShowAddModal(true)} style={{ padding: '9px 18px', fontSize: 12 }}>
            <Plus size={14} /> Add Task
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#2d1a24' }}>Overall Progress</span>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: '#A4547A', fontWeight: 700 }}>{pct}%</span>
        </div>
        <div className="progress-bar-track" style={{ height: 10 }}>
          <div className="progress-bar-fill" style={{ width: pct + '%' }} />
        </div>
        {list.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            <span style={{ fontSize: 12, color: '#9b7a88' }}>{done} complete · {list.length - done} remaining</span>
            <button onClick={clearAll} style={{ background: 'none', border: 'none', color: '#E8B7C6', fontSize: 12, cursor: 'pointer', fontFamily: "'Montserrat', sans-serif" }}>Clear all</button>
          </div>
        )}
      </div>

      {/* Empty state with AI prompt */}
      {list.length === 0 && (
        <div className="card empty-state" style={{ padding: '56px 32px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✦</div>
          <h3 style={{ marginBottom: 8 }}>No tasks yet</h3>
          <p style={{ marginBottom: 28, maxWidth: 360 }}>
            Let AI build a personalised checklist for your {activeEvent.type || 'event'} in seconds, or add tasks manually.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowGenModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 50, border: 'none', background: 'linear-gradient(135deg, #A4547A, #8a3d62)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Montserrat', sans-serif", boxShadow: '0 4px 14px rgba(164,84,122,0.35)' }}
            >
              <Sparkles size={16} /> Generate with AI
            </button>
            <button className="btn-ghost" onClick={() => setShowAddModal(true)} style={{ padding: '12px 22px', fontSize: 13 }}>
              <Plus size={14} /> Add manually
            </button>
          </div>
        </div>
      )}

      {/* Task list by phase */}
      {phases.map(phase => {
        const tasks = displayed.filter(t => t.phase === phase);
        if (!tasks.length) return null;
        const pdone = tasks.filter(t => t.done).length;
        return (
          <div key={phase} className="card" style={{ marginBottom: 16, overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #f0dce4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fdf8fa' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#A4547A', letterSpacing: 0.4 }}>{phase}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 12, color: '#9b7a88' }}>{pdone}/{tasks.length}</span>
                <div className="progress-bar-track" style={{ width: 80 }}>
                  <div className="progress-bar-fill" style={{ width: (tasks.length ? pdone / tasks.length * 100 : 0) + '%' }} />
                </div>
              </div>
            </div>
            {tasks.map(task => (
              <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid #f0dce4', transition: 'background 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fdf8fa'}
                onMouseLeave={e => e.currentTarget.style.background = ''}>
                <button onClick={() => toggle(task.id)} style={{ background: 'none', border: 'none', color: task.done ? '#A4547A' : '#E8B7C6', cursor: 'pointer', display: 'flex', flexShrink: 0 }}>
                  <CheckCircle2 size={22} fill={task.done ? '#A4547A' : 'none'} strokeWidth={1.5} />
                </button>
                <span style={{ flex: 1, fontSize: 14, color: task.done ? '#9b7a88' : '#2d1a24', textDecoration: task.done ? 'line-through' : 'none', lineHeight: 1.4 }}>
                  {task.text}
                </span>
                <button onClick={() => remove(task.id)} style={{ background: 'none', border: 'none', color: '#E8B7C6', cursor: 'pointer', opacity: 0.6, flexShrink: 0 }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        );
      })}

      {/* Mobile FAB */}
      <button className="fab" onClick={() => setShowGenModal(true)}>
        <Sparkles size={22} />
      </button>

      {/* ── AI GENERATE MODAL ── */}
      {showGenModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && !generating && setShowGenModal(false)}>
          <div className="modal-sheet">
            <button onClick={() => !generating && setShowGenModal(false)} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: '#9b7a88', cursor: 'pointer', fontSize: 22 }}>×</button>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #A4547A, #8a3d62)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={18} color="#fff" />
              </div>
              <div className="modal-title" style={{ margin: 0 }}>Generate with AI</div>
            </div>
            <p style={{ color: '#9b7a88', fontSize: 13, marginBottom: 24, lineHeight: 1.6 }}>
              AI will build a personalised checklist for your <strong style={{ color: '#A4547A' }}>{activeEvent.name}</strong> based on the event details you've saved.
            </p>

            {/* Event summary */}
            <div style={{ background: '#fdf8fa', border: '1px solid #f0dce4', borderRadius: 12, padding: '14px 16px', marginBottom: 20, fontSize: 13 }}>
              <div style={{ fontWeight: 700, color: '#2d1a24', marginBottom: 8 }}>Using your event details:</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px', color: '#9b7a88' }}>
                <span>Type: <strong style={{ color: '#2d1a24' }}>{activeEvent.type || '—'}</strong></span>
                <span>Date: <strong style={{ color: '#2d1a24' }}>{activeEvent.date || '—'}</strong></span>
                <span>Venue: <strong style={{ color: '#2d1a24' }}>{activeEvent.venue || '—'}</strong></span>
                <span>Guests: <strong style={{ color: '#2d1a24' }}>{activeEvent.guestCount || '—'}</strong></span>
              </div>
            </div>

            {/* Optional extra context */}
            <div style={{ marginBottom: 24 }}>
              <label className="input-label">Extra context (optional)</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder={`e.g. "Outdoor ceremony, cocktail hour, black tie dress code, live band" — any extra details help AI tailor the tasks.`}
                value={genDesc}
                onChange={e => setGenDesc(e.target.value)}
                style={{ resize: 'none' }}
                disabled={generating}
              />
            </div>

            {genError && (
              <div style={{ background: '#fdf0f0', border: '1px solid #f5c6cb', borderRadius: 10, padding: '12px 16px', marginBottom: 16, color: '#721c24', fontSize: 13 }}>
                ⚠ {genError}
              </div>
            )}

            {list.length > 0 && (
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '10px 14px', marginBottom: 16, color: '#92400e', fontSize: 12 }}>
                ℹ New tasks will be added to your existing {list.length} task{list.length !== 1 ? 's' : ''}.
              </div>
            )}

            <button
              onClick={generateChecklist}
              disabled={generating}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px', borderRadius: 50, border: 'none', background: generating ? '#9b7a88' : 'linear-gradient(135deg, #A4547A, #8a3d62)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: generating ? 'not-allowed' : 'pointer', fontFamily: "'Montserrat', sans-serif", letterSpacing: 0.5, boxShadow: generating ? 'none' : '0 4px 20px rgba(164,84,122,0.4)', transition: 'all 0.2s' }}
            >
              {generating ? (
                <>
                  <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Building your checklist…
                </>
              ) : (
                <><Sparkles size={16} /> Generate My Checklist</>
              )}
            </button>

            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      )}

      {/* ── ADD TASK MODAL ── */}
      {showAddModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAddModal(false)}>
          <div className="modal-sheet">
            <button onClick={() => setShowAddModal(false)} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: '#9b7a88', cursor: 'pointer', fontSize: 22 }}>×</button>
            <div className="modal-title">Add Task</div>
            <div style={{ marginBottom: 16 }}>
              <label className="input-label">Task</label>
              <input
                className="input-field"
                placeholder="e.g. Book the florist"
                value={form.text}
                onChange={e => setForm(p => ({ ...p, text: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && addTask()}
                autoFocus
              />
            </div>
            <div style={{ marginBottom: 28 }}>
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
