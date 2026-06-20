import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, CheckCircle2, Filter } from 'lucide-react';

const DEFAULT_PHASES = ['12-9 Months Before','8-6 Months Before','5-3 Months Before','2-1 Months Before','Final Month'];

export default function Checklist() {
  const { activeEvent, checklists, setChecklists, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ text: '', phase: DEFAULT_PHASES[0] });
  const [filter, setFilter] = useState('all');

  if (!activeEvent) return <div className="page-content"><div className="card empty-state"><h3>No event selected</h3></div></div>;

  const list = checklists[activeEvent.id] || [];
  const displayed = filter === 'done' ? list.filter(t=>t.done) : filter === 'todo' ? list.filter(t=>!t.done) : list;
  const done = list.filter(t=>t.done).length;
  const pct  = list.length ? Math.round(done/list.length*100) : 0;
  const phases = [...new Set([...DEFAULT_PHASES, ...list.map(t=>t.phase)])];

  function toggle(id) { setChecklists(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].map(t => t.id===id ? {...t,done:!t.done} : t) })); }
  function remove(id) { setChecklists(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].filter(t=>t.id!==id) })); showToast('Task removed'); }
  function add() {
    if (!form.text.trim()) return;
    setChecklists(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id]||[]), { id:'c'+Date.now(), text:form.text.trim(), phase:form.phase, done:false }] }));
    setForm({ text:'', phase:DEFAULT_PHASES[0] }); setShowModal(false); showToast('Task added ✦');
  }

  return (
    <div className="page-content" style={{ paddingBottom: 80 }}>
      {/* Header row */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Planning Checklist</h2>
          <p style={{ color:'#9b7a88', fontSize:13 }}>{done} of {list.length} tasks complete · {pct}% done</p>
        </div>
        <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
          <div style={{ display:'flex', gap:6 }}>
            {['all','todo','done'].map(f => (
              <button key={f} onClick={()=>setFilter(f)} style={{ padding:'7px 16px', borderRadius:20, border:'1.5px solid', borderColor:filter===f?'#A4547A':'#f0dce4', background:filter===f?'#A4547A':'transparent', color:filter===f?'#fff':'#9b7a88', fontSize:12, fontWeight:600, cursor:'pointer', textTransform:'capitalize', fontFamily:"'Montserrat', sans-serif" }}>
                {f === 'all' ? 'All' : f === 'todo' ? 'To Do' : 'Done'}
              </button>
            ))}
          </div>
          <button className="btn-primary" onClick={()=>setShowModal(true)} style={{ padding:'9px 20px', fontSize:12 }}>
            <Plus size={14} /> Add Task
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card" style={{ padding:'20px 24px', marginBottom:24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <span style={{ fontSize:14, fontWeight:600 }}>Overall Progress</span>
          <span style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontWeight:700 }}>{pct}%</span>
        </div>
        <div className="progress-bar-track" style={{ height:10 }}>
          <div className="progress-bar-fill" style={{ width:pct+'%' }} />
        </div>
      </div>

      {/* Phases */}
      {phases.map(phase => {
        const tasks = displayed.filter(t => t.phase === phase);
        if (!tasks.length) return null;
        const pdone = tasks.filter(t=>t.done).length;
        return (
          <div key={phase} className="card" style={{ marginBottom:16, overflow:'hidden' }}>
            <div style={{ padding:'14px 20px', borderBottom:'1px solid #f0dce4', display:'flex', justifyContent:'space-between', alignItems:'center', background:'#fdf8fa' }}>
              <span style={{ fontSize:13, fontWeight:700, color:'#A4547A', letterSpacing:0.5 }}>{phase}</span>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <span style={{ fontSize:12, color:'#9b7a88' }}>{pdone}/{tasks.length}</span>
                <div className="progress-bar-track" style={{ width:80 }}>
                  <div className="progress-bar-fill" style={{ width:(tasks.length?pdone/tasks.length*100:0)+'%' }} />
                </div>
              </div>
            </div>
            <table className="data-table">
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id} style={{ opacity: task.done ? 0.6 : 1 }}>
                    <td style={{ width:44, paddingRight:0 }}>
                      <button onClick={()=>toggle(task.id)} style={{ background:'none', border:'none', color:task.done?'#A4547A':'#E8B7C6', cursor:'pointer', display:'flex' }}>
                        <CheckCircle2 size={22} fill={task.done?'#A4547A':'none'} />
                      </button>
                    </td>
                    <td style={{ fontSize:14, color:task.done?'#9b7a88':'#2d1a24', textDecoration:task.done?'line-through':'none' }}>{task.text}</td>
                    <td style={{ width:40, textAlign:'right' }}>
                      <button onClick={()=>remove(task.id)} style={{ background:'none', border:'none', color:'#E8B7C6', cursor:'pointer' }}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}

      {list.length === 0 && (
        <div className="card empty-state">
          <CheckCircle2 size={40} />
          <h3>No tasks yet</h3>
          <p>Add planning tasks to get organised.</p>
          <button className="btn-primary" style={{ marginTop:16 }} onClick={()=>setShowModal(true)}><Plus size={14}/> Add First Task</button>
        </div>
      )}

      <button className="fab" onClick={()=>setShowModal(true)}><Plus size={22}/></button>

      {showModal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className="modal-sheet">
            <button onClick={()=>setShowModal(false)} style={{ position:'absolute', top:20, right:20, background:'none', border:'none', color:'#9b7a88', cursor:'pointer', fontSize:22 }}>×</button>
            <div className="modal-title">Add Task</div>
            <div style={{ marginBottom:16 }}>
              <label className="input-label">Task</label>
              <input className="input-field" placeholder="e.g. Book the florist" value={form.text} onChange={e=>setForm(p=>({...p,text:e.target.value}))} onKeyDown={e=>e.key==='Enter'&&add()} autoFocus />
            </div>
            <div style={{ marginBottom:24 }}>
              <label className="input-label">Planning Phase</label>
              <select className="input-field" value={form.phase} onChange={e=>setForm(p=>({...p,phase:e.target.value}))}>
                {phases.map(ph=><option key={ph}>{ph}</option>)}
              </select>
            </div>
            <button className="btn-primary" style={{ width:'100%' }} onClick={add}>Add Task</button>
          </div>
        </div>
      )}
    </div>
  );
}
