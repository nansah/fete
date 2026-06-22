import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Checklist from './pages/Checklist';
import PlannerAgent from './pages/PlannerAgent';
import Budget from './pages/Budget';
import Guests from './pages/Guests';
import Vendors from './pages/Vendors';
import { Inspiration, Notes, Notifications, Profile, SettingsPage } from './pages/OtherPages';
import {
  Home as HomeIcon, CheckSquare, Users, Heart, User,
  DollarSign, ShoppingBag, FileText, Bell, Settings,
  LayoutDashboard, Menu, X, Plus, ChevronDown, Bot
} from 'lucide-react';
import CreateEventModal from './components/CreateEventModal';
import './index.css';

const NAV = [
  { id: 'home',          label: 'Home',          icon: HomeIcon,       section: 'main' },
  { id: 'dashboard',     label: 'Dashboard',      icon: LayoutDashboard,section: 'event' },
  { id: 'agent',         label: 'AI Planner',     icon: Bot,            section: 'event' },
  { id: 'checklist',     label: 'Checklist',      icon: CheckSquare,    section: 'event' },
  { id: 'budget',        label: 'Budget',         icon: DollarSign,     section: 'event' },
  { id: 'guests',        label: 'Guest List',     icon: Users,          section: 'event' },
  { id: 'vendors',       label: 'Vendors',        icon: ShoppingBag,    section: 'event' },
  { id: 'inspiration',   label: 'Inspiration',    icon: Heart,          section: 'event' },
  { id: 'notes',         label: 'Notes',          icon: FileText,       section: 'event' },
  { id: 'notifications', label: 'Reminders',      icon: Bell,           section: 'account' },
  { id: 'profile',       label: 'Profile',        icon: User,           section: 'account' },
  { id: 'settings',      label: 'Settings',       icon: Settings,       section: 'account' },
];

const BOTTOM_NAV = ['home', 'agent', 'checklist', 'guests', 'profile'];
const PAGE_TITLES = {
  home: 'My Events', dashboard: 'Dashboard', agent: 'AI Planner', checklist: 'Checklist',
  budget: 'Budget Tracker', guests: 'Guest List', vendors: 'Vendors',
  inspiration: 'Inspiration Board', notes: 'Event Notes',
  notifications: 'Reminders', profile: 'Profile', settings: 'Settings',
};

