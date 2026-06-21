import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Phone, Mail, Search } from 'lucide-react';

const CATEGORIES = ['Florist','Photographer','Videographer','Caterer','DJ / Band','Venue','Wedding Planner','Hair & Makeup','Baker','Transport','Officiant','Other'];
const STATUS = { booked:{bg:'#d4edda',color:'#155724'}, inquiry:{bg:'#fff3cd',color:'#856404'}, considering:{bg:'#e2e3f3',color:'#383d6e'}, declined:{bg:'#f8d7da',color:'#721c24'} };

export default function Vendors() {
  const { activeEvent, vendors, setVendors, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name:'', category:CATEGORIES[0], contact:'', phone:'', status:'inquiry', notes:'', price:'' });

  if (!activeEvent) return <div className="page-content"><div className="card empty-state"><h3>No event selected</h3></div></div>;
  const list = vendors[activeEvent.id] || [];
  const filtered = list.filter(v => v.name.toLowerCase().includes(search.toLowerCase()) || v.category.toLowerCase().includes(search.toLowerCase()));

  function add() {
    if (!form.name.trim()) return;
    setVendors(p=>({...p,[activeEvent.id]:[...(p[activeEvent.id]||[]),{id:'v'+Date.now(),...form}]}));
    setForm({name:'',category:CATEGORIES[0],contact:'',phone:'',status:'inquiry',notes:'',price:''}); setShowModal(false); showToast('Vendor added ✦');
  }
  function updateStatus(id,status) { setVendors(p=>({...p,[activeEvent.id]:p[activeEvent.id].map(v=>v.id===id?{...v,status}:v)})); }
  function remove(id) { setVendors(p=>({...p,[activeEvent.id]:p[activeEvent.id].filter(v=>v.id!==id)})); showToast('Vendor removed'); }

  const booked = list.filter(v=>v.status==='booked').length;

  return (
    <div className="page-content" style={{ paddingBottom:80 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Vendors</h2>
          <p style={{ color:'#9b7a88', fontSize:13 }}>{list.length} vendors tracked · {booked} booked</p>
        </div>
        <button className="btn-primary" onClick={()=>setShowModal(true)} style={{ padding:'9px 20px', fontSize:12 }}>
          <Plus size={14}/> Add Vendor
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom:24 }}>
        {['booked','inquiry','considering','declined'].map(s=>(
          <div key={s} className="stat-card">
            <div className="stat-val">{list.filter(v=>v.status===s).length}</div>
            <div className="stat-lbl" style={{ textTransform:'capitalize' }}>{s}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ position:'relative', marginBottom:16, maxWidth:400 }}>
        <Search size={15} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#9b7a88' }}/>
        <input className="input-field" placeholder="Search vendors…" value={search} onChange={e=>setSearch(e.target.value)} style={{ paddingLeft:36 }}/>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize:40 }}>🏪</div>
          <h3>{search?'No results':'No vendors yet'}</h3>
          <p>{search?'Try a different search':'Add your florist, photographer, caterer and more.'}</p>
          {!search && <button className="btn-primary" style={{ marginTop:16 }} onClick={()=>setShowModal(true)}><Plus size={14}/> Add Vendor</button>}
        </div>
      ) : (
        <div className="card" style={{ overflow:'hidden' }}>
        <div style={{overflowX:'auto'}}>
          <table className="data-table" style={{minWidth:640}}>
            <thead><tr><th>Vendor</th><th>Category</th><th>Email</th><th>Phone</th><th>Price</th><th>Status</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {filtered.map(v=>(
                <tr key={v.id}>
                  <td style={{ fontWeight:600 }}>{v.name}</td>
                  <td><span className="tag">{v.category}</span></td>
                  <td>{v.contact?<a href={`mailto:${v.contact}`} style={{ color:'#A4547A', display:'flex', alignItems:'center', gap:4, fontSize:13 }}><Mail size={12}/>{v.contact}</a>:'—'}</td>
                  <td>{v.phone?<a href={`tel:${v.phone}`} style={{ color:'#A4547A', display:'flex', alignItems:'center', gap:4, fontSize:13 }}><Phone size={12}/>{v.phone}</a>:'—'}</td>
                  <td style={{ color:'#9b7a88' }}>{v.price?`$${Number(v.price).toLocaleString()}`:'—'}</td>
                  <td>
                    <select value={v.status} onChange={e=>updateStatus(v.id,e.target.value)}
                      style={{ fontSize:11, padding:'4px 10px', borderRadius:20, border:'none', fontWeight:600, cursor:'pointer', fontFamily:"'Montserrat', sans-serif", ...STATUS[v.status] }}>
                      <option value="inquiry">Inquiry</option><option value="considering">Considering</option><option value="booked">Booked</option><option value="declined">Declined</option>
                    </select>
                  </td>
                  <td style={{ color:'#9b7a88', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:12 }}>{v.notes||'—'}</td>
                  <td><button onClick={()=>remove(v.id)} style={{ background:'none', border:'none', color:'#E8B7C6', cursor:'pointer' }}><Trash2 size={14}/></button></td>
                </tr>
              ))}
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
            <div className="modal-title">Add Vendor</div>
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:24 }}>
              <div><label className="input-label">Business Name *</label><input className="input-field" placeholder="e.g. Bloom Florals" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} autoFocus/></div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div><label className="input-label">Category</label>
                  <select className="input-field" value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className="input-label">Status</label>
                  <select className="input-field" value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))}>
                    <option value="inquiry">Inquiry</option><option value="considering">Considering</option><option value="booked">Booked</option>
                  </select>
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div><label className="input-label">Email</label><input className="input-field" type="email" value={form.contact} onChange={e=>setForm(p=>({...p,contact:e.target.value}))}/></div>
                <div><label className="input-label">Phone</label><input className="input-field" type="tel" value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))}/></div>
              </div>
              <div><label className="input-label">Price ($)</label><input className="input-field" type="number" value={form.price} onChange={e=>setForm(p=>({...p,price:e.target.value}))}/></div>
              <div><label className="input-label">Notes</label><textarea className="input-field" rows={3} value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} style={{ resize:'none' }}/></div>
            </div>
            <button className="btn-primary" style={{ width:'100%' }} onClick={add}>Add Vendor</button>
          </div>
        </div>
      )}
    </div>
  );
}
