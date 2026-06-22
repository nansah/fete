import { useApp } from '../context/AppContext';
import { Bot, Calendar, Users, DollarSign, ChevronRight, MapPin, CheckCircle2, TrendingUp } from 'lucide-react';

function fmtDate(d) { if(!d) return 'No date set'; return new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}); }
function daysUntil(d) { if(!d) return null; return Math.ceil((new Date(d)-new Date())/86400000); }

export default function Dashboard({ setPage }) {
  const { activeEvent, checklists, budgets, guests, vendors } = useApp();
  if(!activeEvent) return <div className="page-content"><div className="card empty-state"><h3>No event selected</h3><p>Go to Home and select or create an event.</p></div></div>;

  const checklist=checklists[activeEvent.id]||[];
  const budget=budgets[activeEvent.id]||[];
  const guestList=guests[activeEvent.id]||[];
  const vendorList=vendors[activeEvent.id]||[];
  const pct=checklist.length?Math.round(checklist.filter(t=>t.done).length/checklist.length*100):0;
  const totalBudget=budget.reduce((s,b)=>s+Number(b.budgeted),0)||activeEvent.budget||0;
  const totalSpent=budget.reduce((s,b)=>s+Number(b.spent),0);
  const days=daysUntil(activeEvent.date);
  const confirmed=guestList.filter(g=>g.rsvp==='confirmed').length;
  const booked=vendorList.filter(v=>v.status==='booked').length;
  const phases=[...new Set(checklist.map(t=>t.phase))];

  return (
    <div className="page-content">
      {/* Hero */}
      <div className="page-hero" style={{marginBottom:24}}>
        <div className="hero-inner" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:16}}>
          <div style={{flex:1,minWidth:0}}>
            <span className="tag" style={{background:'rgba(255,255,255,0.2)',color:'#fff',marginBottom:10,display:'inline-block'}}>{activeEvent.type}</span>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontStyle:'italic',fontSize:34,color:'#fff',marginBottom:6,wordBreak:'break-word'}}>{activeEvent.name}</h2>
            <div style={{display:'flex',flexWrap:'wrap',gap:16,color:'rgba(255,255,255,0.8)',fontSize:13}}>
              <span style={{display:'flex',alignItems:'center',gap:5}}><Calendar size={13}/>{fmtDate(activeEvent.date)}</span>
              {activeEvent.venue&&<span style={{display:'flex',alignItems:'center',gap:5}}><MapPin size={13}/>{activeEvent.venue}</span>}
            </div>
          </div>
          {days!==null&&(
            <div className="hero-days-box" style={{background:'rgba(255,255,255,0.15)',borderRadius:14,padding:'14px 20px',textAlign:'center',backdropFilter:'blur(8px)',flexShrink:0}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:44,color:'#D4AF37',fontWeight:700,lineHeight:1}}>{Math.max(0,days)}</div>
              <div style={{color:'rgba(255,255,255,0.8)',fontSize:12,marginTop:3}}>days to go</div>
            </div>
          )}
        </div>
        <div style={{marginTop:18}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
            <span style={{color:'rgba(255,255,255,0.8)',fontSize:13}}>Overall Progress</span>
            <span style={{color:'#D4AF37',fontWeight:700,fontSize:16}}>{pct}%</span>
          </div>
          <div style={{background:'rgba(255,255,255,0.2)',borderRadius:4,height:8}}>
            <div style={{background:'#D4AF37',height:'100%',width:pct+'%',borderRadius:4,transition:'width 0.5s'}}/>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{marginBottom:24}}>
        {[
          {label:'AI Planner',val:'Chat',sub:'update this event',icon:<Bot size={16} color="#A4547A"/>,page:'agent'},
          {label:'Budget Spent',val:`$${totalSpent.toLocaleString()}`,sub:`of $${totalBudget.toLocaleString()}`,icon:<DollarSign size={16} color="#A4547A"/>,page:'budget'},
          {label:'Guests',val:guestList.length,sub:`${confirmed} confirmed`,icon:<Users size={16} color="#A4547A"/>,page:'guests'},
          {label:'Vendors',val:vendorList.length,sub:`${booked} booked`,icon:<TrendingUp size={16} color="#A4547A"/>,page:'vendors'},
          {label:'Tasks Done',val:checklist.filter(t=>t.done).length,sub:`of ${checklist.length} total`,icon:<CheckCircle2 size={16} color="#A4547A"/>,page:'checklist'},
        ].map(s=>(
          <div key={s.label} className="stat-card" style={{cursor:'pointer',transition:'box-shadow 0.2s'}}
            onClick={()=>setPage(s.page)}
            onMouseEnter={e=>e.currentTarget.style.boxShadow='0 4px 18px rgba(164,84,122,0.13)'}
            onMouseLeave={e=>e.currentTarget.style.boxShadow=''}>
            <div style={{marginBottom:8}}>{s.icon}</div>
            <div className="stat-val">{s.val}</div>
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Two col */}
      <div className="dash-two-col two-col" style={{marginBottom:20}}>
        <div className="card" style={{padding:22}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:17}}>Checklist by Phase</h3>
            <button onClick={()=>setPage('checklist')} style={{background:'none',border:'none',color:'#A4547A',fontSize:12,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:3,fontFamily:"'Montserrat',sans-serif"}}>All <ChevronRight size={13}/></button>
          </div>
          {phases.length===0&&<p style={{color:'#9b7a88',fontSize:13}}>No tasks yet</p>}
          {phases.map(phase=>{const t=checklist.filter(x=>x.phase===phase);const done=t.filter(x=>x.done).length;return(
            <div key={phase} style={{marginBottom:14}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:5}}><span style={{fontWeight:600,color:'#2d1a24'}}>{phase}</span><span style={{color:'#9b7a88'}}>{done}/{t.length}</span></div>
              <div className="progress-bar-track"><div className="progress-bar-fill" style={{width:(t.length?done/t.length*100:0)+'%'}}/></div>
            </div>
          );})}
        </div>
        <div className="card" style={{padding:22}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:17}}>Budget</h3>
            <button onClick={()=>setPage('budget')} style={{background:'none',border:'none',color:'#A4547A',fontSize:12,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:3,fontFamily:"'Montserrat',sans-serif"}}>All <ChevronRight size={13}/></button>
          </div>
          {budget.length===0&&<p style={{color:'#9b7a88',fontSize:13}}>No budget items yet</p>}
          {budget.map(b=>{const p=b.budgeted?Math.min(Math.round(b.spent/b.budgeted*100),100):0;return(
            <div key={b.id} style={{marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:4}}><span style={{fontWeight:600}}>{b.category}</span><span style={{color:b.spent>b.budgeted?'#c0392b':'#9b7a88'}}>${b.spent.toLocaleString()}/${b.budgeted.toLocaleString()}</span></div>
              <div className="progress-bar-track"><div className="progress-bar-fill" style={{width:p+'%',background:b.spent>b.budgeted?'#c0392b':undefined}}/></div>
            </div>
          );})}
        </div>
      </div>

      {/* Vendors — scrollable table on mobile */}
      <div className="card" style={{overflow:'hidden'}}>
        <div style={{padding:'18px 22px',borderBottom:'1px solid #f0dce4',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:17}}>Vendors</h3>
          <button onClick={()=>setPage('vendors')} style={{background:'none',border:'none',color:'#A4547A',fontSize:12,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:3,fontFamily:"'Montserrat',sans-serif"}}>All <ChevronRight size={13}/></button>
        </div>
        {vendorList.length===0?<p style={{padding:'20px 22px',color:'#9b7a88',fontSize:13}}>No vendors yet.</p>:(
          <div style={{overflowX:'auto'}}>
            <table className="data-table" style={{minWidth:400}}>
              <thead><tr><th>Vendor</th><th>Category</th><th>Status</th></tr></thead>
              <tbody>
                {vendorList.map(v=>(
                  <tr key={v.id}>
                    <td style={{fontWeight:600}}>{v.name}</td>
                    <td><span className="tag">{v.category}</span></td>
                    <td><span style={{fontSize:11,padding:'3px 10px',borderRadius:20,fontWeight:600,background:v.status==='booked'?'#d4edda':v.status==='inquiry'?'#fff3cd':'#e2e3f3',color:v.status==='booked'?'#155724':v.status==='inquiry'?'#856404':'#383d6e'}}>{v.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
