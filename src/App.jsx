import { useState, useEffect, useRef } from "react";

const CATEGORIES = [
  { id: "household", label: "Household", icon: "🏠" },
  { id: "automotive", label: "Automotive", icon: "🚗" },
  { id: "petcare", label: "Pet Care", icon: "🐾" },
  { id: "gardening", label: "Gardening", icon: "🌿" },
  { id: "homerepair", label: "Home Repair", icon: "🔧" },
  { id: "wellness", label: "Wellness", icon: "💆" },
  { id: "transport", label: "Transport", icon: "🚚" },
  { id: "events", label: "Events", icon: "🎉" },
  { id: "professional", label: "Professional", icon: "💼" },
];

const STATUS = {
  Open:        { bg: "#FFF7E6", color: "#B8860B", border: "#F5C47A" },
  Accepted:    { bg: "#E6F0FF", color: "#1A56DB", border: "#93C5FD" },
  "In Progress":{ bg: "#FFF0E6", color: "#C05621", border: "#FDBA74" },
  Completed:   { bg: "#E6F9F0", color: "#166534", border: "#6EE7B7" },
  Paid:        { bg: "#D1FAE5", color: "#065F46", border: "#34D399" },
};

const SURAT_CENTER = { lat: 21.1702, lng: 72.8311, city: "Surat, Gujarat" };
const SURAT_RADIUS_KM = 30;

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371, dLat = (lat2-lat1)*Math.PI/180, dLng = (lng2-lng1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function inSurat(lat, lng) { return haversine(lat, lng, SURAT_CENTER.lat, SURAT_CENTER.lng) <= SURAT_RADIUS_KM; }

let idCounter = 1;

const inp = { width:"100%", boxSizing:"border-box", padding:"9px 12px", borderRadius:8, border:"0.5px solid var(--color-border-secondary)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)", marginBottom:10 };
const card = { background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:12, padding:"1rem 1.25rem", marginBottom:12 };
const btn = (bg="#1A56DB",color="#fff") => ({ background:bg, color, border:"none", borderRadius:8, padding:"9px 18px", fontSize:14, cursor:"pointer", fontWeight:500 });
const tabBtn = (active) => ({ flex:1, padding:"8px 0", fontSize:13, cursor:"pointer", borderRadius:8, border:`0.5px solid ${active?"#93C5FD":"var(--color-border-secondary)"}`, background:active?"#EEF3FF":"transparent", color:active?"#1A56DB":"var(--color-text-primary)", fontWeight:active?500:400 });

function Badge({ status }) {
  const c = STATUS[status]||{};
  return <span style={{ background:c.bg, color:c.color, border:`0.5px solid ${c.border}`, borderRadius:20, padding:"3px 11px", fontSize:12, fontWeight:500 }}>{status}</span>;
}

function Toast({ msg }) {
  if (!msg) return null;
  return <div style={{ position:"fixed", bottom:24, left:"50%", transform:"translateX(-50%)", background:"#1A3A8F", color:"#fff", borderRadius:24, padding:"10px 22px", fontSize:14, fontWeight:500, zIndex:300, whiteSpace:"nowrap", boxShadow:"0 4px 16px rgba(0,0,0,0.18)" }}>{msg}</div>;
}

function LocBar({ loc, loading }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, background:"#EEF3FF", borderRadius:8, padding:"7px 12px", marginBottom:14, fontSize:13 }}>
      <span>📍</span>
      {loading
        ? <span style={{ color:"#1A56DB" }}>Detecting location...</span>
        : <span style={{ color:"#1A56DB", fontWeight:500 }}>{loc?.city} &mdash; {loc?.lat?.toFixed(4)}, {loc?.lng?.toFixed(4)}</span>}
      {loc && !inSurat(loc.lat, loc.lng) && <span style={{ marginLeft:"auto", color:"#C05621", fontSize:12 }}>⚠ Outside Surat</span>}
      {loc && inSurat(loc.lat, loc.lng) && <span style={{ marginLeft:"auto", color:"#166534", fontSize:12 }}>✓ Surat zone</span>}
    </div>
  );
}