function formatDate(d) {
  if (!d) return '';
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function AppShell() {
  const { onboarded, user, toast, activeEvent, setActiveEventId, events, notifications, showToast } = useApp();
  const [page, setPage] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showEventPicker, setShowEventPicker] = useState(false);

  const unread = notifications.filter(n => !n.read).length;

  if (showLanding) return <Landing onEnter={() => setShowLanding(false)} />;
  if (!onboarded) return <Onboarding />;

  function nav(id) { setPage(id); setSidebarOpen(false); }

  function renderPage() {
    switch (page) {
      case 'home':          return <Home setPage={nav} />;
      case 'dashboard':     return <Dashboard setPage={nav} />;
      case 'agent':         return <PlannerAgent setPage={nav} />;
      case 'checklist':     return <Checklist />;
      case 'budget':        return <Budget />;
      case 'guests':        return <Guests />;
      case 'vendors':       return <Vendors />;
      case 'inspiration':   return <Inspiration />;
      case 'notes':         return <Notes />;
      case 'notifications': return <Notifications />;
      case 'profile':       return <Profile setPage={nav} />;
      case 'settings':      return <SettingsPage />;
      default:              return <Home setPage={nav} />;
    }
  }

  const Sidebar = () => (
    <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="wordmark">Fête</div>
        <div className="tagline">Beautifully Planned</div>
      </div>

      {/* Active event picker */}
      {activeEvent && (
        <div className="sidebar-event-picker">
          <div className="input-label" style={{ paddingLeft: 2, marginBottom: 8 }}>Current Event</div>
          <div className="event-pill" onClick={() => setShowEventPicker(p => !p)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="ev-name">{activeEvent.name}</div>
                <div className="ev-date">{formatDate(activeEvent.date)}</div>
              </div>
              <ChevronDown size={14} color="#9b7a88" style={{ flexShrink: 0 }} />
            </div>
          </div>
          {showEventPicker && events.length > 1 && (
            <div style={{ background: '#fff', border: '1px solid #f0dce4', borderRadius: 10, marginTop: 6, overflow: 'hidden', boxShadow: '0 4px 16px rgba(164,84,122,0.12)' }}>
              {events.map(ev => (
                <div key={ev.id} onClick={() => { setActiveEventId(ev.id); setShowEventPicker(false); nav('dashboard'); }}
                  style={{ padding: '10px 14px', fontSize: 13, color: ev.id === activeEvent.id ? '#A4547A' : '#2d1a24', fontWeight: ev.id === activeEvent.id ? 600 : 400, cursor: 'pointer', borderBottom: '1px solid #f0dce4' }}>
                  {ev.name}
                </div>
              ))}
            </div>
          )}
          <button onClick={() => setShowCreate(true)} style={{ width: '100%', marginTop: 8, background: 'none', border: '1.5px dashed #E8B7C6', borderRadius: 9, padding: '8px', fontSize: 12, color: '#A4547A', fontWeight: 600, cursor: 'pointer', fontFamily: "'Montserrat', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Plus size={13} /> New Event
          </button>
        </div>
      )}

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main</div>
        {NAV.filter(n => n.section === 'main').map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => nav(item.id)}>
              <Icon size={16} /> {item.label}
            </button>
          );
        })}

        <div className="nav-section-label" style={{ marginTop: 8 }}>This Event</div>
        {NAV.filter(n => n.section === 'event').map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => nav(item.id)}>
              <Icon size={16} /> {item.label}
            </button>
          );
        })}

        <div className="nav-section-label" style={{ marginTop: 8 }}>Account</div>
        {NAV.filter(n => n.section === 'account').map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => nav(item.id)}>
              <Icon size={16} /> {item.label}
              {item.id === 'notifications' && unread > 0 && <span className="nav-badge">{unread}</span>}
            </button>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="user-chip" onClick={() => nav('profile')}>
          <div className="user-avatar">{(user?.name || 'F').charAt(0)}</div>
          <div>
            <div className="user-name">{user?.name || 'Planner'}</div>
            <div className="user-email">{user?.email || ''}</div>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="app-shell">
      <Sidebar />

      {/* Mobile backdrop */}
      {sidebarOpen && <div className="sidebar-backdrop visible" onClick={() => setSidebarOpen(false)} />}

      <div className="main-content">
        {/* Desktop topbar */}
        <header className="topbar">
          <h1 className="topbar-title">{PAGE_TITLES[page] || 'Fête'}</h1>
          <div className="topbar-actions">
            {activeEvent && (
              <div style={{ fontSize: 13, color: '#9b7a88', background: '#F7E7EB', borderRadius: 50, padding: '6px 14px' }}>
                ✦ {activeEvent.name}
              </div>
            )}
            <button onClick={() => setShowCreate(true)} className="btn-primary" style={{ padding: '9px 20px', fontSize: 12 }}>
              <Plus size={14} /> New Event
            </button>
            <button onClick={() => nav('notifications')} style={{ background: '#F7E7EB', border: 'none', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}>
              <Bell size={16} color="#A4547A" />
              {unread > 0 && <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, background: '#A4547A', borderRadius: '50%' }} />}
            </button>
          </div>
        </header>

        {/* Mobile topbar */}
        <header className="mobile-topbar">
          <button className="hamburger" onClick={() => setSidebarOpen(p => !p)}>
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <span className="wordmark">Fête</span>
          <button onClick={() => nav('notifications')} style={{ background: 'none', border: 'none', position: 'relative', padding: 6 }}>
            <Bell size={20} color="#A4547A" />
            {unread > 0 && <span style={{ position: 'absolute', top: 4, right: 4, width: 7, height: 7, background: '#A4547A', borderRadius: '50%' }} />}
          </button>
        </header>

        {/* Page */}
        {renderPage()}

        {/* Mobile bottom nav */}
        <nav className="bottom-nav">
          {BOTTOM_NAV.map(id => {
            const item = NAV.find(n => n.id === id);
            const Icon = item.icon;
            return (
              <button key={id} className={`bottom-nav-item ${page === id ? 'active' : ''}`} onClick={() => nav(id)}>
                <Icon size={20} />
                {item.label.split(' ')[0]}
              </button>
            );
          })}
        </nav>
      </div>

      {showCreate && <CreateEventModal onClose={() => setShowCreate(false)} onCreated={id => { setActiveEventId(id); nav('dashboard'); }} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  return <AppProvider><AppShell /></AppProvider>;
}
