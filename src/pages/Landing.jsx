export default function Landing({ onEnter }) {
  return (
    <div style={{ minHeight: '100vh', background: '#FFF7F2', fontFamily: "'Montserrat', sans-serif" }}>

      {/* ── NAV ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,247,242,0.92)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #f0dce4', padding: '0 40px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: 26, color: '#A4547A', lineHeight: 1 }}>Fête</div>
          <div style={{ fontSize: 9, letterSpacing: 2.5, textTransform: 'uppercase', color: '#9b7a88', marginTop: 1 }}>Beautifully Planned</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={onEnter} style={{ background: 'none', border: 'none', color: '#9b7a88', fontSize: 13, fontWeight: 500, cursor: 'pointer', padding: '8px 16px', fontFamily: "'Montserrat', sans-serif" }}>Sign in</button>
          <button className="btn-primary" onClick={onEnter} style={{ padding: '10px 22px', fontSize: 12 }}>Get Started</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 40px 60px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#F7E7EB', borderRadius: 50, padding: '6px 16px', marginBottom: 28 }}>
            <span style={{ color: '#D4AF37', fontSize: 13 }}>✦</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#A4547A', letterSpacing: 0.5 }}>Event Planning, Made Effortless</span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 58, lineHeight: 1.1, color: '#2d1a24', marginBottom: 20, fontWeight: 700 }}>
            Plan Beautiful<br />
            <span style={{ color: '#A4547A', fontStyle: 'italic' }}>Events</span> with Ease
          </h1>
          <p style={{ fontSize: 16, color: '#9b7a88', lineHeight: 1.8, marginBottom: 36, maxWidth: 460 }}>
            From intimate gatherings to grand celebrations — Fête gives you the tools to plan every detail beautifully, from guest lists to vendor calls.
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={onEnter} style={{ padding: '14px 32px', fontSize: 13 }}>
              Plan Beautifully ✦
            </button>
            <button className="btn-ghost" onClick={onEnter} style={{ padding: '14px 28px', fontSize: 13 }}>
              View Demo
            </button>
          </div>
          <div style={{ display: 'flex', gap: 28, marginTop: 40 }}>
            {[['500+', 'Events Planned'], ['98%', 'Happy Planners'], ['12', 'Planning Tools']].map(([v, l]) => (
              <div key={l}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: '#A4547A', fontWeight: 700 }}>{v}</div>
                <div style={{ fontSize: 11, color: '#9b7a88', letterSpacing: 0.5 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Mock App Preview */}
        <div style={{ position: 'relative' }}>
          <div style={{ background: 'linear-gradient(135deg, #A4547A, #8a3d62)', borderRadius: 20, padding: 28, boxShadow: '0 24px 80px rgba(164,84,122,0.3)' }}>
            <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: '16px 20px', marginBottom: 14 }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', color: '#fff', fontSize: 20, marginBottom: 4 }}>Sarah & Daniel</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 12 }}>Wedding · Sep 14 · 68 days to go</div>
              <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                <div style={{ background: '#D4AF37', height: '100%', width: '65%', borderRadius: 4 }} />
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>65% planned</div>
            </div>
            {[
              { icon: '☑', label: 'Checklist', val: '4/10 done' },
              { icon: '💰', label: 'Budget', val: '$4,500 / $15,000' },
              { icon: '👥', label: 'Guests', val: '82 confirmed' },
              { icon: '🏪', label: 'Vendors', val: '3 booked' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.09)', borderRadius: 10, padding: '12px 16px', marginBottom: 8 }}>
                <span style={{ color: '#fff', fontSize: 13 }}>{item.icon} {item.label}</span>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>{item.val}</span>
              </div>
            ))}
          </div>
          {/* Floating cards */}
          <div style={{ position: 'absolute', top: -20, right: -24, background: '#fff', borderRadius: 12, padding: '12px 16px', boxShadow: '0 8px 32px rgba(164,84,122,0.18)', border: '1px solid #f0dce4' }}>
            <div style={{ fontSize: 10, color: '#9b7a88', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Next Task</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#2d1a24' }}>Book the florist</div>
            <div style={{ fontSize: 11, color: '#A4547A', marginTop: 2 }}>Due in 3 days</div>
          </div>
          <div style={{ position: 'absolute', bottom: -16, left: -20, background: '#fff', borderRadius: 12, padding: '12px 16px', boxShadow: '0 8px 32px rgba(164,84,122,0.18)', border: '1px solid #f0dce4' }}>
            <div style={{ fontSize: 10, color: '#9b7a88', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Budget Status</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#2d1a24' }}>$10,500 remaining</div>
            <div style={{ fontSize: 11, color: '#4a7c6f', marginTop: 2 }}>✓ On track</div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ background: '#fff', padding: '80px 40px', borderTop: '1px solid #f0dce4', borderBottom: '1px solid #f0dce4' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: 14, color: '#D4AF37', marginBottom: 10 }}>✦ Everything You Need</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 42, color: '#2d1a24', marginBottom: 14 }}>Plan. Organise. Celebrate.</h2>
            <p style={{ color: '#9b7a88', fontSize: 15, maxWidth: 480, margin: '0 auto' }}>Every tool you need to plan unforgettable events, all in one beautiful place.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
            {[
              { icon: '☑', title: 'Smart Checklists', desc: 'Phase-by-phase task lists keep you organised from 12 months out to the final day.' },
              { icon: '💰', title: 'Budget Tracker', desc: 'Set per-category budgets, track spending in real time, and catch overruns early.' },
              { icon: '👥', title: 'Guest Management', desc: 'Track RSVPs, dietary needs, plus-ones, and table assignments all in one view.' },
              { icon: '🏪', title: 'Vendor Hub', desc: 'Log contacts, contracts, and status for every supplier from florist to photographer.' },
              { icon: '🖼', title: 'Inspiration Board', desc: 'Pin photos, upload mood boards, and tag ideas by category to capture your vision.' },
              { icon: '📝', title: 'Event Notes', desc: 'A free-form space for ideas, reminders, vendor notes, and anything in between.' },
            ].map(f => (
              <div key={f.title} style={{ background: '#FFF7F2', borderRadius: 16, padding: 28, border: '1px solid #f0dce4', transition: 'box-shadow 0.2s, transform 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(164,84,122,0.14)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: '#A4547A', marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: '#9b7a88', lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 42, color: '#2d1a24', marginBottom: 14 }}>Beautiful Events Start Here</h2>
          <p style={{ color: '#9b7a88', fontSize: 15 }}>Up and running in under a minute.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40 }}>
          {[
            { n: '01', title: 'Create your event', desc: 'Name it, date it, set a venue and budget. Takes 30 seconds.' },
            { n: '02', title: 'Build your plan', desc: 'Add tasks, track vendors, manage guests — everything in one dashboard.' },
            { n: '03', title: 'Celebrate beautifully', desc: 'Arrive on your event day knowing every detail has been handled.' },
          ].map(s => (
            <div key={s.n} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 52, color: '#f0dce4', fontWeight: 700, lineHeight: 1, marginBottom: 16 }}>{s.n}</div>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#A4547A', marginBottom: 10 }}>{s.title}</h3>
              <p style={{ fontSize: 14, color: '#9b7a88', lineHeight: 1.7 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: 'linear-gradient(135deg, #A4547A, #8a3d62)', padding: '80px 40px', textAlign: 'center' }}>
        <div style={{ color: '#D4AF37', fontSize: 14, letterSpacing: 2, marginBottom: 16 }}>✦ ✦ ✦</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 44, color: '#fff', fontStyle: 'italic', marginBottom: 14 }}>Ready to plan beautifully?</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, marginBottom: 36 }}>Join thousands of planners creating unforgettable moments.</p>
        <button onClick={onEnter} style={{ background: '#fff', color: '#A4547A', border: 'none', borderRadius: 50, padding: '15px 40px', fontSize: 14, fontWeight: 700, cursor: 'pointer', letterSpacing: 0.8, textTransform: 'uppercase', boxShadow: '0 8px 32px rgba(0,0,0,0.2)', transition: 'transform 0.15s', fontFamily: "'Montserrat', sans-serif" }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
          Start Planning — It's Free ✦
        </button>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: '32px 40px', borderTop: '1px solid #f0dce4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: 20, color: '#A4547A' }}>Fête</div>
          <div style={{ fontSize: 11, color: '#9b7a88', marginTop: 2 }}>Plan Beautifully. Celebrate Fully.</div>
        </div>
        <div style={{ fontSize: 12, color: '#9b7a88' }}>© 2025 Fête · Made with ✦</div>
      </footer>

      {/* Responsive CSS for landing */}
      <style>{`
        @media (max-width: 768px) {
          .landing-hero-grid { grid-template-columns: 1fr !important; }
          .landing-features-grid { grid-template-columns: 1fr 1fr !important; }
          .landing-steps-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 500px) {
          .landing-features-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
