import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2 } from 'lucide-react';

const CATEGORIES = ['Venue','Catering','Photography','Florals','Music / DJ','Attire','Invitations','Decor','Cake','Transport','Honeymoon','Miscellaneous'];

export default function Budget() {
  const { activeEvent, budgets, setBudgets, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category:CATEGORIES[0], budgeted:'', spent:'' });

  if (!activeEvent) return <div className="page-content"><div className="card empty-state"><h3>No event selected</h3></div></div>;
  const list = budgets[activeEvent.id] || [];

  const totalBudgeted = list.reduce((s,b)=>s+Number(b.budgeted),0);
  const totalSpent    = list.reduce((s,b)=>s+Number(b.spent),0);
  const remaining     = totalBudgeted - totalSpent;
  const pct           = totalBudgeted ? Math.round(totalSpent/totalBudgeted*100) : 0;

  function add() {
    if (!form.budgeted) return;
    setBudgets(p=>({...p,[activeEvent.id]:[...(p[activeEvent.id]||[]),{id:'b'+Date.now(),category:form.category,budgeted:Number(form.budgeted),spent:Number(form.spent||0)}]}));
    setForm({category:CATEGORIES[0],budgeted:'',spent:''}); setShowModal(false); showToast('Budget item added ✦');
  }
  function updateSpent(id,val) { setBudgets(p=>({...p,[activeEvent.id]:p[activeEvent.id].map(b=>b.id===id?{...b,spent:Number(val)||0}:b)})); }
  function remove(id) { setBudgets(p=>({...p,[activeEvent.id]:p[activeEvent.id].filter(b=>b.id!==id)})); showToast('Removed'); }

  return (
    <div className="page-content" style={{ paddingBottom:80 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Budget Tracker</h2>
          <p style={{ color:'#9b7a88', fontSize:13 }}>Every penny, beautifully tracked.</p>
        </div>
        <button className="btn-primary" onClick={()=>setShowModal(true)} style={{ padding:'9px 20px', fontSize:12 }}>
          <Plus size={14}/> Add Category
        </button>
      </div>

      {/* Summary cards */}
      <div className="stats-grid" style={{ marginBottom:28 }}>
        {[
          { label:'Total Budget', val:`$${totalBudgeted.toLocaleString()}`, sub:'across all categories', color:'#2d1a24' },
          { label:'Total Spent', val:`$${totalSpent.toLocaleString()}`, sub:`${pct}% of budget used`, color:'#A4547A' },
          { label:'Remaining', val:`$${Math.abs(remaining).toLocaleString()}`, sub:remaining<0?'Over budget!':'Still available', color:remaining<0?'#c0392b':'#4a7c6f' },
          { label:'Categories', val:list.length, sub:'budget items tracked', color:'#2d1a24' },
        ].map(s=>(
          <div key={s.label} className="stat-card">
            <div style={{ fontFamily:"'Playfair Display', serif", fontSize:30, color:s.color, marginBottom:4 }}>{s.val}</div>
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Overall bar */}
      <div className="card" style={{ padding:'20px 24px', marginBottom:24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
          <span style={{ fontSize:14, fontWeight:600 }}>Budget Used</span>
          <span style={{ fontSize:14, color:pct>90?'#c0392b':'#9b7a88' }}>{pct}%</span>
        </div>
        <div className="progress-bar-track" style={{ height:10 }}>
          <div className="progress-bar-fill" style={{ width:Math.min(pct,100)+'%', background:pct>90?'#c0392b':undefined }} />
        </div>
      </div>

      {/* Table */}
      {list.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize:48 }}>💰</div>
          <h3>No budget categories yet</h3>
          <p>Add your first category to start tracking spending.</p>
          <button className="btn-primary" style={{ marginTop:16 }} onClick={()=>setShowModal(true)}><Plus size={14}/> Add Category</button>
        </div>
      ) : (
        <div className="card" style={{ overflow:'hidden' }}>
          <div style={{overflowX:'auto'}}>
          <table className="data-table" style={{minWidth:520}}>
            <thead>
              <tr><th>Category</th><th>Budgeted</th><th>Spent</th><th>Remaining</th><th>Progress</th><th></th></tr>
            </thead>
            <tbody>
              {list.map(item=>{
                const rem = item.budgeted - item.spent;
                const p   = item.budgeted ? Math.min(Math.round(item.spent/item.budgeted*100),100) : 0;
                return (
                  <tr key={item.id}>
                    <td style={{ fontWeight:600 }}>{item.category}</td>
                    <td>${Number(item.budgeted).toLocaleString()}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        $<input type="number" value={item.spent} onChange={e=>updateSpent(item.id,e.target.value)}
                          style={{ width:90, border:'1.5px solid #f0dce4', borderRadius:6, padding:'5px 8px', fontSize:13, fontWeight:600, color:item.spent>item.budgeted?'#c0392b':'#2d1a24', outline:'none', fontFamily:"'Montserrat', sans-serif" }} />
                        {item.spent > item.budgeted && <span style={{ fontSize:11, color:'#c0392b', fontWeight:600, whiteSpace:'nowrap' }}>Over!</span>}
                      </div>
                    </td>
                    <td style={{ color:rem<0?'#c0392b':'#4a7c6f', fontWeight:600 }}>${Math.abs(rem).toLocaleString()}{rem<0?' over':''}</td>
                    <td style={{ minWidth:120 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div className="progress-bar-track" style={{ flex:1 }}>
                          <div className="progress-bar-fill" style={{ width:p+'%', background:item.spent>item.budgeted?'#c0392b':undefined }} />
                        </div>
                        <span style={{ fontSize:11, color:'#9b7a88', whiteSpace:'nowrap' }}>{p}%</span>
                      </div>
                    </td>
                    <td><button onClick={()=>remove(item.id)} style={{ background:'none', border:'none', color:'#E8B7C6', cursor:'pointer' }}><Trash2 size={14}/></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      <button className="fab" onClick={()=>setShowModal(true)}><Plus size={22}/></button>

      {showModal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className="modal-sheet">
            <button onClick={()=>setShowModal(false)} style={{ position:'absolute', top:20, right:20, background:'none', border:'none', color:'#9b7a88', cursor:'pointer', fontSize:22 }}>×</button>
            <div className="modal-title">Add Budget Category</div>
            <div style={{ marginBottom:16 }}>
              <label className="input-label">Category</label>
              <select className="input-field" value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))}>
                {CATEGORIES.map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:24 }}>
              <div><label className="input-label">Budgeted ($)</label><input className="input-field" type="number" placeholder="0" value={form.budgeted} onChange={e=>setForm(p=>({...p,budgeted:e.target.value}))}/></div>
              <div><label className="input-label">Already Spent ($)</label><input className="input-field" type="number" placeholder="0" value={form.spent} onChange={e=>setForm(p=>({...p,spent:e.target.value}))}/></div>
            </div>
            <button className="btn-primary" style={{ width:'100%' }} onClick={add}>Add Category</button>
          </div>
        </div>
      )}
    </div>
  );
}
