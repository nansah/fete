export default function Landing({ onEnter }) {
  return (
    <div style={{ minHeight:'100vh', background:'#FFF7F2', fontFamily:"'Montserrat', sans-serif" }}>
      <style>{`
        .lnav { position:sticky;top:0;z-index:100;background:rgba(255,247,242,0.94);backdrop-filter:blur(10px);border-bottom:1px solid #f0dce4;height:66px;display:flex;align-items:center;justify-content:space-between;padding:0 40px; }
        .lhero { max-width:1100px;margin:0 auto;padding:80px 40px 60px;display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center; }
        .lfeatures { background:#fff;border-top:1px solid #f0dce4;border-bottom:1px solid #f0dce4;padding:80px 40px; }
        .lfeatures-inner { max-width:1100px;margin:0 auto; }
        .lfeatures-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:24px; }
        .lsteps { max-width:1100px;margin:0 auto;padding:80px 40px; }
        .lsteps-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:40px; }
        .lcta { background:linear-gradient(135deg,#A4547A,#8a3d62);padding:80px 40px;text-align:center; }
        @media(max-width:900px){
          .lnav{padding:0 16px;}
          .lhero{grid-template-columns:1fr;padding:40px 20px 32px;gap:32px;}
          .lhero-img{display:none;}
          .lhero h1{font-size:36px!important;}
          .lfeatures{padding:48px 20px;}
          .lfeatures-grid{grid-template-columns:1fr 1fr;gap:16px;}
          .lsteps{padding:48px 20px;}
          .lsteps-grid{grid-template-columns:1fr;gap:24px;}
          .lcta{padding:52px 20px;}
          .lcta h2{font-size:30px!important;}
          .lnav-actions .lnav-signin{display:none;}
        }
        @media(max-width:480px){
          .lfeatures-grid{grid-template-columns:1fr;}
          .lhero-stats{gap:16px!important;}
          .lhero-btns{flex-direction:column!important;}
          .lhero-btns button{width:100%;}
        }
      `}</style>

      {/* NAV */}
      <nav className="lnav">
        <div>
          <div style={{fontFamily:"'Playfair Display',serif",fontStyle:'italic',fontSize:24,color:'#A4547A',lineHeight:1}}>Fête</div>
          <div style={{fontSize:9,letterSpacing:2.5,textTransform:'uppercase',color:'#9b7a88',marginTop:1}}>Beautifully Planned</div>
        </div>
        <div className="lnav-actions" style={{display:'flex',gap:10,alignItems:'center'}}>
          <button className="lnav-signin" onClick={onEnter} style={{background:'none',border:'none',color:'#9b7a88',fontSize:13,fontWeight:500,cursor:'pointer',padding:'8px 14px',fontFamily:"'Montserrat',sans-serif"}}>Sign in</button>
          <button className="btn-primary" onClick={onEnter} style={{padding:'10px 22px',fontSize:12}}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="lhero">
        <div>
          <div style={{display:'inline-flex',alignItems:'center',gap:8,background:'#F7E7EB',borderRadius:50,padding:'6px 16px',marginBottom:24}}>
            <span style={{color:'#D4AF37',fontSize:13}}>✦</span>
            <span style={{fontSize:12,fontWeight:600,color:'#A4547A',letterSpacing:0.5}}>Event Planning, Made Effortless</span>
          </div>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:56,lineHeight:1.1,color:'#2d1a24',marginBottom:18,fontWeight:700}}>
            Plan Beautiful<br/><span style={{color:'#A4547A',fontStyle:'italic'}}>Events</span> with Ease
          </h1>
          <p style={{fontSize:15,color:'#9b7a88',lineHeight:1.8,marginBottom:32,maxWidth:440}}>
            From intimate gatherings to grand celebrations — Fête gives you every tool to plan your event beautifully, stress-free.
          </p>
          <div className="lhero-btns" style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:36}}>
            <button className="btn-primary" onClick={onEnter} style={{padding:'14px 32px',fontSize:13}}>Plan Beautifully ✦</button>
            <button className="btn-ghost" onClick={onEnter} style={{padding:'14px 28px',fontSize:13}}>View Demo</button>
          </div>
          <div className="lhero-stats" style={{display:'flex',gap:32}}>
            {[['500+','Events Planned'],['98%','Happy Planners'],['12','Planning Tools']].map(([v,l])=>(
              <div key={l}>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:'#A4547A',fontWeight:700}}>{v}</div>
                <div style={{fontSize:11,color:'#9b7a88',letterSpacing:0.5}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Mock preview */}
        <div className="lhero-img" style={{position:'relative'}}>
          <div style={{background:'linear-gradient(135deg,#A4547A,#8a3d62)',borderRadius:20,padding:24,boxShadow:'0 24px 80px rgba(164,84,122,0.3)'}}>
            <div style={{background:'rgba(255,255,255,0.12)',borderRadius:12,padding:'14px 18px',marginBottom:12}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontStyle:'italic',color:'#fff',fontSize:18,marginBottom:3}}>Sarah & Daniel</div>
              <div style={{fontSize:12,color:'rgba(255,255,255,0.7)',marginBottom:10}}>Wedding · 68 days to go</div>
              <div style={{background:'rgba(255,255,255,0.2)',borderRadius:4,height:5}}><div style={{background:'#D4AF37',height:'100%',width:'65%',borderRadius:4}}/></div>
              <div style={{fontSize:11,color:'rgba(255,255,255,0.6)',marginTop:3}}>65% planned</div>
            </div>
            {[['☑','Checklist','4/10 done'],['💰','Budget','$4.5k / $15k'],['👥','Guests','82 confirmed'],['🏪','Vendors','3 booked']].map(([ic,lb,vl])=>(
              <div key={lb} style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'rgba(255,255,255,0.09)',borderRadius:9,padding:'10px 14px',marginBottom:7}}>
                <span style={{color:'#fff',fontSize:13}}>{ic} {lb}</span>
                <span style={{color:'rgba(255,255,255,0.7)',fontSize:12}}>{vl}</span>
              </div>
            ))}
          </div>
          <div style={{position:'absolute',top:-18,right:-20,background:'#fff',borderRadius:12,padding:'12px 14px',boxShadow:'0 6px 28px rgba(164,84,122,0.16)',border:'1px solid #f0dce4',minWidth:150}}>
            <div style={{fontSize:10,color:'#9b7a88',textTransform:'uppercase',letterSpacing:1,marginBottom:3}}>Next Task</div>
            <div style={{fontSize:13,fontWeight:600,color:'#2d1a24'}}>Book the florist</div>
            <div style={{fontSize:11,color:'#A4547A',marginTop:2}}>Due in 3 days</div>
          </div>
          <div style={{position:'absolute',bottom:-14,left:-18,background:'#fff',borderRadius:12,padding:'12px 14px',boxShadow:'0 6px 28px rgba(164,84,122,0.16)',border:'1px solid #f0dce4'}}>
            <div style={{fontSize:10,color:'#9b7a88',textTransform:'uppercase',letterSpacing:1,marginBottom:3}}>Budget</div>
            <div style={{fontSize:13,fontWeight:600,color:'#2d1a24'}}>$10,500 remaining</div>
            <div style={{fontSize:11,color:'#4a7c6f',marginTop:2}}>✓ On track</div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="lfeatures">
        <div className="lfeatures-inner">
          <div style={{textAlign:'center',marginBottom:48}}>
            <div style={{fontFamily:"'Playfair Display',serif",fontStyle:'italic',fontSize:14,color:'#D4AF37',marginBottom:10}}>✦ Everything You Need</div>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:38,color:'#2d1a24',marginBottom:12}}>Plan. Organise. Celebrate.</h2>
            <p style={{color:'#9b7a88',fontSize:14,maxWidth:460,margin:'0 auto'}}>Every tool you need to plan unforgettable events, all in one beautiful place.</p>
          </div>
          <div className="lfeatures-grid">
            {[
              {icon:'☑',title:'Smart Checklists',desc:'Phase-by-phase tasks keep you organised from 12 months out to the final day.'},
              {icon:'💰',title:'Budget Tracker',desc:'Set per-category budgets, track spending in real time, and catch overruns early.'},
              {icon:'👥',title:'Guest Management',desc:'Track RSVPs, dietary needs, plus-ones, and table assignments all in one view.'},
              {icon:'🏪',title:'Vendor Hub',desc:'Log contacts and status for every supplier from florist to photographer.'},
              {icon:'🖼',title:'Inspiration Board',desc:'Pin photos and tag ideas by category to capture your aesthetic vision.'},
              {icon:'📝',title:'Event Notes',desc:'A free-form space for ideas, reminders, and anything in between.'},
            ].map(f=>(
              <div key={f.title} style={{background:'#FFF7F2',borderRadius:14,padding:22,border:'1px solid #f0dce4',transition:'box-shadow 0.2s,transform 0.2s',cursor:'default'}}
                onMouseEnter={e=>{e.currentTarget.style.boxShadow='0 6px 24px rgba(164,84,122,0.12)';e.currentTarget.style.transform='translateY(-2px)';}}
                onMouseLeave={e=>{e.currentTarget.style.boxShadow='none';e.currentTarget.style.transform='none';}}>
                <div style={{fontSize:32,marginBottom:12}}>{f.icon}</div>
                <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:17,color:'#A4547A',marginBottom:7}}>{f.title}</h3>
                <p style={{fontSize:13,color:'#9b7a88',lineHeight:1.7}}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="lsteps">
        <div style={{textAlign:'center',marginBottom:48}}>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:38,color:'#2d1a24',marginBottom:10}}>Beautiful Events Start Here</h2>
          <p style={{color:'#9b7a88',fontSize:14}}>Up and running in under a minute.</p>
        </div>
        <div className="lsteps-grid">
          {[
            {n:'01',title:'Create your event',desc:'Name it, set a date, venue and budget. Takes 30 seconds.'},
            {n:'02',title:'Build your plan',desc:'Add tasks, track vendors, manage guests — everything in one dashboard.'},
            {n:'03',title:'Celebrate beautifully',desc:'Arrive on event day knowing every detail has been handled.'},
          ].map(s=>(
            <div key={s.n} style={{textAlign:'center'}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:48,color:'#f0dce4',fontWeight:700,lineHeight:1,marginBottom:14}}>{s.n}</div>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:19,color:'#A4547A',marginBottom:8}}>{s.title}</h3>
              <p style={{fontSize:13,color:'#9b7a88',lineHeight:1.7}}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="lcta">
        <div style={{color:'#D4AF37',fontSize:14,letterSpacing:2,marginBottom:14}}>✦ ✦ ✦</div>
        <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:42,color:'#fff',fontStyle:'italic',marginBottom:12}}>Ready to plan beautifully?</h2>
        <p style={{color:'rgba(255,255,255,0.8)',fontSize:14,marginBottom:32}}>Join thousands of planners creating unforgettable moments.</p>
        <button onClick={onEnter} style={{background:'#fff',color:'#A4547A',border:'none',borderRadius:50,padding:'14px 36px',fontSize:14,fontWeight:700,cursor:'pointer',letterSpacing:0.8,textTransform:'uppercase',boxShadow:'0 8px 32px rgba(0,0,0,0.2)',transition:'transform 0.15s',fontFamily:"'Montserrat',sans-serif"}}
          onMouseEnter={e=>e.currentTarget.style.transform='translateY(-2px)'}
          onMouseLeave={e=>e.currentTarget.style.transform='none'}>
          Start Planning — It's Free ✦
        </button>
      </section>

      {/* FOOTER */}
      <footer style={{padding:'28px 40px',borderTop:'1px solid #f0dce4',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
        <div>
          <div style={{fontFamily:"'Playfair Display',serif",fontStyle:'italic',fontSize:18,color:'#A4547A'}}>Fête</div>
          <div style={{fontSize:11,color:'#9b7a88',marginTop:1}}>Plan Beautifully. Celebrate Fully.</div>
        </div>
        <div style={{fontSize:12,color:'#9b7a88'}}>© 2025 Fête · Made with ✦</div>
      </footer>
    </div>
  );
}