function PayModal({ order, onPay, onClose }) {
  const [method, setMethod] = useState("upi");
  const [done, setDone] = useState(false);
  const pay = () => { setDone(true); setTimeout(() => onPay(method), 1200); };
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"flex-end", justifyContent:"center", zIndex:200 }}>
      <div style={{ background:"var(--color-background-primary)", borderRadius:"16px 16px 0 0", padding:"1.5rem", width:"100%", maxWidth:560 }}>
        {done ? (
          <div style={{ textAlign:"center", padding:"2rem 0" }}>
            <div style={{ fontSize:48 }}>✅</div>
            <p style={{ fontWeight:500, color:"#166534", fontSize:16 }}>Payment Successful!</p>
            <p style={{ fontSize:13, color:"var(--color-text-secondary)" }}>₹{order.budget} paid via {method.toUpperCase()}</p>
          </div>
        ) : (
          <>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
              <span style={{ fontWeight:500, fontSize:16 }}>Pay for Task</span>
              <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"var(--color-text-secondary)" }}>✕</button>
            </div>
            <div style={{ background:"var(--color-background-secondary)", borderRadius:10, padding:"12px 16px", marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Service</span>
                <span style={{ fontSize:13 }}>{CATEGORIES.find(c=>c.id===order.category)?.label}</span>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Provider</span>
                <span style={{ fontSize:13 }}>{order.acceptedBy || "—"}</span>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", borderTop:"0.5px solid var(--color-border-tertiary)", marginTop:8, paddingTop:8 }}>
                <span style={{ fontWeight:500 }}>Total</span>
                <span style={{ fontWeight:500, color:"#1A56DB", fontSize:16 }}>₹{order.budget}</span>
              </div>
            </div>
            <div style={{ display:"flex", gap:8, marginBottom:16 }}>
              {[["upi","💳","UPI"],["cash","💵","Cash"],["card","🏦","Card"]].map(([id,icon,label]) => (
                <button key={id} onClick={()=>setMethod(id)} style={{ ...tabBtn(method===id), display:"flex", flexDirection:"column", alignItems:"center", gap:4, padding:"10px 0" }}>
                  <span style={{ fontSize:20 }}>{icon}</span>
                  <span style={{ fontSize:12 }}>{label}</span>
                </button>
              ))}
            </div>
            <button style={{ ...btn("#1A56DB"), width:"100%", padding:12, fontSize:15 }} onClick={pay}>Pay ₹{order.budget} →</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState(null);
  const [loc, setLoc] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("browse");
  const [provTab, setProvTab] = useState("open");
  const [form, setForm] = useState({ category:"", desc:"", budget:"" });
  const [provName, setProvName] = useState("");
  const [provReady, setProvReady] = useState(false);
  const [payOrder, setPayOrder] = useState(null);
  const [toast, setToast] = useState("");
  const [posting, setPosting] = useState(false);

  const showToast = (m) => { setToast(m); setTimeout(()=>setToast(""),2800); };

  const detectLoc = (cb) => {
    setLocLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        p => { const l={lat:p.coords.latitude,lng:p.coords.longitude,city:"Your Location"}; setLoc(l); setLocLoading(false); cb&&cb(l); },
        () => { setLoc(SURAT_CENTER); setLocLoading(false); cb&&cb(SURAT_CENTER); }
      );
    } else { setLoc(SURAT_CENTER); setLocLoading(false); cb&&cb(SURAT_CENTER); }
  };

  const selectRole = (r) => { setRole(r); detectLoc(); };

  const submitOrder = () => {
    if (!form.category||!form.desc||!form.budget||!loc) return;
    if (!inSurat(loc.lat, loc.lng)) { showToast("⚠ TASSK is currently only available in Surat"); return; }
    setPosting(true);
    const o = { id: idCounter++, ...form, status:"Open", lat:loc.lat, lng:loc.lng, city:loc.city, time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}), acceptedBy:null, paymentMethod:null };
    setTimeout(() => {
      setOrders(prev=>[o,...prev]);
      setForm({category:"",desc:"",budget:""});
      setPosting(false);
      setTab("requests");
      showToast("✅ Task posted! Providers in Surat can now see it.");
    }, 800);
  };

  const acceptJob = (id) => {
    setOrders(prev=>prev.map(o=>o.id===id && o.status==="Open" ? {...o, status:"Accepted", acceptedBy:provName} : o));
    showToast(`✅ You accepted the job!`);
    setProvTab("mine");
  };

  const updateStatus = (id, st) => setOrders(prev=>prev.map(o=>o.id===id?{...o,status:st}:o));
  const handlePay = (id, method) => { setOrders(prev=>prev.map(o=>o.id===id?{...o,status:"Paid",paymentMethod:method}:o)); setPayOrder(null); showToast("💳 Payment complete! Thank you."); };

  // All open jobs visible to any provider in Surat
  const openJobs = orders.filter(o=>o.status==="Open");
  const myJobs = orders.filter(o=>o.acceptedBy===provName && ["Accepted","In Progress","Completed","Paid"].includes(o.status));

  const JobCard = ({ o, isProvider }) => (
    <div style={card}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ fontSize:22 }}>{CATEGORIES.find(c=>c.id===o.category)?.icon}</span>
          <div>
            <span style={{ fontWeight:500, fontSize:14 }}>{CATEGORIES.find(c=>c.id===o.category)?.label}</span>
            <span style={{ fontSize:11, color:"var(--color-text-tertiary)", marginLeft:8 }}>#{o.id} · {o.time}</span>
          </div>
        </div>
        <Badge status={o.status} />
      </div>

      <p style={{ fontSize:13, color:"var(--color-text-secondary)", margin:"0 0 8px" }}>{o.desc}</p>

      <div style={{ display:"flex", gap:12, flexWrap:"wrap", fontSize:12, color:"var(--color-text-tertiary)", marginBottom:10 }}>
        <span>📍 {o.city}</span>
        <span>💰 ₹{o.budget}</span>
        {o.acceptedBy && <span>👤 {o.acceptedBy}</span>}
        {o.paymentMethod && <span>✅ Paid via {o.paymentMethod.toUpperCase()}</span>}
      </div>

      {isProvider && o.status==="Open" && (
        <button style={{ ...btn("#1A56DB"), width:"100%" }} onClick={()=>acceptJob(o.id)}>Accept Job</button>
      )}
      {isProvider && o.status==="Accepted" && o.acceptedBy===provName && (
        <button style={{ ...btn("#C05621"), width:"100%" }} onClick={()=>updateStatus(o.id,"In Progress")}>Start Work</button>
      )}
      {isProvider && o.status==="In Progress" && o.acceptedBy===provName && (
        <button style={{ ...btn("#166534"), width:"100%" }} onClick={()=>updateStatus(o.id,"Completed")}>Mark Complete ✓</button>
      )}
      {!isProvider && o.status==="Completed" && (
        <button style={{ ...btn("#166534"), width:"100%" }} onClick={()=>setPayOrder(o)}>Pay ₹{o.budget} →</button>
      )}
      {o.status==="Paid" && (
        <div style={{ background:"#D1FAE5", borderRadius:8, padding:"8px 12px", fontSize:13, color:"#065F46", fontWeight:500 }}>✅ Payment received · Job closed</div>
      )}
    </div>
  );

  // ─── ROLE SELECTION ───
  if (!role) return (
    <div style={{ maxWidth:480, margin:"0 auto", padding:"3rem 1rem", textAlign:"center" }}>
      <div style={{ fontWeight:700, fontSize:34, color:"#1A56DB", letterSpacing:-1, marginBottom:4 }}>TASSK</div>
      <p style={{ color:"var(--color-text-secondary)", fontSize:14, marginBottom:6 }}>Services at your fingertips</p>
      <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:"#EEF3FF", borderRadius:20, padding:"5px 16px", fontSize:12, color:"#1A56DB", marginBottom:10 }}>
        📍 Surat-wide marketplace · Open to all providers
      </div>
      <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:"#FFF7E6", borderRadius:20, padding:"5px 16px", fontSize:12, color:"#B8860B", marginBottom:28, marginLeft:6 }}>
        💳 Instant payment · ⚡ First come first serve
      </div>
      <p style={{ fontWeight:500, fontSize:15, marginBottom:16 }}>Who are you?</p>
      <div style={{ display:"flex", gap:14 }}>
        {[{r:"customer",icon:"🙋",title:"Customer",sub:"Post a task, any provider can help"},
          {r:"provider",icon:"🛠️",title:"Provider",sub:"See all open jobs in Surat & earn"}
        ].map(({r,icon,title,sub})=>(
          <div key={r} onClick={()=>selectRole(r)} style={{ ...card, flex:1, cursor:"pointer", padding:"2rem 1rem", textAlign:"center", marginBottom:0 }}>
            <div style={{ fontSize:38, marginBottom:10 }}>{icon}</div>
            <div style={{ fontWeight:500, fontSize:15 }}>{title}</div>
            <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginTop:4 }}>{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );

  // ─── PROVIDER VIEW ───
  if (role==="provider") return (
    <div style={{ maxWidth:560, margin:"0 auto", padding:"1.5rem 1rem" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
        <span style={{ fontWeight:700, fontSize:22, color:"#1A56DB" }}>TASSK</span>
        <button style={{ ...btn("transparent","var(--color-text-secondary)"), border:"0.5px solid var(--color-border-secondary)", padding:"5px 10px", fontSize:12 }} onClick={()=>{setRole(null);setProvReady(false);}}>Switch Role</button>
      </div>

      {!provReady ? (
        <div style={card}>
          <p style={{ fontWeight:500, fontSize:16, marginBottom:4 }}>Join as a Provider</p>
          <p style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:16 }}>Enter your name and go live — you'll see <b>all open tasks</b> posted anywhere in Surat.</p>
          <label style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Your name</label>
          <input value={provName} onChange={e=>setProvName(e.target.value)} placeholder="E.g. Ravi Kumar" style={inp} />
          <div style={{ background:"#EEF3FF", borderRadius:8, padding:"8px 12px", fontSize:12, color:"#1A56DB", marginBottom:14 }}>
            📍 Any service · All of Surat · First to accept gets the job
          </div>
          <button style={{ ...btn("#1A56DB"), width:"100%", padding:11, fontSize:15 }} onClick={()=>{
            if (!provName.trim()) return;
            detectLoc(()=>setProvReady(true));
          }}>{locLoading?"Detecting location...":"Go Live in Surat 🚀"}</button>
        </div>
      ) : (
        <>
          <LocBar loc={loc} loading={locLoading} />

          <div style={{ background:"#EEF3FF", borderRadius:10, padding:"10px 14px", marginBottom:14, display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:38, height:38, borderRadius:"50%", background:"#1A56DB", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, fontSize:16 }}>
              {provName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight:500, fontSize:14, color:"#1A56DB" }}>{provName}</div>
              <div style={{ fontSize:12, color:"#1A56DB", opacity:0.75 }}>Any service · Surat-wide</div>
            </div>
            <div style={{ marginLeft:"auto", background:"#D1FAE5", color:"#065F46", fontSize:11, borderRadius:20, padding:"3px 10px", fontWeight:500 }}>● Live</div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:14 }}>
            {[
              {label:"Open in Surat", val:openJobs.length, bg:"#EEF3FF", color:"#1A56DB"},
              {label:"My Active", val:myJobs.filter(o=>["Accepted","In Progress"].includes(o.status)).length, bg:"#FFF0E6", color:"#C05621"},
              {label:"Completed", val:myJobs.filter(o=>["Completed","Paid"].includes(o.status)).length, bg:"#E6F9F0", color:"#166534"},
            ].map(s=>(
              <div key={s.label} style={{ background:s.bg, borderRadius:10, padding:"12px 8px", textAlign:"center" }}>
                <div style={{ fontSize:22, fontWeight:700, color:s.color }}>{s.val}</div>
                <div style={{ fontSize:11, color:s.color, opacity:0.85 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display:"flex", gap:8, marginBottom:14 }}>
            <button style={tabBtn(provTab==="open")} onClick={()=>setProvTab("open")}>Open Jobs ({openJobs.length})</button>
            <button style={tabBtn(provTab==="mine")} onClick={()=>setProvTab("mine")}>My Jobs ({myJobs.length})</button>
          </div>

          {provTab==="open" && (openJobs.length===0
            ? <div style={{ textAlign:"center", padding:"3rem 0", color:"var(--color-text-tertiary)" }}><div style={{ fontSize:36 }}>🔍</div><p>No open jobs in Surat right now.</p><p style={{ fontSize:13 }}>Check back soon — new tasks appear here instantly.</p></div>
            : openJobs.map(o=><JobCard key={o.id} o={o} isProvider={true}/>)
          )}
          {provTab==="mine" && (myJobs.length===0
            ? <div style={{ textAlign:"center", padding:"3rem 0", color:"var(--color-text-tertiary)" }}><div style={{ fontSize:36 }}>📦</div><p>No jobs accepted yet.</p></div>
            : myJobs.map(o=><JobCard key={o.id} o={o} isProvider={true}/>)
          )}
        </>
      )}
      <Toast msg={toast}/>
    </div>
  );

  // ─── CUSTOMER VIEW ───
  return (
    <div style={{ maxWidth:560, margin:"0 auto", padding:"1.5rem 1rem" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
        <span style={{ fontWeight:700, fontSize:22, color:"#1A56DB" }}>TASSK</span>
        <button style={{ ...btn("transparent","var(--color-text-secondary)"), border:"0.5px solid var(--color-border-secondary)", padding:"5px 10px", fontSize:12 }} onClick={()=>setRole(null)}>Switch Role</button>
      </div>

      <LocBar loc={loc} loading={locLoading}/>

      <div style={{ display:"flex", gap:8, marginBottom:14 }}>
        {["browse","post","requests"].map(t=>(
          <button key={t} style={tabBtn(tab===t)} onClick={()=>setTab(t)}>
            {t==="browse"?"Browse":t==="post"?"Post Task":`My Tasks (${orders.length})`}
          </button>
        ))}
      </div>

      {tab==="browse" && (
        <>
          <p style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:12 }}>What do you need help with?</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
            {CATEGORIES.map(c=>(
              <div key={c.id} onClick={()=>{setForm(f=>({...f,category:c.id}));setTab("post");}}
                style={{ ...card, textAlign:"center", cursor:"pointer", padding:"1.2rem 0.5rem", marginBottom:0 }}>
                <div style={{ fontSize:26 }}>{c.icon}</div>
                <div style={{ fontSize:12, fontWeight:500, marginTop:6 }}>{c.label}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab==="post" && (
        <div style={card}>
          <p style={{ fontWeight:500, fontSize:15, marginBottom:14 }}>Post a task in Surat</p>
          <label style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Category</label>
          <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={inp}>
            <option value="">Select category</option>
            {CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
          </select>
          <label style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Describe your task</label>
          <textarea value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))} placeholder="E.g. Need someone to fix a leaking tap..." rows={3} style={{ ...inp, resize:"vertical" }}/>
          <label style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Your budget (₹)</label>
          <input type="number" value={form.budget} onChange={e=>setForm(f=>({...f,budget:e.target.value}))} placeholder="E.g. 500" style={inp}/>
          <div style={{ background:"#EEF3FF", borderRadius:8, padding:"8px 12px", fontSize:12, color:"#1A56DB", marginBottom:12 }}>
            📍 Visible to <b>all providers</b> in Surat · First to accept gets your job
          </div>
          <button style={{ ...btn(posting?"#888":"#1A56DB"), width:"100%", padding:11, fontSize:15 }} onClick={submitOrder} disabled={posting}>
            {posting?"Posting...":"Post to Surat Marketplace →"}
          </button>
        </div>
      )}

      {tab==="requests" && (
        orders.length===0
          ? <div style={{ textAlign:"center", padding:"3rem 0", color:"var(--color-text-tertiary)" }}><div style={{ fontSize:36 }}>📋</div><p>No tasks posted yet.</p><button style={btn()} onClick={()=>setTab("post")}>Post your first task</button></div>
          : orders.map(o=><JobCard key={o.id} o={o} isProvider={false}/>)
      )}

      {payOrder && <PayModal order={payOrder} onPay={m=>handlePay(payOrder.id,m)} onClose={()=>setPayOrder(null)}/>}
      <Toast msg={toast}/>
    </div>
  );
}