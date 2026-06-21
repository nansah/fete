import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Onboarding() {
  const { setOnboarded, setUser } = useApp();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', photo: null });

  const steps = [
    {
      content: (
        <div style={{ textAlign: 'center', padding: '40px 24px 20px' }}>
          <div style={{ fontSize: 72, marginBottom: 12 }}>✦</div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 42, color: '#A4547A', fontStyle: 'italic', lineHeight: 1.1, marginBottom: 10 }}>
            Fête
          </h1>
          <p style={{ fontSize: 12, letterSpacing: 3, color: '#9b7a88', textTransform: 'uppercase', marginBottom: 8 }}>Beautifully Planned</p>
          <p style={{ color: '#9b7a88', fontSize: 15, lineHeight: 1.7, marginTop: 20 }}>
            Plan unforgettable events with elegance and ease. From intimate gatherings to grand celebrations.
          </p>
        </div>
      )
    },
    {
      content: (
        <div style={{ padding: '32px 24px' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: '#A4547A', fontStyle: 'italic', marginBottom: 8 }}>Welcome, darling.</h2>
          <p style={{ color: '#9b7a88', fontSize: 14, marginBottom: 28 }}>Tell us a little about yourself.</p>
          <div style={{ marginBottom: 16 }}>
            <label className="input-label">Your Name</label>
            <input className="input-field" placeholder="e.g. Sophie Laurent" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="input-label">Email Address</label>
            <input className="input-field" type="email" placeholder="sophie@email.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </div>
        </div>
      )
    },
    {
      content: (
        <div style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: '#A4547A', fontStyle: 'italic', marginBottom: 10 }}>
            You're all set, {form.name.split(' ')[0] || 'lovely'}!
          </h2>
          <p style={{ color: '#9b7a88', fontSize: 14, lineHeight: 1.7 }}>
            Your planning journey begins now. We've created a sample event to help you explore Fête.
          </p>
          <div className="onboarding-feature-grid" style={{ marginTop: 28, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {['Smart Checklists', 'Budget Tracking', 'Guest Lists', 'Vendor Hub', 'Inspiration Board', 'Event Notes'].map(f => (
              <div key={f} style={{ background: '#FFF7F2', border: '1px solid #f0dce4', borderRadius: 10, padding: '12px 10px', fontSize: 12, fontWeight: 600, color: '#A4547A', textAlign: 'center' }}>
                ✦ {f}
              </div>
            ))}
          </div>
        </div>
      )
    }
  ];

  function next() {
    if (step < steps.length - 1) { setStep(s => s + 1); return; }
    setUser({ name: form.name || 'Lovely Planner', email: form.email, photo: null });
    setOnboarded(true);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #FFF7F2 0%, #f7e7eb 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 420, minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#fff', position: 'relative' }}>
        {/* Decorative top */}
        <div style={{ background: 'linear-gradient(135deg, #A4547A, #c47a9a)', height: 4, width: '100%' }} />

        <div style={{ flex: 1 }}>
          {/* Floral decoration */}
          <div style={{ textAlign: 'center', padding: '32px 0 0', color: '#E8B7C6', fontSize: 28, letterSpacing: 8 }}>✿ ✦ ✿</div>
          {steps[step].content}
        </div>

        {/* Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '16px 0' }}>
          {steps.map((_, i) => (
            <div key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, background: i === step ? '#A4547A' : '#E8B7C6', transition: 'all 0.3s' }} />
          ))}
        </div>

        <div style={{ padding: '12px 24px 48px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn-primary" onClick={next} style={{ width: '100%', padding: '15px', fontSize: 14 }}>
            {step === steps.length - 1 ? 'Plan Beautifully ✦' : 'Continue'}
          </button>
          {step > 0 && step < steps.length - 1 && (
            <button onClick={() => setStep(s => s - 1)} style={{ background: 'none', border: 'none', color: '#9b7a88', fontSize: 13, padding: 8 }}>
              Go back
            </button>
          )}
          {step === 0 && (
            <button onClick={() => setStep(2)} style={{ background: 'none', border: 'none', color: '#9b7a88', fontSize: 13, padding: 8 }}>
              Skip intro
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
