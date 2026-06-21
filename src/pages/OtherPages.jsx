import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Bell, BellOff, ChevronRight, Heart, Settings } from 'lucide-react';

// ── INSPIRATION ──
export function Inspiration() {
  const { activeEvent, inspiration, setInspiration, showToast } = useApp();
  const fileRef = useRef();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ caption:'', tag:'Florals', url:'' });
  const TAGS = ['Florals','Venue','Attire','Table Setting','Cake','Lighting','Color Palette','Hair & Makeup','Other'];

  if (!activeEvent) return <div className="page-content"><div className="card empty-state"><h3>No event selected</h3></div></div>;
  const board = inspiration[activeEvent.id] || [];

  function handleFile(files) {
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = e => setInspiration(p=>({...p,[activeEvent.id]:[...(p[activeEvent.id]||[]),{id:'i'+Date.now()+Math.random(),src:e.target.result,caption:file.name.replace(/\.[^.]+$/,''),tag:'Upload',type:'upload'}]}));
      reader.readAsDataURL(file);
    });
    showToast('Photos added to board ✦');
  }
  function addUrl() {
    if (!form.url.trim()) return;
    setInspiration(p=>({...p,[activeEvent.id]:[...(p[activeEvent.id]||[]),{id:'i'+Date.now(),src:form.url,caption:form.caption,tag:form.tag,type:'url'}]}));
    setForm({caption:'',tag:'Florals',url:''}); setShowModal(false); showToast('Inspiration added ✦');
  }
  function remove(id) { setInspiration(p=>({...p,[activeEvent.id]:p[activeEvent.id].filter(i=>i.id!==id)})); }

  const tags = [...new Set(board.map(i=>i.tag))];

  return (
    <div className="page-content" style={{ paddingBottom:80 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Inspiration Board</h2>
          <p style={{ color:'#9b7a88', fontSize:13 }}>Curate your dream aesthetic. {board.length} photos pinned.</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={()=>fileRef.current?.click()} className="btn-ghost" style={{ padding:'9px 18px', fontSize:12 }}>📸 Upload Photos</button>
          <button onClick={()=>setShowModal(true)} className="btn-primary" style={{ padding:'9px 18px', fontSize:12 }}><Plus size={14}/> Add URL</button>
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple onChange={e=>handleFile(e.target.files)} style={{ display:'none' }}/>

      {board.length === 0 && (
        <div className="card empty-state">
          <Heart size={40}/>
          <h3>Your board is empty</h3>
          <p>Upload photos or paste image URLs to build your vision board.</p>
        </div>
      )}

      {tags.map(tag=>(
        <div key={tag} style={{ marginBottom:32 }}>
          <div style={{ fontSize:12, fontWeight:700, letterSpacing:1.5, textTransform:'uppercase', color:'#9b7a88', marginBottom:14, display:'flex', alignItems:'center', gap:10 }}>
            {tag} <span style={{ background:'#F7E7EB', color:'#A4547A', padding:'2px 8px', borderRadius:10, fontSize:11 }}>{board.filter(i=>i.tag===tag).length}</span>
          </div>
          <div className="inspo-grid" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:14 }}>
            {board.filter(i=>i.tag===tag).map(item=>(
              <div key={item.id} style={{ position:'relative', borderRadius:12, overflow:'hidden', background:'#f0dce4', aspectRatio:'1', boxShadow:'0 2px 12px rgba(164,84,122,0.12)', transition:'transform 0.2s' }}
                onMouseEnter={e=>e.currentTarget.style.transform='scale(1.02)'}
                onMouseLeave={e=>e.currentTarget.style.transform=''}>
                <img src={item.src} alt={item.caption} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} onError={e=>e.target.style.display='none'}/>
                <div style={{ position:'absolute', bottom:0, left:0, right:0, background:'linear-gradient(transparent,rgba(45,26,36,0.75))', padding:'28px 12px 12px' }}>
                  <div style={{ fontSize:13, color:'#fff', fontWeight:600 }}>{item.caption}</div>
                </div>
                <button onClick={()=>remove(item.id)} style={{ position:'absolute', top:8, right:8, background:'rgba(45,26,36,0.65)', border:'none', borderRadius:'50%', width:28, height:28, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', opacity:0, transition:'opacity 0.2s' }}
                  onMouseEnter={e=>e.currentTarget.style.opacity='1'}
                  onMouseLeave={e=>e.currentTarget.style.opacity='0'}>
                  <Trash2 size={13}/>
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      <button className="fab" onClick={()=>setShowModal(true)}><Plus size={22}/></button>

      {showModal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className="modal-sheet">
            <button onClick={()=>setShowModal(false)} style={{ position:'absolute', top:20, right:20, background:'none', border:'none', color:'#9b7a88', cursor:'pointer', fontSize:22 }}>×</button>
            <div className="modal-title">Add Inspiration</div>
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:24 }}>
              <div><label className="input-label">Image URL</label><input className="input-field" placeholder="https://…" value={form.url} onChange={e=>setForm(p=>({...p,url:e.target.value}))}/></div>
              <div><label className="input-label">Caption</label><input className="input-field" placeholder="e.g. Garden peonies in blush" value={form.caption} onChange={e=>setForm(p=>({...p,caption:e.target.value}))}/></div>
              <div><label className="input-label">Category</label>
                <select className="input-field" value={form.tag} onChange={e=>setForm(p=>({...p,tag:e.target.value}))}>
                  {TAGS.map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <button className="btn-primary" style={{ width:'100%' }} onClick={addUrl}>Add to Board</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── NOTES ──
export function Notes() {
  const { activeEvent, eventNotes, setEventNotes, showToast } = useApp();
  if (!activeEvent) return <div className="page-content"><div className="card empty-state"><h3>No event selected</h3></div></div>;
  const note = eventNotes[activeEvent.id] || '';
  return (
    <div className="page-content">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Event Notes</h2>
          <p style={{ color:'#9b7a88', fontSize:13 }}>Capture every detail, thought, and idea. · {note.length} characters · auto-saved</p>
        </div>
        <button onClick={()=>{navigator.clipboard?.writeText(note);showToast('Copied!');}} className="btn-ghost" style={{ padding:'9px 18px', fontSize:12 }}>Copy All</button>
      </div>
      <div className="card" style={{ padding:28 }}>
        <textarea value={note} onChange={e=>setEventNotes(p=>({...p,[activeEvent.id]:e.target.value}))}
          placeholder={`Notes for ${activeEvent.name}…\n\nUse this space for anything — vendor contacts, ceremony ideas, seating plans, timelines, special moments to remember, or personal reflections.`}
          className="notes-textarea" style={{ width:'100%', minHeight:520, border:'none', outline:'none', fontSize:15, lineHeight:1.9, color:'#2d1a24', fontFamily:"'Montserrat', sans-serif", resize:'none', background:'transparent' }}/>
      </div>
    </div>
  );
}

// ── NOTIFICATIONS ──
export function Notifications() {
  const { notifications, setNotifications, showToast } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ text:'', date:'' });
  const unread = notifications.filter(n=>!n.read).length;

  function markRead(id) { setNotifications(p=>p.map(n=>n.id===id?{...n,read:true}:n)); }
  function markAll() { setNotifications(p=>p.map(n=>({...n,read:true}))); showToast('All marked as read'); }
  function remove(id) { setNotifications(p=>p.filter(n=>n.id!==id)); }
  function add() {
    if (!form.text.trim()) return;
    setNotifications(p=>[{id:'n'+Date.now(),text:form.text,date:form.date,read:false,time:Date.now()},...p]);
    setForm({text:'',date:''}); setShowAdd(false); showToast('Reminder added ✦');
  }

  return (
    <div className="page-content" style={{ paddingBottom:80 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:4 }}>Reminders</h2>
          <p style={{ color:'#9b7a88', fontSize:13 }}>{unread} unread · {notifications.length} total</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          {unread>0 && <button onClick={markAll} className="btn-ghost" style={{ padding:'9px 18px', fontSize:12 }}>Mark all read</button>}
          <button onClick={()=>setShowAdd(true)} className="btn-primary" style={{ padding:'9px 20px', fontSize:12 }}><Plus size={14}/> Add Reminder</button>
        </div>
      </div>

      {notifications.length===0 && <div className="card empty-state"><Bell size={40}/><h3>No reminders</h3><p>Add reminders to keep on track with your planning.</p></div>}

      <div style={{ display:'flex', flexDirection:'column', gap:10, maxWidth:720 }}>
        {notifications.map(n=>(
          <div key={n.id} className="card" style={{ padding:'18px 20px', display:'flex', alignItems:'flex-start', gap:14, borderLeft:n.read?'1px solid #f0dce4':'4px solid #A4547A', cursor:!n.read?'pointer':'default' }} onClick={()=>!n.read&&markRead(n.id)}>
            <div style={{ color:n.read?'#9b7a88':'#A4547A', marginTop:1 }}>{n.read?<BellOff size={18}/>:<Bell size={18}/>}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:15, color:n.read?'#9b7a88':'#2d1a24', fontWeight:n.read?400:600, marginBottom:4 }}>{n.text}</div>
              {n.date && <div style={{ fontSize:12, color:'#A4547A', marginBottom:2 }}>📅 {new Date(n.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</div>}
              <div style={{ fontSize:11, color:'#9b7a88' }}>{new Date(n.time).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</div>
            </div>
            {!n.read && <span style={{ fontSize:11, background:'#A4547A', color:'#fff', padding:'3px 9px', borderRadius:20, fontWeight:600, whiteSpace:'nowrap' }}>New</span>}
            <button onClick={e=>{e.stopPropagation();remove(n.id);}} style={{ background:'none', border:'none', color:'#E8B7C6', cursor:'pointer', flexShrink:0 }}><Trash2 size={14}/></button>
          </div>
        ))}
      </div>

      <button className="fab" onClick={()=>setShowAdd(true)}><Plus size={22}/></button>
      {showAdd && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div className="modal-sheet">
            <button onClick={()=>setShowAdd(false)} style={{ position:'absolute', top:20, right:20, background:'none', border:'none', color:'#9b7a88', cursor:'pointer', fontSize:22 }}>×</button>
            <div className="modal-title">Add Reminder</div>
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:24 }}>
              <div><label className="input-label">Reminder</label><input className="input-field" placeholder="e.g. Call the caterer to confirm menu" value={form.text} onChange={e=>setForm(p=>({...p,text:e.target.value}))} autoFocus/></div>
              <div><label className="input-label">Date (optional)</label><input className="input-field" type="date" value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value}))}/></div>
            </div>
            <button className="btn-primary" style={{ width:'100%' }} onClick={add}>Add Reminder</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── PROFILE ──
export function Profile({ setPage }) {
  const { user, setUser, events, showToast } = useApp();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name:user?.name||'', email:user?.email||'' });

  function save() { setUser(p=>({...p,...form})); setEditing(false); showToast('Profile updated ✦'); }

  return (
    <div className="page-content">
      <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:24 }}>Profile</h2>
      <div className="two-col" style={{ alignItems:'start', marginTop:0 }}>
        <div>
          <div className="card" style={{ padding:28, marginBottom:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:24 }}>
              <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#A4547A,#E8B7C6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, color:'#fff', fontWeight:700, fontFamily:"'Playfair Display', serif", flexShrink:0 }}>{(user?.name||'F').charAt(0)}</div>
              <div>
                <div style={{ fontFamily:"'Playfair Display', serif", fontSize:22, color:'#A4547A', fontStyle:'italic' }}>{user?.name||'Your Name'}</div>
                <div style={{ color:'#9b7a88', fontSize:13, marginTop:2 }}>{user?.email||'your@email.com'}</div>
                <div style={{ fontSize:12, color:'#9b7a88', marginTop:2 }}>{events.length} event{events.length!==1?'s':''} planned</div>
              </div>
            </div>
            {!editing ? (
              <button className="btn-ghost" onClick={()=>setEditing(true)} style={{ fontSize:12 }}>Edit Profile</button>
            ) : (
              <div>
                <div style={{ marginBottom:12 }}><label className="input-label">Name</label><input className="input-field" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}/></div>
                <div style={{ marginBottom:16 }}><label className="input-label">Email</label><input className="input-field" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))}/></div>
                <div style={{ display:'flex', gap:10 }}>
                  <button className="btn-ghost" onClick={()=>setEditing(false)} style={{ flex:1, fontSize:12 }}>Cancel</button>
                  <button className="btn-primary" onClick={save} style={{ flex:1, fontSize:12 }}>Save Changes</button>
                </div>
              </div>
            )}
          </div>
          <div style={{ textAlign:'center', padding:'16px 0' }}>
            <p style={{ fontFamily:"'Playfair Display', serif", fontStyle:'italic', fontSize:14, color:'#E8B7C6' }}>Plan Beautifully. Celebrate Fully. ✦</p>
          </div>
        </div>
        <div className="card" style={{ padding:'4px 0' }}>
          {[
            { icon:'📅', label:'My Events', val:`${events.length} events`, page:'home' },
            { icon:'🔔', label:'Reminders', val:'Manage', page:'notifications' },
            { icon:'⚙️', label:'Settings', val:'', page:'settings' },
          ].map(item=>(
            <button key={item.page} onClick={()=>setPage(item.page)} style={{ width:'100%', display:'flex', alignItems:'center', gap:14, padding:'18px 22px', background:'none', border:'none', borderBottom:'1px solid #f0dce4', cursor:'pointer', textAlign:'left', transition:'background 0.15s', fontFamily:"'Montserrat', sans-serif" }}
              onMouseEnter={e=>e.currentTarget.style.background='#fdf8fa'}
              onMouseLeave={e=>e.currentTarget.style.background='none'}>
              <span style={{ fontSize:22 }}>{item.icon}</span>
              <span style={{ flex:1, fontSize:14, fontWeight:600, color:'#2d1a24' }}>{item.label}</span>
              <span style={{ fontSize:13, color:'#9b7a88' }}>{item.val}</span>
              <ChevronRight size={16} color="#9b7a88"/>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── SETTINGS ──
export function SettingsPage() {
  const { showToast } = useApp();
  const [notifOn, setNotifOn] = useState(true);

  function clearData() {
    if (window.confirm('This will reset all your data. Are you sure?')) { localStorage.clear(); window.location.reload(); }
  }

  return (
    <div className="page-content">
      <h2 style={{ fontFamily:"'Playfair Display', serif", fontSize:28, color:'#A4547A', fontStyle:'italic', marginBottom:24 }}>Settings</h2>
      <div style={{ maxWidth:600 }}>
        <div className="card" style={{ padding:0, marginBottom:20, overflow:'hidden' }}>
          <div style={{ padding:'14px 22px', background:'#fdf8fa', borderBottom:'1px solid #f0dce4', fontSize:11, fontWeight:700, letterSpacing:1.5, textTransform:'uppercase', color:'#9b7a88' }}>Preferences</div>
          <div style={{ padding:'18px 22px', borderBottom:'1px solid #f0dce4', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ fontSize:14, fontWeight:600, color:'#2d1a24' }}>Notifications</div>
              <div style={{ fontSize:12, color:'#9b7a88', marginTop:2 }}>Receive planning reminders and alerts</div>
            </div>
            <button onClick={()=>{setNotifOn(p=>!p);showToast(notifOn?'Notifications off':'Notifications on');}}
              style={{ width:46, height:26, borderRadius:13, background:notifOn?'#A4547A':'#E8B7C6', border:'none', cursor:'pointer', position:'relative', transition:'background 0.2s', flexShrink:0 }}>
              <div style={{ width:20, height:20, borderRadius:'50%', background:'#fff', position:'absolute', top:3, left:notifOn?23:3, transition:'left 0.2s', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }}/>
            </button>
          </div>
        </div>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div style={{ padding:'14px 22px', background:'#fdf8fa', borderBottom:'1px solid #f0dce4', fontSize:11, fontWeight:700, letterSpacing:1.5, textTransform:'uppercase', color:'#9b7a88' }}>Account</div>
          <button onClick={clearData} style={{ width:'100%', padding:'18px 22px', background:'none', border:'none', color:'#c0392b', fontSize:14, fontWeight:600, cursor:'pointer', textAlign:'left', fontFamily:"'Montserrat', sans-serif" }}>
            Reset All Data
          </button>
        </div>
        <p style={{ textAlign:'center', fontSize:12, color:'#9b7a88', marginTop:24 }}>Fête v1.0 · Made with ✦</p>
      </div>
    </div>
  );
}
