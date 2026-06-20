import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Checklist from './pages/Checklist';
import Budget from './pages/Budget';
import Guests from './pages/Guests';
import Vendors from './pages/Vendors';
import { Inspiration, Notes, Notifications, Profile, SettingsPage } from './pages/OtherPages';
import { Home as HomeIcon, CheckSquare, Users, Heart, User } from 'lucide-react';
import './index.css';

function AppShell() {
  const { onboarded, toast, activeEvent, notifications } = useApp();
  const [page, setPage] = useState('home');
  const unread = notifications.filter(n => !n.read).length;

  if (!onboarded) return <Onboarding />;

  const navItems = [
    { id: 'home', label: 'Home', icon: <HomeIcon size={20} /> },
    { id: 'checklist', label: 'Checklist', icon: <CheckSquare size={20} /> },
    { id: 'guests', label: 'Guests', icon: <Users size={20} /> },
    { id: 'inspiration', label: 'Inspo', icon: <Heart size={20} /> },
    { id: 'profile', label: 'Profile', icon: <User size={20} /> },
  ];

  function renderPage() {
    switch (page) {
      case 'home': return <Home setPage={setPage} />;
      case 'dashboard': return <Dashboard setPage={setPage} />;
      case 'checklist': return <Checklist />;
      case 'budget': return <Budget />;
      case 'guests': return <Guests />;
      case 'vendors': return <Vendors />;
      case 'inspiration': return <Inspiration />;
      case 'notes': return <Notes />;
      case 'notifications': return <Notifications />;
      case 'profile': return <Profile setPage={setPage} />;
      case 'settings': return <SettingsPage />;
      default: return <Home setPage={setPage} />;
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFF7F2', position: 'relative' }}>
      {renderPage()}

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        {navItems.map(item => (
          <button key={item.id} className={`nav-item ${page === item.id || (item.id === 'home' && page === 'dashboard') ? 'active' : ''}`}
            onClick={() => setPage(item.id)}>
            <div style={{ position: 'relative' }}>
              {item.icon}
              {item.id === 'profile' && unread > 0 && (
                <span style={{ position: 'absolute', top: -4, right: -4, width: 8, height: 8, background: '#A4547A', borderRadius: '50%' }} />
              )}
            </div>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
