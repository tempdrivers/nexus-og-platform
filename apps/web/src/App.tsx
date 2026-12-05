import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";

const API = (import.meta as any).env?.VITE_API_BASE_URL || "https://nexus-og-api.onrender.com";

type News = { id: string; title: string; body: string; tag: string; date: string };
type Status = { service: string; status: string; detail: string };
type Catalog = { id: string; name: string; type: string; rarity: string; image: string; description: string };

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function Nav() {
  return (
    <div className="nav">
      <div className="wrap nav-inner">
        <Link to="/" className="brand"><div className="mark">N</div><div>NEXUS OG</div></Link>
        <div className="links">
          <Link to="/">Home</Link>
          <Link to="/catalog">Catalog</Link>
          <Link to="/status">Status</Link>
          <Link to="/admin">Admin</Link>
          <a href="https://github.com" onClick={(e)=>e.preventDefault()} style={{opacity:.6}}>v20.00 CL-19458861</a>
        </div>
      </div>
    </div>
  );
}

function Home() {
  const [news, setNews] = useState<News[]>([]);
  useEffect(() => { getJson<{items:News[]}>("/v1/news").then(d=>setNews(d.items||[])).catch(()=>{}); }, []);
  return (
    <div>
      <div className="wrap hero">
        <div className="kicker">FORTNITE 20.00 / CHAPTER 3 SEASON 2 / ONLINE PLATFORM</div>
        <h1>NEXUS OG<br /><span>LAUNCHER & PLATFORM</span></h1>
        <p className="lead">
          A premium management platform for an existing Fortnite 20.00 (CL-19458861) installation.
          Verify your build, manage settings, browse the catalog, and access platform services — with no game files redistributed.
        </p>
        <div className="actions">
          <a className="btn primary" href="#download">Download NEXUS-OG-SETUP.msi</a>
          <Link className="btn" to="/status">Platform Status</Link>
          <Link className="btn" to="/admin">Admin Dashboard</Link>
        </div>
      </div>

      <div className="wrap grid">
        <div className="card"><h3>Verified Build Detection</h3><p>Detects the exact Fortnite 20.00-CL-19458861 install from local files like <code>Cloud/cloudcontent.json</code> and required binaries. No silent updates.</p></div>
        <div className="card"><h3>Premium Windows Launcher</h3><p>Tauri 2 + React desktop launcher with a futuristic animated UI, settings persistence, install verification, and safe direct launch of the existing client.</p></div>
        <div className="card"><h3>Online Platform Backend</h3><p>NestJS + PostgreSQL backend for accounts, profiles, catalog, stats, news, and admin controls. Deployable on free online hosting.</p></div>
      </div>

      <div className="wrap section">
        <h2>Latest Updates</h2>
        <p className="sub">Live news from the NEXUS API ({API}).</p>
        <div className="list">
          {news.length ? news.map(n => (
            <div className="item" key={n.id}>
              <div className="pill">{n.tag}</div>
              <div className="t">{n.title}</div>
              <div className="m">{n.body}</div>
              <div className="m" style={{marginTop:8, opacity:.7}}>{n.date}</div>
            </div>
          )) : <div className="item"><div className="m">No live news loaded yet. Deploy the backend to enable live platform content.</div></div>}
        </div>
      </div>

      <div className="wrap section" id="download">
        <h2>Download</h2>
        <p className="sub">The end user installs only the launcher. Fortnite game files are not included.</p>
        <div className="card">
          <h3>NEXUS-OG-SETUP.msi</h3>
          <p style={{marginBottom:12}}>Windows installer for the NEXUS OG Launcher. After install, select your existing compatible Fortnite 20.00 folder.</p>
          <div className="notice">Distribution note: publish the MSI on your release page (GitHub Releases / website). This source package includes the Tauri/WiX installer configuration to build the MSI.</div>
        </div>
      </div>

      <div className="wrap footer">
        <div><strong>Compliance:</strong> NEXUS OG does not distribute Fortnite files, does not bypass Epic authentication/anti-cheat, does not inject DLLs, and does not modify hosts files.</div>
        <div style={{marginTop:8}}>Not affiliated with or endorsed by Epic Games, Inc. Fortnite is a trademark of Epic Games, Inc.</div>
      </div>
    </div>
  );
}

function CatalogPage() {
  const [items, setItems] = useState<Catalog[]>([]);
  useEffect(() => { getJson<{items:Catalog[]}>("/v1/catalog").then(d=>setItems(d.items||[])).catch(()=>{}); }, []);
  return (
    <div className="wrap section" style={{paddingTop:32}}>
      <h2>Cosmetic Catalog</h2>
      <p className="sub">Metadata catalog for authorized/private NEXUS test environments. No real Epic-account unlocks.</p>
      <div className="grid">
        {items.map(item => (
          <div className="card" key={item.id}>
            {item.image && <img src={item.image} alt={item.name} style={{width:"100%",aspectRatio:"1/1",objectFit:"cover",borderRadius:10,marginBottom:12,background:"#101a2a"}} onError={(e)=>{(e.target as HTMLImageElement).style.display='none';}} />}
            <div className="pill">{item.rarity}</div>
            <h3>{item.name}</h3>
            <p>{item.type} — {item.description || "Catalog item."}</p>
          </div>
        ))}
        {!items.length && <div className="card"><p>Catalog unavailable. Deploy the backend API to load live catalog data.</p></div>}
      </div>
    </div>
  );
}

