import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

const SAMPLE_EVENT = {
  id: 'evt_1',
  name: 'Sarah & Daniel',
  type: 'Wedding',
  date: '2025-09-14',
  venue: 'The Grand Garden Estate',
  guestCount: 120,
  budget: 15000,
  color: '#A4547A',
  notes: 'Dream wedding with garden florals and candlelight.',
  createdAt: Date.now(),
};

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}

export function AppProvider({ children }) {
  const [onboarded, setOnboarded] = useState(() => load('fete_onboarded', false));
  const [user, setUser] = useState(() => load('fete_user', null));
  const [events, setEvents] = useState(() => load('fete_events', [SAMPLE_EVENT]));
  const [activeEventId, setActiveEventId] = useState(() => load('fete_activeEvent', 'evt_1'));
  const [checklists, setChecklists] = useState(() => load('fete_checklists', {
    evt_1: [
      { id: 'c1', text: 'Set budget', done: true, phase: '12-9 Months Before' },
      { id: 'c2', text: 'Create guest list', done: true, phase: '12-9 Months Before' },
      { id: 'c3', text: 'Choose venue', done: false, phase: '12-9 Months Before' },
      { id: 'c4', text: 'Book officiant', done: false, phase: '12-9 Months Before' },
      { id: 'c5', text: 'Research photographers', done: false, phase: '8-6 Months Before' },
      { id: 'c6', text: 'Send save-the-dates', done: false, phase: '8-6 Months Before' },
      { id: 'c7', text: 'Book caterer', done: false, phase: '8-6 Months Before' },
      { id: 'c8', text: 'Order wedding dress', done: false, phase: '5-3 Months Before' },
      { id: 'c9', text: 'Book florist', done: false, phase: '5-3 Months Before' },
      { id: 'c10', text: 'Send formal invitations', done: false, phase: '2-1 Months Before' },
    ]
  }));
  const [budgets, setBudgets] = useState(() => load('fete_budgets', {
    evt_1: [
      { id: 'b1', category: 'Venue', budgeted: 4000, spent: 3800 },
      { id: 'b2', category: 'Catering', budgeted: 5000, spent: 0 },
      { id: 'b3', category: 'Photography', budgeted: 2500, spent: 500 },
      { id: 'b4', category: 'Florals', budgeted: 1500, spent: 0 },
      { id: 'b5', category: 'Music / DJ', budgeted: 1000, spent: 0 },
      { id: 'b6', category: 'Attire', budgeted: 1000, spent: 200 },
    ]
  }));
  const [guests, setGuests] = useState(() => load('fete_guests', {
    evt_1: [
      { id: 'g1', name: 'Emma Johnson', email: 'emma@email.com', rsvp: 'confirmed', plusOne: true, dietary: 'Vegetarian', table: 1 },
      { id: 'g2', name: 'James Williams', email: 'james@email.com', rsvp: 'confirmed', plusOne: false, dietary: '', table: 1 },
      { id: 'g3', name: 'Olivia Martinez', email: 'olivia@email.com', rsvp: 'pending', plusOne: true, dietary: 'Gluten-free', table: 2 },
      { id: 'g4', name: 'Liam Thompson', email: 'liam@email.com', rsvp: 'declined', plusOne: false, dietary: '', table: null },
    ]
  }));
  const [vendors, setVendors] = useState(() => load('fete_vendors', {
    evt_1: [
      { id: 'v1', name: 'Bloom & Blossom Florals', category: 'Florist', contact: 'hello@bloomfloral.com', phone: '555-0101', status: 'booked', notes: 'Peonies and garden roses' },
      { id: 'v2', name: 'Golden Hour Photography', category: 'Photographer', contact: 'info@goldenhour.co', phone: '555-0102', status: 'inquiry', notes: 'Sent inquiry, awaiting response' },
    ]
  }));
  const [inspiration, setInspiration] = useState(() => load('fete_inspiration', { evt_1: [] }));
  const [eventNotes, setEventNotes] = useState(() => load('fete_notes', { evt_1: '' }));
  const [notifications, setNotifications] = useState(() => load('fete_notifs', [
    { id: 'n1', text: 'Send save-the-dates in 2 weeks', read: false, time: Date.now() - 3600000 },
    { id: 'n2', text: 'Caterer deposit due next Friday', read: false, time: Date.now() - 86400000 },
  ]));
  const [toast, setToast] = useState(null);

  // Persist
  useEffect(() => { localStorage.setItem('fete_onboarded', JSON.stringify(onboarded)); }, [onboarded]);
  useEffect(() => { localStorage.setItem('fete_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('fete_events', JSON.stringify(events)); }, [events]);
  useEffect(() => { localStorage.setItem('fete_activeEvent', JSON.stringify(activeEventId)); }, [activeEventId]);
  useEffect(() => { localStorage.setItem('fete_checklists', JSON.stringify(checklists)); }, [checklists]);
  useEffect(() => { localStorage.setItem('fete_budgets', JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem('fete_guests', JSON.stringify(guests)); }, [guests]);
  useEffect(() => { localStorage.setItem('fete_vendors', JSON.stringify(vendors)); }, [vendors]);
  useEffect(() => { localStorage.setItem('fete_inspiration', JSON.stringify(inspiration)); }, [inspiration]);
  useEffect(() => { localStorage.setItem('fete_notes', JSON.stringify(eventNotes)); }, [eventNotes]);
  useEffect(() => { localStorage.setItem('fete_notifs', JSON.stringify(notifications)); }, [notifications]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const activeEvent = events.find(e => e.id === activeEventId) || events[0];

  const addEvent = (ev) => {
    const id = 'evt_' + Date.now();
    const newEv = { ...ev, id, createdAt: Date.now() };
    setEvents(p => [...p, newEv]);
    setChecklists(p => ({ ...p, [id]: [] }));
    setBudgets(p => ({ ...p, [id]: [] }));
    setGuests(p => ({ ...p, [id]: [] }));
    setVendors(p => ({ ...p, [id]: [] }));
    setInspiration(p => ({ ...p, [id]: [] }));
    setEventNotes(p => ({ ...p, [id]: '' }));
    setActiveEventId(id);
    return id;
  };

  return (
    <AppContext.Provider value={{
      onboarded, setOnboarded,
      user, setUser,
      events, setEvents, addEvent,
      activeEvent, activeEventId, setActiveEventId,
      checklists, setChecklists,
      budgets, setBudgets,
      guests, setGuests,
      vendors, setVendors,
      inspiration, setInspiration,
      eventNotes, setEventNotes,
      notifications, setNotifications,
      toast, showToast,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() { return useContext(AppContext); }
