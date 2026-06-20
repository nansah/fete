import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Bell, BellOff, User, Settings, ChevronRight, Heart } from 'lucide-react';

// ── INSPIRATION ──
export function Inspiration() {
  const { activeEvent, inspiration, setInspiration, showToast } = useApp();
  const fileRef = useRef();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ caption: '', tag: 'Florals', url: '' });
  const TAGS = ['Florals', 'Venue', 'Attire', 'Table Setting', 'Cake', 'Lighting', 'Color Palette', 'Hair & Makeup', 'Other'];

  if (!activeEvent) return null;
  const board = inspiration[activeEvent.id] || [];

  function handleFile(files) {
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        setInspiration(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), { id: 'i' + Date.now() + Math.random(), src: e.target.result, caption: file.name.replace(/\.[^.]+$/, ''), tag: 'Other', type: 'upload' }] }));
      };
      reader.readAsDataURL(file);
    });
    showToast('Photo added to board ✦');
  }

  function addUrl() {
    if (!form.url.trim()) return;
    setInspiration(p => ({ ...p, [activeEvent.id]: [...(p[activeEvent.id] || []), { id: 'i' + Date.now(), src: form.url, caption: form.caption, tag: form.tag, type: 'url' }] }));
    setForm({ caption: '', tag: 'Florals', url: '' });
    setShowModal(false);
    showToast('Inspiration added ✦');
  }

  function remove(id) {
    setInspiration(p => ({ ...p, [activeEvent.id]: p[activeEvent.id].filter(i => i.id !== id) }));
  }

  const tags = [...new Set(board.map(i => i.tag))];

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic', marginBottom: 4 }}>Inspiration</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13 }}>Curate your dream aesthetic.</p>
      </div>

      <div style={{ padding: '20px' }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <div onClick={() => fileRef.current?.click()} style={{ flex: 1, border: '2px dashed #E8B7C6', borderRadius: 14, padding: '16px', textAlign: 'center', cursor: 'pointer', background: '#fdf8fa', color: '#A4547A', fontSize: 13, fontWeight: 600 }}>
            📸 Upload Photo
          </div>
          <button onClick={() => setShowModal(true)} style={{ flex: 1, border: '2px dashed #E8B7C6', borderRadius: 14, padding: '16px', textAlign: 'center', cursor: 'pointer', background: '#fdf8fa', color: '#A4547A', fontSize: 13, fontWeight: 600, fontFamily: "'Montserrat', sans-serif" }}>
            🔗 Add URL
          </button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple onChange={e => handleFile(e.target.files)} style={{ display: 'none' }} />

        {board.length === 0 && (
          <div className="card empty-state">
            <Heart size={36} />
            <h3>Your board is empty</h3>
            <p>Upload photos or paste image URLs to build your vision</p>
          </div>
        )}

        {tags.map(tag => (
          <div key={tag} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#9b7a88', marginBottom: 10 }}>{tag}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {board.filter(i => i.tag === tag).map(item => (
                <div key={item.id} style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#f0dce4', aspectRatio: '1' }}>
                  <img src={item.src} alt={item.caption} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(45,26,36,0.7))', padding: '20px 10px 10px' }}>
                    <div style={{ fontSize: 12, color: '#fff', fontWeight: 600 }}>{item.caption}</div>
                  </div>
                  <button onClick={() => remove(item.id)} style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(45,26,36,0.6)', border: 'none', borderRadius: '50%', width: 28, height: 28, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-sheet">
            <div className="modal-handle" />
            <div className="modal-title">Add Inspiration</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              <div><label className="input-label">Image URL</label><input className="input-field" placeholder="https://..." value={form.url} onChange={e => setForm(p => ({ ...p, url: e.target.value }))} /></div>
              <div><label className="input-label">Caption</label><input className="input-field" placeholder="e.g. Garden peonies in blush" value={form.caption} onChange={e => setForm(p => ({ ...p, caption: e.target.value }))} /></div>
              <div><label className="input-label">Tag</label>
                <select className="input-field" value={form.tag} onChange={e => setForm(p => ({ ...p, tag: e.target.value }))}>
                  {TAGS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} onClick={addUrl}>Add to Board</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── NOTES ──
export function Notes() {
  const { activeEvent, eventNotes, setEventNotes, showToast } = useApp();
  if (!activeEvent) return null;
  const note = eventNotes[activeEvent.id] || '';

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic', marginBottom: 4 }}>Event Notes</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13 }}>Capture every detail, thought, and idea.</p>
      </div>
      <div style={{ padding: '20px' }}>
        <div className="card" style={{ padding: 20 }}>
          <textarea
            value={note}
            onChange={e => setEventNotes(p => ({ ...p, [activeEvent.id]: e.target.value }))}
            placeholder={`Notes for ${activeEvent.name}…\n\nUse this space for anything — vendor contacts, ceremony ideas, to-do reminders, seating arrangements, or special moments to remember.`}
            style={{ width: '100%', minHeight: 400, border: 'none', outline: 'none', fontSize: 14, lineHeight: 1.8, color: '#2d1a24', fontFamily: "'Montserrat', sans-serif", resize: 'none', background: 'transparent' }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <span style={{ fontSize: 12, color: '#9b7a88' }}>{note.length} characters · auto-saved</span>
          <button onClick={() => { navigator.clipboard?.writeText(note); showToast('Copied to clipboard'); }} style={{ background: 'none', border: 'none', color: '#A4547A', fontSize: 13, fontWeight: 600, fontFamily: "'Montserrat', sans-serif", cursor: 'pointer' }}>Copy</button>
        </div>
      </div>
    </div>
  );
}

// ── NOTIFICATIONS ──
export function Notifications() {
  const { notifications, setNotifications, showToast } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ text: '', date: '' });
  const unread = notifications.filter(n => !n.read).length;

  function markRead(id) { setNotifications(p => p.map(n => n.id === id ? { ...n, read: true } : n)); }
  function markAll() { setNotifications(p => p.map(n => ({ ...n, read: true }))); showToast('All marked as read'); }
  function remove(id) { setNotifications(p => p.filter(n => n.id !== id)); }
  function add() {
    if (!form.text.trim()) return;
    setNotifications(p => [{ id: 'n' + Date.now(), text: form.text, date: form.date, read: false, time: Date.now() }, ...p]);
    setForm({ text: '', date: '' }); setShowAdd(false); showToast('Reminder added ✦');
  }

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic', marginBottom: 4 }}>Reminders</h2>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13 }}>{unread} unread</p>
          </div>
          {unread > 0 && <button onClick={markAll} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', padding: '8px 14px', borderRadius: 20, fontSize: 12, fontFamily: "'Montserrat', sans-serif", cursor: 'pointer' }}>Mark all read</button>}
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        {notifications.length === 0 && (
          <div className="card empty-state"><Bell size={36} /><h3>No reminders</h3><p>Add reminders to stay on track</p></div>
        )}
        {notifications.map(n => (
          <div key={n.id} className="card" style={{ padding: '14px 16px', marginBottom: 10, display: 'flex', alignItems: 'flex-start', gap: 12, borderLeft: n.read ? '1px solid #f0dce4' : '3px solid #A4547A' }}>
            <div style={{ color: n.read ? '#9b7a88' : '#A4547A', marginTop: 2 }}>{n.read ? <BellOff size={18} /> : <Bell size={18} />}</div>
            <div style={{ flex: 1 }} onClick={() => markRead(n.id)}>
              <div style={{ fontSize: 14, color: n.read ? '#9b7a88' : '#2d1a24', fontWeight: n.read ? 400 : 600 }}>{n.text}</div>
              {n.date && <div style={{ fontSize: 12, color: '#A4547A', marginTop: 3 }}>📅 {new Date(n.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>}
              <div style={{ fontSize: 11, color: '#9b7a88', marginTop: 3 }}>{new Date(n.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
            </div>
            <button onClick={() => remove(n.id)} style={{ background: 'none', border: 'none', color: '#E8B7C6', cursor: 'pointer' }}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>

      <button className="fab" onClick={() => setShowAdd(true)}><Plus size={24} /></button>
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal-sheet">
            <div className="modal-handle" />
            <div className="modal-title">Add Reminder</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              <div><label className="input-label">Reminder</label><input className="input-field" placeholder="e.g. Call the florist" value={form.text} onChange={e => setForm(p => ({ ...p, text: e.target.value }))} /></div>
              <div><label className="input-label">Date (optional)</label><input className="input-field" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} /></div>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} onClick={add}>Add Reminder</button>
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
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });

  function save() {
    setUser(p => ({ ...p, ...form }));
    setEditing(false);
    showToast('Profile updated ✦');
  }

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 60px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic' }}>Profile</h2>
      </div>

      <div style={{ padding: '0 20px' }}>
        <div className="card" style={{ padding: 24, marginTop: -32, textAlign: 'center', marginBottom: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #A4547A, #E8B7C6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 28, color: '#fff', fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>
            {(user?.name || 'F').charAt(0)}
          </div>
          {!editing ? (
            <>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#A4547A', fontStyle: 'italic', marginBottom: 4 }}>{user?.name || 'Your Name'}</h3>
              <p style={{ color: '#9b7a88', fontSize: 13, marginBottom: 16 }}>{user?.email || 'your@email.com'}</p>
              <button className="btn-ghost" onClick={() => setEditing(true)} style={{ fontSize: 12 }}>Edit Profile</button>
            </>
          ) : (
            <>
              <div style={{ marginBottom: 12 }}><label className="input-label">Name</label><input className="input-field" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div style={{ marginBottom: 16 }}><label className="input-label">Email</label><input className="input-field" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} /></div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn-ghost" onClick={() => setEditing(false)} style={{ flex: 1, fontSize: 12 }}>Cancel</button>
                <button className="btn-primary" onClick={save} style={{ flex: 1, fontSize: 12 }}>Save</button>
              </div>
            </>
          )}
        </div>

        <div className="card" style={{ padding: '4px 0', marginBottom: 20 }}>
          {[
            { icon: '📅', label: 'My Events', val: `${events.length} events`, page: 'home' },
            { icon: '🔔', label: 'Reminders', val: 'Manage', page: 'notifications' },
            { icon: '⚙️', label: 'Settings', val: '', page: 'settings' },
          ].map(item => (
            <button key={item.page} onClick={() => setPage(item.page)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', background: 'none', border: 'none', borderBottom: '1px solid #f0dce4', cursor: 'pointer', textAlign: 'left' }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: '#2d1a24', fontFamily: "'Montserrat', sans-serif" }}>{item.label}</span>
              <span style={{ fontSize: 13, color: '#9b7a88' }}>{item.val}</span>
              <ChevronRight size={16} color="#9b7a88" />
            </button>
          ))}
        </div>

        <div style={{ textAlign: 'center', padding: '8px 0 20px' }}>
          <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: 13, color: '#E8B7C6' }}>Plan Beautifully. Celebrate Fully. ✦</p>
        </div>
      </div>
    </div>
  );
}

// ── SETTINGS ──
export function SettingsPage({ setOnboarded }) {
  const { showToast, setUser, setOnboarded: so } = useApp();
  const [notifOn, setNotifOn] = useState(true);
  const [theme, setTheme] = useState('blush');

  function clearData() {
    if (window.confirm('This will reset all your data. Are you sure?')) {
      localStorage.clear();
      window.location.reload();
    }
  }

  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', padding: '52px 20px 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#fff', fontStyle: 'italic' }}>Settings</h2>
      </div>
      <div style={{ padding: '20px' }}>
        <div className="card" style={{ padding: '4px 0', marginBottom: 20 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0dce4' }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#9b7a88', marginBottom: 14 }}>Preferences</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, color: '#2d1a24' }}>Push Notifications</span>
              <button onClick={() => { setNotifOn(p => !p); showToast(notifOn ? 'Notifications off' : 'Notifications on'); }}
                style={{ width: 44, height: 24, borderRadius: 12, background: notifOn ? '#A4547A' : '#E8B7C6', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
                <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: notifOn ? 23 : 3, transition: 'left 0.2s' }} />
              </button>
            </div>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 14, color: '#2d1a24', marginBottom: 10 }}>Accent Colour</div>
            <div style={{ display: 'flex', gap: 12 }}>
              {[{ id: 'blush', c: '#A4547A' }, { id: 'sage', c: '#6b8f71' }, { id: 'navy', c: '#3d4f7c' }, { id: 'gold', c: '#c9963a' }].map(t => (
                <button key={t.id} onClick={() => { setTheme(t.id); showToast('Theme updated'); }} style={{ width: 32, height: 32, borderRadius: '50%', background: t.c, border: theme === t.id ? '3px solid #2d1a24' : '2px solid transparent', cursor: 'pointer' }} />
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '4px 0', marginBottom: 20 }}>
          <div style={{ padding: '4px 0' }}>
            <div style={{ padding: '10px 20px', fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#9b7a88' }}>Account</div>
            <button onClick={clearData} style={{ width: '100%', padding: '14px 20px', background: 'none', border: 'none', borderTop: '1px solid #f0dce4', color: '#c0392b', fontSize: 14, fontWeight: 600, fontFamily: "'Montserrat', sans-serif", cursor: 'pointer', textAlign: 'left' }}>
              Reset All Data
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: '#9b7a88' }}>Fête v1.0 · Made with ✦</p>
        </div>
      </div>
    </div>
  );
}