function StatusPage() {
  const [items, setItems] = useState<Status[]>([]);
  useEffect(() => { getJson<{items:Status[]}>("/v1/status").then(d=>setItems(d.items||[])).catch(()=>{}); }, []);
  return (
    <div className="wrap section" style={{paddingTop:32}}>
      <h2>Platform Status</h2>
      <p className="sub">Live status from {API}.</p>
      <div className="list">
        {items.map(s => (
          <div className="item" key={s.service}>
            <div className="t">{s.service} <span style={{color:s.status==="operational"?"#35e6a2":s.status==="degraded"?"#ffbf69":s.status==="offline"?"#ff6b7a":"#8ea6bf", fontSize:12, marginLeft:8}}>{s.status}</span></div>
            <div className="m">{s.detail}</div>
          </div>
        ))}
        {!items.length && <div className="item"><div className="m">Unable to load status. Ensure the backend is deployed and CORS allows this origin.</div></div>}
      </div>
    </div>
  );
}

function AdminPage() {
  const [token, setToken] = useState(localStorage.getItem("nexus_admin_token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [overview, setOverview] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsBody, setNewsBody] = useState("");

  const authedFetch = async (path: string, opts: RequestInit = {}) => {
    const res = await fetch(`${API}${path}`, { ...opts, headers: { "Content-Type":"application/json", ...(opts.headers||{}), Authorization: `Bearer ${token}` } });
    const data = await res.json().catch(()=> ({}));
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  };

  const loadOverview = async () => {
    try { setOverview(await authedFetch("/v1/admin/overview")); setMsg(""); }
    catch (e:any) { setMsg(e.message); }
  };
  useEffect(() => { if (token) loadOverview(); }, [token]);

  const login = async (e: any) => {
    e.preventDefault();
    setMsg("");
    try {
      const res = await fetch(`${API}/v1/auth/login`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      if (data.user?.role !== "ADMIN") throw new Error("This account is not an admin. Create an admin user in the database (role=ADMIN).");
      localStorage.setItem("nexus_admin_token", data.token);
      setToken(data.token);
      setMsg("Logged in.");
    } catch (e:any) { setMsg(e.message); }
  };

  const createNews = async (e:any) => {
    e.preventDefault();
    try {
      await authedFetch("/v1/admin/news", { method:"POST", body: JSON.stringify({ title: newsTitle, body: newsBody, tag: "PLATFORM" }) });
      setNewsTitle(""); setNewsBody(""); setMsg("News post created."); loadOverview();
    } catch (e:any) { setMsg(e.message); }
  };

  return (
    <div className="wrap section" style={{paddingTop:32}}>
      <h2>Admin Dashboard</h2>
      <p className="sub">Secure role-based admin controls for the NEXUS platform. (Requires deployed backend + ADMIN account.)</p>
      {msg && <div className="notice" style={{marginBottom:16}}>{msg}</div>}

      {!token ? (
        <div className="card" style={{maxWidth:520}}>
          <h3>Admin Sign In</h3>
          <p style={{marginBottom:14}}>Use a NEXUS platform admin account.</p>
          <form className="form" onSubmit={login}>
            <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <button className="btn primary" type="submit">Sign In</button>
          </form>
        </div>
      ) : (
        <>
          <div className="actions" style={{marginTop:0, marginBottom:16}}>
            <button className="btn" onClick={loadOverview}>Refresh</button>
            <button className="btn" onClick={() => { localStorage.removeItem("nexus_admin_token"); setToken(""); setOverview(null); }}>Sign Out</button>
          </div>
          <div className="admin-grid">
            <div className="stat"><div className="k">Users</div><div className="v">{overview?.users ?? "—"}</div></div>
            <div className="stat"><div className="k">Catalog Items</div><div className="v">{overview?.catalog ?? "—"}</div></div>
            <div className="stat"><div className="k">News Posts</div><div className="v">{overview?.news ?? "—"}</div></div>
            <div className="stat"><div className="k">Target Build</div><div className="v" style={{fontSize:22}}>{overview?.targetBuild ?? "20.00-CL-19458861"}</div></div>
          </div>

          <div className="grid" style={{gridTemplateColumns:"1fr 1fr"}}>
            <div className="card">
              <h3>Publish News</h3>
              <form className="form" onSubmit={createNews}>
                <input placeholder="Title" value={newsTitle} onChange={e=>setNewsTitle(e.target.value)} />
                <textarea placeholder="Body" value={newsBody} onChange={e=>setNewsBody(e.target.value)} />
                <button className="btn primary" type="submit">Publish</button>
              </form>
            </div>
            <div className="card">
              <h3>Managed Modules</h3>
              <div className="list">
                {["Accounts & Profiles","Cosmetic Catalog","Shop / Rotations (data model)","Arena & Endgame config (metadata)","Friends / Parties (API)","Statistics / Leaderboards","Server Status","Audit Logs"].map(x=>(
                  <div className="item" key={x}><div className="t">{x}</div><div className="m">Managed via NEXUS backend API / database. Unsupported live-game controls remain disabled.</div></div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0,0); }, [loc.pathname]);
  return (
    <div>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/status" element={<StatusPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </div>
  );
}
