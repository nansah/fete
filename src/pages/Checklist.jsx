import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, CheckCircle2, Loader } from 'lucide-react';

const DEFAULT_PHASES = [
  '12-9 Months Before',
  '8-6 Months Before',
  '5-3 Months Before',
  '2-1 Months Before',
  'Final Month',
];

export default function Checklist() {
  const { activeEvent, checklists, setChecklists, showToast } = useApp();
  const [showAddModal, setShowAddModal]   = useState(false);
  const [showGenModal, setShowGenModal]   = useState(false);
  const [form,         setForm]           = useState({ text: '', phase: DEFAULT_PHASES[0] });
  const [filter,       setFilter]         = useState('all');
  const [generating,   setGenerating]     = useState(false);
  const [genError,     setGenError]       = useState('');
  const [genDesc,      setGenDesc]        = useState('');
  const [apiKey,       setApiKey]         = useState(() => localStorage.getItem('fete_apikey') || '');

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

  const list      = checklists[activeEvent.id] || [];
  const displayed = filter === 'done' ? list.filter(t => t.done)
                  : filter === 'todo' ? list.filter(t => !t.done)
                  : list;
  const done   = list.filter(t => t.done).length;
  const pct    = list.length ? Math.round(done / list.length * 100) : 0;
  const phases = [...new Set([...DEFAULT_PHASES, ...list.map(t => t.phase)])];

  function toggle(id) {
    setChecklists(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].map(t => t.id === id ? { ...t, done: !t.done } : t) }));
  }
  function remove(id) {
    setChecklists(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].filter(t => t.id !== id) }));
    showToast('Task removed');
  }
  function clearAll() {
    if (!window.confirm('Clear all tasks for this event?')) return;
    setChecklists(p => ({ ...p, [activeEvent.id]: [] }));
    showToast('Checklist cleared');
  }
  function addTask() {
    if (!form.text.trim()) return;
    setChecklists(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), { id: 'c' + Date.now(), text: form.text.trim(), phase: form.phase, done: false }] }));
    setForm({ text: '', phase: DEFAULT_PHASES[0] });
    setShowAddModal(false);
    showToast('Task added ✦');
  }

  async function generateChecklist() {
    if (!apiKey.trim()) { setGenError('Please enter your Anthropic API key above.'); return; }
    localStorage.setItem('fete_apikey', apiKey.trim());
    setGenerating(true);
    setGenError('');

    const prompt = `You are an expert event planner. Create a comprehensive planning checklist.

Event: ${activeEvent.name}
Type: ${activeEvent.type || 'Not specified'}
Date: ${activeEvent.date || 'Not specified'}
Venue: ${activeEvent.venue || 'Not specified'}
Guests: ${activeEvent.guestCount || 'Not specified'}
Notes: ${genDesc || activeEvent.notes || 'None'}

Return ONLY a raw JSON array — no markdown, no backticks, no explanation:
[{"category":"Category Name","task":"Specific actionable task"},...]

- 22-28 tasks across 5-7 categories
- Tasks must be specific and actionable
- Tailor everything to the event type`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey.trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-allow-browser': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 2000,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const text  = data.content?.find(b => b.type === 'text')?.text || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const items = JSON.parse(clean);
      if (!Array.isArray(items)) throw new Error('Unexpected response format');

      const newTasks = items.map((item, i) => ({
        id:    'ai_' + Date.now() + '_' + i,
        text:  item.task,
        phase: item.category,
        done:  false,
      }));

      setChecklists(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), ...newTasks] }));
      setShowGenModal(false);
      setGenDesc('');
      showToast(`✦ ${newTasks.length} tasks generated!`);
    } catch (err) {
      setGenError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  /* ─── SPARKLE SVG (inline so no import dependency) ─── */
  const SparkleIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
    </svg>
  );

  return (
    <div className="page-content">
      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .spin { animation: spin 1s linear infinite; display:inline-flex; }
        .ai-btn {
          display:inline-flex; align-items:center; gap:8px;
          padding:10px 22px; border-radius:50px; border:none;
          background:linear-gradient(135deg,#A4547A,#8a3d62);
          color:#fff; font-size:13px; font-weight:700;
          cursor:pointer; font-family:'Montserrat',sans-serif;
          box-shadow:0 4px 16px rgba(164,84,122,0.4);
          letter-spacing:0.5px; transition:all 0.2s; white-space:nowrap;
        }
        .ai-btn:hover { transform:translateY(-1px); box-shadow:0 6px 22px rgba(164,84,122,0.5); }
        .ai-fab {
          position:fixed; bottom:90px; right:20px; z-index:600;
          width:56px; height:56px; border-radius:50%; border:none;
          background:linear-gradient(135deg,#A4547A,#8a3d62);
          color:#fff; display:none; align-items:center; justify-content:center;
          box-shadow:0 6px 24px rgba(164,84,122,0.5); cursor:pointer;
          transition:all 0.2s;
        }
        @media(max-width:900px){ .ai-fab{display:flex;} }
      `}</style>

      {/* ── HEADER ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12, marginBottom:16 }}>
          <div>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Planning Checklist</h2>
            <p style={{ color:'#9b7a88', fontSize:13 }}>{done} of {list.length} tasks complete · {pct}% done</p>
          </div>
          {/* Action buttons — always visible */}
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
            <button className="ai-btn" onClick={() => { setGenError(''); setShowGenModal(true); }}>
              <SparkleIcon /> Generate with AI
            </button>
            <button className="btn-primary" onClick={() => setShowAddModal(true)} style={{ padding:'10px 20px', fontSize:13 }}>
              <Plus size={14} /> Add Task
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {['all','todo','done'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding:'6px 16px', borderRadius:20, border:'1.5px solid', borderColor:filter===f?'#A4547A':'#f0dce4', background:filter===f?'#A4547A':'transparent', color:filter===f?'#fff':'#9b7a88', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'Montserrat',sans-serif" }}>
              {f==='all'?'All':f==='todo'?'To Do':'Done'}
            </button>
          ))}
        </div>
      </div>

      {/* ── PROGRESS ── */}
      {list.length > 0 && (
        <div className="card" style={{ padding:'18px 22px', marginBottom:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
            <span style={{ fontSize:14, fontWeight:600, color:'#2d1a24' }}>Overall Progress</span>
            <span style={{ fontFamily:"'Playfair Display',serif", fontSize:26, color:'#A4547A', fontWeight:700 }}>{pct}%</span>
          </div>
          <div className="progress-bar-track" style={{ height:10 }}>
            <div className="progress-bar-fill" style={{ width:pct+'%' }} />
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:8 }}>
            <span style={{ fontSize:12, color:'#9b7a88' }}>{done} complete · {list.length - done} remaining</span>
            <button onClick={clearAll} style={{ background:'none', border:'none', color:'#E8B7C6', fontSize:12, cursor:'pointer', fontFamily:"'Montserrat',sans-serif" }}>Clear all</button>
          </div>
        </div>
      )}

      {/* ── EMPTY STATE ── */}
      {list.length === 0 && (
        <div className="card" style={{ padding:'60px 32px', textAlign:'center' }}>
          <div style={{ fontSize:52, marginBottom:14 }}>✦</div>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#A4547A', marginBottom:8 }}>
            No tasks yet
          </h3>
          <p style={{ color:'#9b7a88', fontSize:14, marginBottom:32, maxWidth:380, margin:'0 auto 32px' }}>
            Let AI build a personalised checklist for your <strong style={{ color:'#A4547A' }}>{activeEvent.type || 'event'}</strong> in seconds, or add tasks manually.
          </p>
          <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
            <button className="ai-btn" style={{ fontSize:14, padding:'13px 28px' }} onClick={() => { setGenError(''); setShowGenModal(true); }}>
              <SparkleIcon /> Generate with AI
            </button>
            <button className="btn-ghost" onClick={() => setShowAddModal(true)} style={{ padding:'13px 22px', fontSize:13 }}>
              <Plus size={14} /> Add manually
            </button>
          </div>
        </div>
      )}

      {/* ── TASK LIST ── */}
      {phases.map(phase => {
        const tasks = displayed.filter(t => t.phase === phase);
        if (!tasks.length) return null;
        const pdone = tasks.filter(t => t.done).length;
        return (
          <div key={phase} className="card" style={{ marginBottom:14, overflow:'hidden' }}>
            <div style={{ padding:'12px 20px', borderBottom:'1px solid #f0dce4', display:'flex', justifyContent:'space-between', alignItems:'center', background:'#fdf8fa' }}>
              <span style={{ fontSize:13, fontWeight:700, color:'#A4547A' }}>{phase}</span>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ fontSize:12, color:'#9b7a88' }}>{pdone}/{tasks.length}</span>
                <div className="progress-bar-track" style={{ width:70 }}>
                  <div className="progress-bar-fill" style={{ width:(tasks.length ? pdone/tasks.length*100 : 0)+'%' }} />
                </div>
              </div>
            </div>
            {tasks.map(task => (
              <div key={task.id}
                style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 20px', borderBottom:'1px solid #f0dce4', transition:'background 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.background='#fdf8fa'}
                onMouseLeave={e => e.currentTarget.style.background=''}>
                <button onClick={() => toggle(task.id)} style={{ background:'none', border:'none', color:task.done?'#A4547A':'#E8B7C6', cursor:'pointer', display:'flex', flexShrink:0 }}>
                  <CheckCircle2 size={22} fill={task.done?'#A4547A':'none'} strokeWidth={1.5} />
                </button>
                <span style={{ flex:1, fontSize:14, color:task.done?'#9b7a88':'#2d1a24', textDecoration:task.done?'line-through':'none', lineHeight:1.5 }}>
                  {task.text}
                </span>
                <button onClick={() => remove(task.id)} style={{ background:'none', border:'none', color:'#E8B7C6', cursor:'pointer', flexShrink:0, opacity:0.5, transition:'opacity 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.opacity='1'}
                  onMouseLeave={e => e.currentTarget.style.opacity='0.5'}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        );
      })}

      {/* Mobile FAB */}
      <button className="ai-fab" onClick={() => { setGenError(''); setShowGenModal(true); }}>
        <SparkleIcon />
      </button>

      {/* ══ AI GENERATE MODAL ══ */}
      {showGenModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && !generating && setShowGenModal(false)}>
          <div className="modal-sheet">
            <button onClick={() => !generating && setShowGenModal(false)}
              style={{ position:'absolute', top:16, right:16, background:'none', border:'none', color:'#9b7a88', cursor:'pointer', fontSize:24, lineHeight:1 }}>×</button>

            {/* Title */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:6 }}>
              <div style={{ width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,#A4547A,#8a3d62)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <SparkleIcon />
              </div>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#A4547A', fontStyle:'italic' }}>Generate with AI</div>
            </div>
            <p style={{ color:'#9b7a88', fontSize:13, marginBottom:22, lineHeight:1.6 }}>
              AI will build a personalised checklist for <strong style={{ color:'#A4547A' }}>{activeEvent.name}</strong> based on your event details.
            </p>

            {/* Event summary */}
            <div style={{ background:'#fdf8fa', border:'1px solid #f0dce4', borderRadius:10, padding:'12px 16px', marginBottom:18, fontSize:13 }}>
              <div style={{ fontWeight:700, color:'#2d1a24', marginBottom:7 }}>Your event details:</div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'5px 16px', color:'#9b7a88' }}>
                <span>Type: <strong style={{ color:'#2d1a24' }}>{activeEvent.type||'—'}</strong></span>
                <span>Date: <strong style={{ color:'#2d1a24' }}>{activeEvent.date||'—'}</strong></span>
                <span>Venue: <strong style={{ color:'#2d1a24' }}>{activeEvent.venue||'—'}</strong></span>
                <span>Guests: <strong style={{ color:'#2d1a24' }}>{activeEvent.guestCount||'—'}</strong></span>
              </div>
            </div>

            {/* API Key */}
            <div style={{ marginBottom:16 }}>
              <label className="input-label">Anthropic API Key</label>
              <input
                className="input-field"
                type="password"
                placeholder="sk-ant-..."
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                disabled={generating}
              />
              <p style={{ fontSize:11, color:'#9b7a88', marginTop:5, lineHeight:1.5 }}>
                Your key is stored locally and never sent anywhere except Anthropic. Get one at{' '}
                <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color:'#A4547A' }}>console.anthropic.com</a>.
              </p>
            </div>

            {/* Extra context */}
            <div style={{ marginBottom:20 }}>
              <label className="input-label">Extra context <span style={{ fontWeight:400, textTransform:'none', letterSpacing:0 }}>(optional)</span></label>
              <textarea
                className="input-field"
                rows={3}
                placeholder='e.g. "Outdoor ceremony, cocktail hour, black tie, live band" — any extra details help tailor the tasks.'
                value={genDesc}
                onChange={e => setGenDesc(e.target.value)}
                disabled={generating}
                style={{ resize:'none' }}
              />
            </div>

            {genError && (
              <div style={{ background:'#fdf0f0', border:'1px solid #f5c6cb', borderRadius:10, padding:'11px 14px', marginBottom:16, color:'#721c24', fontSize:13, lineHeight:1.5 }}>
                ⚠ {genError}
              </div>
            )}

            {list.length > 0 && (
              <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:10, padding:'9px 14px', marginBottom:16, color:'#92400e', fontSize:12 }}>
                New tasks will be added to your existing {list.length} task{list.length!==1?'s':''}.
              </div>
            )}

            <button
              onClick={generateChecklist}
              disabled={generating}
              className="ai-btn"
              style={{ width:'100%', justifyContent:'center', padding:'14px', fontSize:14, borderRadius:12, opacity:generating?0.8:1 }}>
              {generating
                ? <><span className="spin" style={{ width:16, height:16 }}><Loader size={16}/></span> Building your checklist…</>
                : <><SparkleIcon /> Generate My Checklist</>}
            </button>
          </div>
        </div>
      )}

      {/* ══ ADD TASK MODAL ══ */}
      {showAddModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAddModal(false)}>
          <div className="modal-sheet">
            <button onClick={() => setShowAddModal(false)} style={{ position:'absolute', top:16, right:16, background:'none', border:'none', color:'#9b7a88', cursor:'pointer', fontSize:24, lineHeight:1 }}>×</button>
            <div className="modal-title">Add Task</div>
            <div style={{ marginBottom:16 }}>
              <label className="input-label">Task</label>
              <input className="input-field" placeholder="e.g. Book the florist" value={form.text}
                onChange={e => setForm(p => ({ ...p, text: e.target.value }))}
                onKeyDown={e => e.key==='Enter' && addTask()} autoFocus />
            </div>
            <div style={{ marginBottom:26 }}>
              <label className="input-label">Planning Phase</label>
              <select className="input-field" value={form.phase} onChange={e => setForm(p => ({ ...p, phase: e.target.value }))}>
                {phases.map(ph => <option key={ph}>{ph}</option>)}
              </select>
            </div>
            <button className="btn-primary" style={{ width:'100%' }} onClick={addTask}>Add Task</button>
          </div>
        </div>
      )}
    </div>
  );
}
