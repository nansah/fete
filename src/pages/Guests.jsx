import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Search } from 'lucide-react';

const RSVP = { confirmed:{bg:'#d4edda',color:'#155724'}, pending:{bg:'#fff3cd',color:'#856404'}, declined:{bg:'#f8d7da',color:'#721c24'} };

export default function Guests() {
  const { activeEvent, guests, setGuests, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ name:'', email:'', rsvp:'pending', plusOne:false, dietary:'', table:'' });

  if (!activeEvent) return <div className="page-content"><div className="card empty-state"><h3>No event selected</h3></div></div>;
  const list = guests[activeEvent.id] || [];
  const filtered = list.filter(g => {
    const ms = g.name.toLowerCase().includes(search.toLowerCase()) || g.email?.toLowerCase().includes(search.toLowerCase());
    const mf = filter==='all' || g.rsvp===filter;
    return ms && mf;
  });

  const counts = { confirmed:list.filter(g=>g.rsvp==='confirmed').length, pending:list.filter(g=>g.rsvp==='pending').length, declined:list.filter(g=>g.rsvp==='declined').length };
  const plusOnes = list.filter(g=>g.rsvp==='confirmed'&&g.plusOne).length;

  function add() {
    if (!form.name.trim()) return;
    setGuests(p=>({...p,[activeEvent.id]:[...(p[activeEvent.id]||[]),{id:'g'+Date.now(),...form,table:form.table?Number(form.table):null}]}));
    setForm({name:'',email:'',rsvp:'pending',plusOne:false,dietary:'',table:''}); setShowModal(false); showToast('Guest added ✦');
  }
  function updateRsvp(id,rsvp) { setGuests(p=>({...p,[activeEvent.id]:p[activeEvent.id].map(g=>g.id===id?{...g,rsvp}:g)})); }
  function remove(id) { setGuests(p=>({...p,[activeEvent.id]:p[activeEvent.id].filter(g=>g.id!==id)})); showToast('Guest removed'); }

  return (
    <div className="page-content" style={{ paddingBottom:80 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Guest List</h2>
          <p style={{ color:'#9b7a88', fontSize:13 }}>{list.length} guests · {counts.confirmed + plusOnes} attending</p>
        </div>
        <button className="btn-primary" onClick={()=>setShowModal(true)} style={{ padding:'9px 20px', fontSize:12 }}>
          <Plus size={14}/> Add Guest
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom:24 }}>
        {[
          { label:'Total Invited', val:list.length, sub:'on the list' },
          { label:'Confirmed', val:counts.confirmed + plusOnes, sub:`${plusOnes} with +1s` },
          { label:'Pending', val:counts.pending, sub:'awaiting reply' },
          { label:'Declined', val:counts.declined, sub:'unable to attend' },
        ].map(s=>(
          <div key={s.label} className="stat-card">
            <div className="stat-val">{s.val}</div>
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <Search size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#9b7a88' }}/>
          <input className="input-field" placeholder="Search by name or email…" value={search} onChange={e=>setSearch(e.target.value)} style={{ paddingLeft:36 }}/>
        </div>
        <div style={{ display:'flex', gap:6 }}>
          {['all','confirmed','pending','declined'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{ padding:'7px 16px', borderRadius:20, border:'1.5px solid', borderColor:filter===f?'#A4547A':'#f0dce4', background:filter===f?'#A4547A':'transparent', color:filter===f?'#fff':'#9b7a88', fontSize:12, fontWeight:600, cursor:'pointer', textTransform:'capitalize', fontFamily:"'Montserrat', sans-serif" }}>
              {f==='all'?'All guests':f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize:40 }}>👥</div>
          <h3>{search?'No results':'No guests yet'}</h3>
          <p>{search?'Try a different search':'Add your first guest to get started.'}</p>
          {!search && <button className="btn-primary" style={{ marginTop:16 }} onClick={()=>setShowModal(true)}><Plus size={14}/> Add Guest</button>}
        </div>
      ) : (
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{overflowX:'auto'}}><table className="data-table" style={{minWidth:580}}>
            <thead><tr><th>Name</th><th>Email</th><th>RSVP</th><th>Dietary</th><th>Table</th><th>+1</th><th></th></tr></thead>
            <tbody>
              {filtered.map(g=>(
                <tr key={g.id}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#A4547A,#E8B7C6)', color:'#fff', fontWeight:700, fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontFamily:"'Playfair Display', serif" }}>{g.name.charAt(0)}</div>
                      <span style={{ fontWeight:600 }}>{g.name}</span>
                    </div>
                  </td>
                  <td style={{ color:'#9b7a88' }}>{g.email||'—'}</td>
                  <td>
                    <select value={g.rsvp} onChange={e=>updateRsvp(g.id,e.target.value)}
                      style={{ fontSize:11, padding:'4px 10px', borderRadius:20, border:'none', fontWeight:600, cursor:'pointer', fontFamily:"'Montserrat', sans-serif", ...RSVP[g.rsvp] }}>
                      <option value="confirmed">Confirmed</option>
                      <option value="pending">Pending</option>
                      <option value="declined">Declined</option>
                    </select>
                  </td>
                  <td style={{ color:'#9b7a88' }}>{g.dietary||'—'}</td>
                  <td style={{ color:'#9b7a88' }}>{g.table||'—'}</td>
                  <td>{g.plusOne?<span style={{ color:'#A4547A', fontSize:13 }}>✦ +1</span>:'—'}</td>
                  <td><button onClick={()=>remove(g.id)} style={{ background:'none', border:'none', color:'#E8B7C6', cursor:'pointer' }}><Trash2 size={14}/></button></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      )}

      <button className="fab" onClick={()=>setShowModal(true)}><Plus size={22}/></button>

      {showModal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className="modal-sheet">
            <button onClick={()=>setShowModal(false)} style={{ position:'absolute', top:20, right:20, background:'none', border:'none', color:'#9b7a88', cursor:'pointer', fontSize:22 }}>×</button>
            <div className="modal-title">Add Guest</div>
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:24 }}>
              <div><label className="input-label">Full Name *</label><input className="input-field" placeholder="e.g. Emma Johnson" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} autoFocus/></div>
              <div><label className="input-label">Email</label><input className="input-field" type="email" placeholder="email@example.com" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))}/></div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div><label className="input-label">RSVP Status</label>
                  <select className="input-field" value={form.rsvp} onChange={e=>setForm(p=>({...p,rsvp:e.target.value}))}>
                    <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="declined">Declined</option>
                  </select>
                </div>
                <div><label className="input-label">Table #</label><input className="input-field" type="number" placeholder="1" value={form.table} onChange={e=>setForm(p=>({...p,table:e.target.value}))}/></div>
              </div>
              <div><label className="input-label">Dietary Requirements</label><input className="input-field" placeholder="e.g. Vegetarian, Gluten-free" value={form.dietary} onChange={e=>setForm(p=>({...p,dietary:e.target.value}))}/></div>
              <label style={{ display:'flex', alignItems:'center', gap:10, fontSize:13, color:'#2d1a24', cursor:'pointer' }}>
                <input type="checkbox" checked={form.plusOne} onChange={e=>setForm(p=>({...p,plusOne:e.target.checked}))}/>
                Bringing a +1
              </label>
            </div>
            <button className="btn-primary" style={{ width:'100%' }} onClick={add}>Add Guest</button>
          </div>
        </div>
      )}
    </div>
  );
}
