import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle, BadgeCheck, CheckCircle2, Download, ExternalLink, FolderOpen, Globe, HardDrive,
  Info, Lock, Play, RefreshCw, Search, Shield, Terminal, Wrench, XCircle, User, MapPin, Server, Database
} from "lucide-react";
import type { CosmeticItem, InstallStatus, LauncherSettings, LeaderboardEntry, NewsItem, ServerStatus, SystemInfo, TargetBuild } from "./lib/types";

function cx(...v: Array<string | false | null | undefined>) { return v.filter(Boolean).join(" "); }
function fmtBytes(bytes: number) { if (!bytes) return "—"; const gb = bytes / (1024**3); if (gb >= 1) return `${gb.toFixed(2)} GB (sampled)`; return `${(bytes/(1024**2)).toFixed(0)} MB (sampled)`; }
function toneForCompat(c?: string): "good"|"warn"|"bad"|"muted" { if (c==="compatible") return "good"; if (c==="mismatch") return "warn"; if (c==="missing") return "bad"; return "muted"; }
function labelCompat(c?: string) { return ({compatible:"Compatible", mismatch:"Version mismatch", unknown:"Not verified", missing:"Missing / invalid"} as any)[c||""] || "Not verified"; }

function Badge({ tone, children }: { tone: "good"|"warn"|"bad"|"muted"|"cyan"; children: React.ReactNode }) {
  return <span className={cx("badge", `badge-${tone}`)}>{children}</span>;
}
function Glass({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cx("glass", className)}>{children}</div>;
}
function SectionHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="section-head">
      <div>
        <div className="section-kicker">NEXUS OG / FORTNITE 20.00</div>
        <h1 className="section-title">{title}</h1>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      {right && <div className="section-head-right">{right}</div>}
    </div>
  );
}
function StatCard({ label, value, hint, tone="cyan" }: { label: string; value: string; hint?: string; tone?: "cyan"|"good"|"warn"|"bad" }) {
  return (
    <Glass className="stat-card">
      <div className="stat-label">{label}</div>
      <div className={cx("stat-value", `tone-${tone}`)}>{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </Glass>
  );
}

export function HomePage({ install, settings, target, onLaunch, onVerify, busy, news, newsSource, statuses, statusSource }: {
  install: InstallStatus | null; settings: LauncherSettings | null; target: TargetBuild | null;
  onLaunch: () => void; onVerify: () => void; busy: string | null; news: NewsItem[]; newsSource: string; statuses: ServerStatus[]; statusSource: string;
}) {
  const compat = install?.compatibility || "unknown";
  return (
    <div className="page">
      <SectionHead title="Command Center" sub="Manage your existing Fortnite 20.00 installation, verify compatibility, and access NEXUS platform services." right={
        <div className="row">
          <button className="btn btn-ghost" onClick={onVerify} disabled={busy==="verify"}><RefreshCw size={16} /><span>{busy==="verify"?"Verifying...":"Verify Install"}</span></button>
          <button className="btn btn-primary" onClick={onLaunch} disabled={busy==="launch"}><Play size={16} /><span>{busy==="launch"?"Launching...":"Launch"}</span></button>
        </div>
      } />

      <div className="hero-grid">
        <Glass className="hero-card">
          <div className="hero-bg">
            <div className="hero-bg-image" />
            <div className="hero-bg-scan" />
            <div className="hero-bg-fade" />
          </div>
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-line" />CHAPTER 3 SEASON 2 // TARGET BUILD</div>
            <h2 className="hero-title">FORTNITE <span className="accent">20.00</span></h2>
            <p className="hero-text">
              NEXUS OG manages your existing, legitimately obtained Fortnite installation. No game files are distributed, modified, or patched.
            </p>
            <div className="hero-meta">
              <div className="meta-pill"><span className="meta-k">BUILD</span><span className="meta-v">CL-19458861</span></div>
              <div className="meta-pill"><span className="meta-k">STATUS</span><span className="meta-v" style={{color: compat==="compatible"?"var(--good)":compat==="mismatch"?"var(--warn)":"var(--muted)"}}>{labelCompat(compat)}</span></div>
              <div className="meta-pill"><span className="meta-k">MODE</span><span className="meta-v">ONLINE PLATFORM</span></div>
            </div>
            <div className="hero-actions">
              <motion.button className="play-btn" onClick={onLaunch} disabled={busy==="launch"} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <span className="play-btn-glow" />
                <span className="play-btn-inner">
                  <Play size={22} fill="currentColor" />
                  <span>{busy==="launch" ? "LAUNCHING..." : "PLAY 20.00"}</span>
                </span>
              </motion.button>
              <div className="hero-note">
                <Shield size={14} />
                <span>Direct launch only. No injection, no auth bypass, no hosts file changes.</span>
              </div>
            </div>
          </div>
        </Glass>

        <Glass className="status-panel">
          <div className="panel-title">Installation Status</div>
          <div className="status-rows">
            <div className="status-row"><span>Selected path</span><span className="mono truncate">{install?.path || settings?.installPath || "Not selected"}</span></div>
            <div className="status-row"><span>Detected build</span><span className="mono">{install?.buildVersion || "—"}</span></div>
            <div className="status-row"><span>Version / CL</span><span className="mono">{install?.detectedVersion || "—"} / {install?.detectedCl || "—"}</span></div>
            <div className="status-row"><span>Compatibility</span><Badge tone={toneForCompat(compat)}>{labelCompat(compat)}</Badge></div>
            <div className="status-row"><span>Size (sampled)</span><span>{fmtBytes(install?.installSizeBytes || 0)}</span></div>
          </div>
          <div className="panel-divider" />
          <div className="panel-title">Platform Services <span className="muted small">({statusSource})</span></div>
          <div className="service-list">
            {statuses.slice(0,4).map((s) => (
              <div className="service-item" key={s.service}>
                <span className="dot" style={{ background: s.status==="operational"?"var(--good)":s.status==="degraded"?"var(--warn)":s.status==="offline"?"var(--bad)":"var(--muted)" }} />
                <span className="service-name">{s.service}</span>
                <span className="service-state">{s.status}</span>
              </div>
            ))}
          </div>
        </Glass>
      </div>

      <div className="grid-3">
        <StatCard label="Target Version" value={target?.version || "20.00"} hint="Fortnite Chapter 3 Season 2" />
        <StatCard label="Target CL" value={target?.cl || "19458861"} hint="Exact build identifier" tone={install?.isTargetBuild ? "good" : "warn"} />
        <StatCard label="Platform Mode" value="Online" hint={`API: ${newsSource === "online" ? "connected" : "not connected (fallback cache)"}`} tone={newsSource === "online" ? "good" : "warn"} />
      </div>

      <div className="section-split">
        <div>
          <div className="subhead">Latest Updates <span className="muted small">({newsSource})</span></div>
          <div className="news-list">
            {news.slice(0,3).map((n) => (
              <Glass className="news-card" key={n.id}>
                <div className="news-tag">{n.tag}</div>
                <div className="news-title">{n.title}</div>
                <div className="news-body">{n.body}</div>
                <div className="news-date">{n.date}</div>
              </Glass>
            ))}
          </div>
        </div>
        <div>
          <div className="subhead">Safety & Compliance</div>
          <Glass className="info-card">
            <ul className="check-list">
              <li><CheckCircle2 size={16} className="ic-good" /> Uses your existing local Fortnite install</li>
              <li><CheckCircle2 size={16} className="ic-good" /> No Fortnite files bundled or downloaded</li>
              <li><CheckCircle2 size={16} className="ic-good" /> No anti-cheat/auth bypass or DLL injection</li>
              <li><CheckCircle2 size={16} className="ic-good" /> No hosts file changes</li>
              <li><CheckCircle2 size={16} className="ic-good" /> Online platform endpoints (no localhost dependency)</li>
              <li><AlertTriangle size={16} className="ic-warn" /> Real matchmaking is not faked in this UI</li>
            </ul>
          </Glass>
        </div>
      </div>
    </div>
  );
}


export function PlayPage({ install, settings, onLaunch, onVerify, busy, onOpenFolder }: {
  install: InstallStatus | null; settings: LauncherSettings | null; onLaunch: () => void; onVerify: () => void; busy: string | null; onOpenFolder: () => void;
}) {
  const compat = install?.compatibility || "unknown";
  const canLaunch = compat === "compatible";
  return (
    <div className="page">
      <SectionHead title="Play" sub="Launch the actual Fortnite 20.00 client from your verified local installation." />
      <div className="play-layout">
        <Glass className="play-hero">
          <div className="play-hero-inner">
            <div className="eyebrow"><span className="eyebrow-line" />READY CHECK</div>
            <h2 className="hero-title small">LAUNCH <span className="accent">FORTNITE 20.00</span></h2>
            <p className="hero-text">NEXUS validates the selected install before launch. If the build is not the verified 20.00-CL-19458861 target, launch is blocked.</p>
            <div className="check-grid">
              <CheckRow ok={!!install?.path} label="Installation selected" value={install?.path || "No path selected"} />
              <CheckRow ok={!!install?.isValidStructure} label="Required files present" value={install?.isValidStructure ? "Fortnite shipping/launcher binaries found" : "Missing required files"} />
              <CheckRow ok={!!install?.isTargetBuild} label="Target build verified" value={install?.buildVersion || "Build not verified"} />
              <CheckRow ok={true} label="Launch method" value="Direct executable start (no injection / no bypass)" />
            </div>
            <div className="hero-actions">
              <motion.button className="play-btn" onClick={onLaunch} disabled={busy==="launch" || !canLaunch} whileHover={{ scale: canLaunch ? 1.02 : 1 }} whileTap={{ scale: canLaunch ? 0.98 : 1 }} style={{ opacity: canLaunch ? 1 : 0.55, cursor: canLaunch ? "pointer" : "not-allowed" }}>
                <span className="play-btn-glow" />
                <span className="play-btn-inner"><Play size={22} fill="currentColor" /><span>{busy==="launch" ? "LAUNCHING..." : "PLAY"}</span></span>
              </motion.button>
              <button className="btn btn-ghost" onClick={onVerify} disabled={busy==="verify"}><RefreshCw size={16} /><span>{busy==="verify"?"Verifying...":"Re-verify"}</span></button>
              <button className="btn btn-ghost" onClick={onOpenFolder} disabled={!install?.path}><FolderOpen size={16} /><span>Open Folder</span></button>
            </div>
            {!canLaunch && (
              <div className="warn-banner"><AlertTriangle size={16} /><span>Launch is disabled until a verified 20.00-CL-19458861 installation is selected.</span></div>
            )}
            <div className="notice">
              <Info size={16} />
              <span><strong>Important:</strong> NEXUS starts the verified local Fortnite 20.00 executable directly (no injection, no file edits). An Epic-distributed client may hand off to Epic Games Launcher when opened directly — that is the original client's behavior. Real Fortnite matchmaking/online services for 20.00 require an authorized compatible backend environment; NEXUS does not bypass Epic authentication or anti-cheat and does not fake matchmaking.</span>
            </div>
          </div>
        </Glass>
        <Glass className="status-panel">
          <div className="panel-title">Launch Configuration</div>
          <div className="status-rows">
            <div className="status-row"><span>Display name</span><span>{settings?.displayName || "—"}</span></div>
            <div className="status-row"><span>Resolution</span><span className="mono">{settings?.resolution || "—"}</span></div>
            <div className="status-row"><span>Fullscreen</span><span>{settings?.fullscreen ? "Yes" : "No"}</span></div>
            <div className="status-row"><span>Graphics (preference)</span><span>{settings?.graphicsQuality || "—"}</span></div>
            <div className="status-row"><span>Extra args</span><span className="mono truncate">{settings?.launchArgs || "None"}</span></div>
          </div>
          <div className="panel-divider" />
          <div className="panel-title">Pre-launch checks</div>
          <div className="mini-list">
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Verify install path exists</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Verify required binaries</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Verify build CL-19458861</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Block mismatched versions</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> No file modification</div>
          </div>
        </Glass>
      </div>
    </div>
  );
}

function CheckRow({ ok, label, value }: { ok: boolean; label: string; value: string }) {
  return (
    <div className="check-row">
      <div className={cx("check-icon", ok ? "ok" : "bad")}>{ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}</div>
      <div>
        <div className="check-label">{label}</div>
        <div className="check-value mono">{value}</div>
      </div>
    </div>
  );
}

export function VersionsPage({ install, target }: { install: InstallStatus | null; target: TargetBuild | null }) {
  return (
    <div className="page">
      <SectionHead title="Game Versions" sub="NEXUS is configured for a single verified target build. No silent updates or version switching to unsupported builds." />
      <div className="grid-2">
        <Glass className="panel">
          <div className="panel-title">Target Build (Supported)</div>
          <div className="version-card featured">
            <div className="version-badge">TARGET</div>
            <div className="version-name">Fortnite {target?.version || "20.00"}</div>
            <div className="version-sub">Chapter 3 Season 2</div>
            <div className="status-rows" style={{marginTop:16}}>
              <div className="status-row"><span>Build version</span><span className="mono">{target?.buildVersion || "++Fortnite+Release-20.00-CL-19458861"}</span></div>
              <div className="status-row"><span>Content CL</span><span className="mono">{target?.cl || "19458861"}</span></div>
              <div className="status-row"><span>Support level</span><Badge tone="good">Verified target</Badge></div>
              <div className="status-row"><span>Distribution</span><span>User-provided existing install</span></div>
            </div>
          </div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">Detected Installation</div>
          {install?.path ? (
            <div className="status-rows">
              <div className="status-row"><span>Path</span><span className="mono truncate">{install.path}</span></div>
              <div className="status-row"><span>Detected build</span><span className="mono">{install.buildVersion || "Unknown"}</span></div>
              <div className="status-row"><span>Detected version</span><span className="mono">{install.detectedVersion || "—"}</span></div>
              <div className="status-row"><span>Detected CL</span><span className="mono">{install.detectedCl || "—"}</span></div>
              <div className="status-row"><span>Match</span><Badge tone={toneForCompat(install.compatibility)}>{labelCompat(install.compatibility)}</Badge></div>
              <div className="status-row"><span>Checked</span><span className="mono">{new Date(install.checkedAt).toLocaleString()}</span></div>
            </div>
          ) : (
            <div className="empty">No installation selected. Go to Installation to select your Fortnite 20.00 folder.</div>
          )}
          <div className="notice" style={{marginTop:16}}><Info size={16} /><span>NEXUS does not download, patch, or update Fortnite builds. It manages the install you already have.</span></div>
        </Glass>
      </div>
    </div>
  );
}

export function InstallationPage({ install, settings, onPickFolder, onVerify, onOpenFolder, busy }: {
  install: InstallStatus | null; settings: LauncherSettings | null; onPickFolder: () => void; onVerify: () => void; onOpenFolder: () => void; busy: string | null;
}) {
  return (
    <div className="page">
      <SectionHead title="Installation" sub="Select and verify your existing Fortnite 20.00 installation. NEXUS never modifies game files." right={
        <div className="row">
          <button className="btn btn-ghost" onClick={onPickFolder}><FolderOpen size={16} /><span>Select Folder</span></button>
          <button className="btn btn-primary" onClick={onVerify} disabled={busy==="verify"}><RefreshCw size={16} /><span>{busy==="verify"?"Verifying...":"Verify"}</span></button>
        </div>
      } />
      <div className="grid-2">
        <Glass className="panel">
          <div className="panel-title">Selected Install</div>
          <div className="path-box">
            <div className="path-label">Installation path</div>
            <div className="path-value mono">{settings?.installPath || "No folder selected"}</div>
          </div>
          <div className="row" style={{marginTop:14}}>
            <button className="btn btn-ghost" onClick={onPickFolder}><FolderOpen size={16} /><span>Change Folder</span></button>
            <button className="btn btn-ghost" onClick={onOpenFolder} disabled={!install?.path}><ExternalLink size={16} /><span>Open in Explorer</span></button>
          </div>
          <div className="panel-divider" />
          <div className="panel-title">Verification Result</div>
          <div className="status-rows">
            <div className="status-row"><span>Compatibility</span><Badge tone={toneForCompat(install?.compatibility)}>{labelCompat(install?.compatibility)}</Badge></div>
            <div className="status-row"><span>Build version</span><span className="mono">{install?.buildVersion || "—"}</span></div>
            <div className="status-row"><span>Target</span><span className="mono">20.00 / CL-19458861</span></div>
            <div className="status-row"><span>Structure valid</span><span>{install?.isValidStructure ? "Yes" : "No"}</span></div>
            <div className="status-row"><span>Shipping EXE</span><span className="mono truncate">{install?.shippingExe || "—"}</span></div>
          </div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">Missing Files / Warnings</div>
          {install?.missingFiles?.length ? (
            <div className="issue-list">
              {install.missingFiles.map((f, i) => (
                <div className="issue bad" key={i}><XCircle size={15} /><span className="mono">{f}</span></div>
              ))}
            </div>
          ) : (
            <div className="issue good"><CheckCircle2 size={15} /><span>No required files missing.</span></div>
          )}
          <div style={{height:12}} />
          {install?.warnings?.length ? (
            <div className="issue-list">
              {install.warnings.map((w, i) => (
                <div className="issue warn" key={i}><AlertTriangle size={15} /><span>{w}</span></div>
              ))}
            </div>
          ) : (
            <div className="issue good"><CheckCircle2 size={15} /><span>No warnings.</span></div>
          )}
          <div className="notice" style={{marginTop:16}}>
            <Wrench size={16} />
            <span><strong>Repair:</strong> NEXUS cannot download or replace Fortnite game files. If files are missing, restore them from your original legitimate source/backup. NEXUS can only detect and report issues.</span>
          </div>
        </Glass>
      </div>
    </div>
  );
}


export function LockerPage({ catalog, source, apiBaseUrl }: { catalog: CosmeticItem[]; source: string; apiBaseUrl: string }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [selected, setSelected] = useState<CosmeticItem | null>(catalog[0] || null);
  const types = ["All", ...Array.from(new Set(catalog.map(c => c.type)))];
  const filtered = useMemo(() => catalog.filter(c => (type === "All" || c.type === type) && (c.name.toLowerCase().includes(q.toLowerCase()) || c.type.toLowerCase().includes(q.toLowerCase()))), [catalog, q, type]);
  const sel = selected && filtered.find(f => f.id === selected.id) ? selected : (filtered[0] || null);

  return (
    <div className="page">
      <SectionHead title="Locker" sub="Browse the cosmetic catalog and manage NEXUS loadout presets. Real Epic-account cosmetic ownership is not modified." right={<Badge tone={source==="online"?"good":"warn"}>{source === "online" ? "Online catalog" : "Cached catalog"}</Badge>} />
      <div className="locker-layout">
        <Glass className="panel">
          <div className="locker-toolbar">
            <div className="search">
              <Search size={16} />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search cosmetics..." />
            </div>
            <div className="filter-row">
              {types.map(t => <button key={t} className={cx("chip", type===t && "active")} onClick={() => setType(t)}>{t}</button>)}
            </div>
          </div>
          <div className="catalog-grid">
            {filtered.map(item => (
              <button key={item.id} className={cx("cosmetic-card", sel?.id===item.id && "selected")} onClick={() => setSelected(item)}>
                <div className="cosmetic-img-wrap">
                  <img src={item.image} alt={item.name} loading="lazy" onError={(e)=>{ (e.target as HTMLImageElement).style.display='none'; }} />
                  <div className="cosmetic-rarity" data-rarity={item.rarity}>{item.rarity}</div>
                </div>
                <div className="cosmetic-name">{item.name}</div>
                <div className="cosmetic-type">{item.type}</div>
              </button>
            ))}
          </div>
          {filtered.length === 0 && <div className="empty">No cosmetics match your filter.</div>}
        </Glass>
        <Glass className="panel preview-panel">
          <div className="panel-title">Preview</div>
          {sel ? (
            <>
              <div className="preview-image">
                <img src={sel.image} alt={sel.name} onError={(e)=>{ (e.target as HTMLImageElement).style.display='none'; }} />
              </div>
              <div className="preview-name">{sel.name}</div>
              <div className="preview-meta">{sel.type} • {sel.rarity}{sel.set ? ` • ${sel.set}` : ""}</div>
              <p className="preview-desc">{sel.description}</p>
              <div className="panel-divider" />
              <div className="notice"><Info size={15} /><span>Catalog metadata only. This does not unlock or purchase items on real Epic accounts. Test-environment inventory actions are managed by the NEXUS backend/admin when deployed.</span></div>
              <div className="status-rows" style={{marginTop:12}}>
                <div className="status-row"><span>Item ID</span><span className="mono">{sel.id}</span></div>
                <div className="status-row"><span>API source</span><span className="mono truncate">{apiBaseUrl || "—"}</span></div>
              </div>
            </>
          ) : <div className="empty">Select a cosmetic.</div>}
        </Glass>
      </div>
    </div>
  );
}

export function ArenaPage({ leaders, source }: { leaders: LeaderboardEntry[]; source: string }) {
  return (
    <div className="page">
      <SectionHead title="Arena" sub="Competitive profile and leaderboard view powered by NEXUS platform data. Real in-game matchmaking is not controlled from this UI." right={<Badge tone={source==="online"?"good":"warn"}>{source==="online"?"Online data":"Fallback data"}</Badge>} />
      <div className="grid-3">
        <StatCard label="Mode" value="Arena" hint="Platform-managed competitive profile" />
        <StatCard label="Playlist" value="Solo / Duo" hint="Configuration shown for managed environments" />
        <StatCard label="Matchmaking UI" value="Disabled" hint="Not faked — requires authorized integration" tone="warn" />
      </div>
      <div className="grid-2">
        <Glass className="panel">
          <div className="panel-title">Arena Leaderboard</div>
          <div className="table">
            <div className="table-head"><span>#</span><span>Player</span><span>Hype</span><span>Wins</span><span>Matches</span></div>
            {leaders.map(l => (
              <div className="table-row" key={l.rank}>
                <span className="rank">#{l.rank}</span>
                <span>{l.player}</span>
                <span className="mono accent">{l.points.toLocaleString()}</span>
                <span>{l.wins}</span>
                <span className="muted">{l.matches}</span>
              </div>
            ))}
          </div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">Division Info</div>
          <div className="division-card">
            <div className="division-name">Contender League</div>
            <div className="division-sub">Platform rank display (NEXUS backend data)</div>
            <div className="division-bar"><div className="division-fill" style={{width:"62%"}} /></div>
            <div className="division-meta"><span>6,200 / 10,000 Hype</span><span>62%</span></div>
          </div>
          <div className="notice" style={{marginTop:16}}>
            <AlertTriangle size={16} />
            <span>Arena matchmaking/start-match controls are intentionally not provided here. Real Fortnite matchmaking cannot be safely or honestly faked in a launcher UI.</span>
          </div>
        </Glass>
      </div>
    </div>
  );
}

export function EndgamePage() {
  return (
    <div className="page">
      <SectionHead title="Endgame" sub="Endgame session management surface for authorized private environments. No fake match start." />
      <div className="grid-2">
        <Glass className="panel">
          <div className="panel-title">Endgame Configuration (Platform)</div>
          <div className="status-rows">
            <div className="status-row"><span>Mode</span><span>Endgame (zone practice / late-game)</span></div>
            <div className="status-row"><span>Supported by NEXUS UI</span><Badge tone="good">Yes</Badge></div>
            <div className="status-row"><span>Real session orchestration</span><Badge tone="warn">Requires authorized backend/game service</Badge></div>
            <div className="status-row"><span>In-launcher matchmaking</span><Badge tone="bad">Not available</Badge></div>
          </div>
          <div className="panel-divider" />
          <div className="notice"><Info size={16} /><span>This page exposes configuration/metadata management for NEXUS platform deployments. It does not start real Fortnite matches by itself. When connected to a compatible authorized backend, session records can be listed and administered from the Admin Dashboard.</span></div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">Session Checklist</div>
          <div className="mini-list">
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Target build: 20.00-CL-19458861</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Install verification before play</div>
            <div className="mini-item"><AlertTriangle size={14} className="ic-warn" /> Authorized game session backend: not bundled</div>
            <div className="mini-item"><AlertTriangle size={14} className="ic-warn" /> Live match telemetry: requires backend connection</div>
            <div className="mini-item"><XCircle size={14} className="ic-bad" /> Fake "Start Match" button: intentionally omitted</div>
          </div>
        </Glass>
      </div>
    </div>
  );
}

export function FriendsPage() {
  return (
    <div className="page">
      <SectionHead title="Friends & Parties" sub="Platform social features are available when connected to the NEXUS online backend. No Epic friend system is modified." />
      <div className="grid-2">
        <Glass className="panel">
          <div className="panel-title">Friends (NEXUS Platform)</div>
          <div className="empty-state">
            <User size={28} />
            <div className="empty-title">Connect the online backend to enable friends</div>
            <div className="empty-text">Friend lists, presence, and party invites are stored in the NEXUS backend (PostgreSQL + WebSockets). This build ships with the backend source and free-tier deployment config.</div>
          </div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">What works now</div>
          <div className="mini-list">
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Account/profile data model (backend)</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Friend/party API endpoints (backend)</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Real-time WebSocket channel (backend)</div>
            <div className="mini-item"><AlertTriangle size={14} className="ic-warn" /> Live data requires deployed online backend</div>
            <div className="mini-item"><XCircle size={14} className="ic-bad" /> No Epic Games friend list access/modification</div>
          </div>
        </Glass>
      </div>
    </div>
  );
}

export function StatsPage({ leaders, source }: { leaders: LeaderboardEntry[]; source: string }) {
  return (
    <div className="page">
      <SectionHead title="Statistics" sub="NEXUS platform stats and leaderboards. These are platform records, not Epic account stats." right={<Badge tone={source==="online"?"good":"warn"}>{source}</Badge>} />
      <div className="grid-3">
        <StatCard label="Tracked Players" value={String(leaders.length)} hint="From leaderboard feed" />
        <StatCard label="Top Hype" value={leaders[0] ? leaders[0].points.toLocaleString() : "—"} hint={leaders[0]?.player || "No data"} tone="good" />
        <StatCard label="Data Source" value={source === "online" ? "Online" : "Fallback"} hint={source === "online" ? "Live NEXUS API" : "Deploy backend for live stats"} tone={source==="online"?"good":"warn"} />
      </div>
      <Glass className="panel">
        <div className="panel-title">Leaderboard</div>
        <div className="table">
          <div className="table-head"><span>#</span><span>Player</span><span>Hype</span><span>Wins</span><span>Matches</span></div>
          {leaders.map(l => (
            <div className="table-row" key={l.rank}>
              <span className="rank">#{l.rank}</span>
              <span>{l.player}</span>
              <span className="mono accent">{l.points.toLocaleString()}</span>
              <span>{l.wins}</span>
              <span className="muted">{l.matches}</span>
            </div>
          ))}
        </div>
      </Glass>
    </div>
  );
}

export function NewsPage({ news, source }: { news: NewsItem[]; source: string }) {
  return (
    <div className="page">
      <SectionHead title="News" sub="Platform updates and Fortnite 20.00 compatibility notices." right={<Badge tone={source==="online"?"good":"warn"}>{source === "online" ? "Live feed" : "Cached feed"}</Badge>} />
      <div className="news-list large">
        {news.map((n) => (
          <Glass className="news-card" key={n.id}>
            <div className="news-tag">{n.tag}</div>
            <div className="news-title">{n.title}</div>
            <div className="news-body">{n.body}</div>
            <div className="news-date">{n.date}</div>
          </Glass>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage({ settings, sys, onSave, onReset, onRefreshPlatform, onOpenWeb, onOpenAdmin }: {
  settings: LauncherSettings | null; sys: SystemInfo | null; onSave: (s: LauncherSettings) => Promise<void>; onReset: () => Promise<void>; onRefreshPlatform: () => Promise<void>; onOpenWeb: () => void; onOpenAdmin: () => void;
}) {
  const [draft, setDraft] = useState<LauncherSettings | null>(settings);
  // sync when settings load
  if (settings && !draft) setDraft(settings);
  if (settings && draft && settings.installPath !== draft.installPath && draft.installPath === "" && settings.installPath !== "") setDraft(settings);
  const d = draft || settings;
  if (!d) return <div className="page"><div className="empty">Loading settings...</div></div>;
  const set = <K extends keyof LauncherSettings>(k: K, v: LauncherSettings[K]) => setDraft({ ...d, [k]: v });
  return (
    <div className="page">
      <SectionHead title="Settings" sub="Launcher and platform settings. All settings are saved locally. No local/hosts-file game redirection is used." right={<div className="row"><button className="btn btn-ghost" onClick={onReset}>Reset Online URLs</button><button className="btn btn-primary" onClick={() => draft && onSave(draft)}>Save Settings</button></div>} />
      <div className="grid-2">
        <Glass className="panel">
          <div className="panel-title">Game / Launch Preferences</div>
          <Field label="Display resolution"><select value={d.resolution} onChange={e=>set("resolution", e.target.value)}>{["1280x720","1600x900","1920x1080","2560x1440","3440x1440","3840x2160"].map(r=><option key={r} value={r}>{r}</option>)}</select></Field>
          <Field label="Graphics preference"><select value={d.graphicsQuality} onChange={e=>set("graphicsQuality", e.target.value)}>{["Low","Medium","High","Epic"].map(r=><option key={r} value={r}>{r}</option>)}</select></Field>
          <Toggle label="Fullscreen" checked={d.fullscreen} onChange={v=>set("fullscreen", v)} />
          <Toggle label="Limit FPS" checked={d.limitFps} onChange={v=>set("limitFps", v)} />
          <Field label="FPS limit"><input type="number" min={30} max={360} value={d.fpsLimit} onChange={e=>set("fpsLimit", Number(e.target.value||144))} /></Field>
          <Field label="Additional safe launch args"><input value={d.launchArgs} onChange={e=>set("launchArgs", e.target.value)} placeholder="e.g. -windowed -ResX=1920 -ResY=1080" /></Field>
          <div className="small muted" style={{marginTop:8}}>Only safe display-related args are applied. Auth/bypass flags are ignored.</div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">Audio / UI</div>
          <Field label={`Master volume (${d.masterVolume}%)`}><input type="range" min={0} max={100} value={d.masterVolume} onChange={e=>set("masterVolume", Number(e.target.value))} /></Field>
          <Field label={`Music volume (${d.musicVolume}%)`}><input type="range" min={0} max={100} value={d.musicVolume} onChange={e=>set("musicVolume", Number(e.target.value))} /></Field>
          <Field label={`SFX volume (${d.sfxVolume}%)`}><input type="range" min={0} max={100} value={d.sfxVolume} onChange={e=>set("sfxVolume", Number(e.target.value))} /></Field>
          <Toggle label="Voice chat (platform preference)" checked={d.voiceChat} onChange={v=>set("voiceChat", v)} />
          <Toggle label="Reduced motion" checked={d.reducedMotion} onChange={v=>set("reducedMotion", v)} />
          <Toggle label="Performance overlay" checked={d.performanceOverlay} onChange={v=>set("performanceOverlay", v)} />
          <Toggle label="Auto-check platform updates" checked={d.autoCheckUpdates} onChange={v=>set("autoCheckUpdates", v)} />
          <Toggle label="Enable launcher logging" checked={d.enableLogging} onChange={v=>set("enableLogging", v)} />
        </Glass>
        <Glass className="panel">
          <div className="panel-title">Online Platform Endpoints</div>
          <Field label="NEXUS API Base URL (HTTPS)"><input value={d.apiBaseUrl} onChange={e=>set("apiBaseUrl", e.target.value)} placeholder="https://your-nexus-api.example.com" /></Field>
          <Field label="NEXUS Web Base URL (HTTPS)"><input value={d.webBaseUrl} onChange={e=>set("webBaseUrl", e.target.value)} placeholder="https://your-nexus-web.example.com" /></Field>
          <div className="row" style={{marginTop:12}}>
            <button className="btn btn-ghost" onClick={onRefreshPlatform}><RefreshCw size={16} /><span>Refresh Platform Data</span></button>
            <button className="btn btn-ghost" onClick={onOpenWeb}><Globe size={16} /><span>Open Website</span></button>
            <button className="btn btn-ghost" onClick={onOpenAdmin}><Shield size={16} /><span>Admin Dashboard</span></button>
          </div>
          <div className="notice" style={{marginTop:12}}><Info size={16} /><span>Defaults use online HTTPS endpoints. No localhost or hosts-file configuration is required or used.</span></div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">System / About</div>
          <div className="status-rows">
            <div className="status-row"><span>App version</span><span className="mono">{sys?.appVersion || "1.0.0"}</span></div>
            <div className="status-row"><span>OS</span><span>{sys?.osVersion || sys?.os || "Windows"}</span></div>
            <div className="status-row"><span>CPU</span><span className="truncate">{sys?.cpu || "—"}</span></div>
            <div className="status-row"><span>Memory</span><span>{sys?.availableMemoryGb ? `${sys.availableMemoryGb} GB free / ${sys.totalMemoryGb} GB` : "—"}</span></div>
            <div className="status-row"><span>Target build</span><span className="mono">20.00-CL-19458861</span></div>
          </div>
          <div className="panel-divider" />
          <div className="small muted">NEXUS OG is an independent community platform. Not affiliated with or endorsed by Epic Games. Fortnite is a trademark of Epic Games, Inc.</div>
        </Glass>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="field"><span className="field-label">{label}</span>{children}</label>;
}
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle-row">
      <span>{label}</span>
      <button type="button" className={cx("toggle", checked && "on")} onClick={() => onChange(!checked)} aria-pressed={checked}>
        <span className="toggle-knob" />
      </button>
    </label>
  );
}

export function AccountPage({ settings, onSave }: { settings: LauncherSettings | null; onSave: (s: LauncherSettings) => Promise<void> }) {
  const [name, setName] = useState(settings?.displayName || "NEXUS Player");
  if (settings && name === "NEXUS Player" && settings.displayName !== "NEXUS Player") setName(settings.displayName);
  if (!settings) return <div className="page"><div className="empty">Loading...</div></div>;
  return (
    <div className="page">
      <SectionHead title="Account" sub="Manage your local launcher profile and NEXUS platform identity settings." />
      <div className="grid-2">
        <Glass className="panel">
          <div className="panel-title">Launcher Profile</div>
          <div className="profile-big">
            <div className="profile-avatar big">{(name || "N").slice(0,1).toUpperCase()}</div>
            <div>
              <div className="profile-big-name">{name || "NEXUS Player"}</div>
              <div className="muted">Local launcher profile • stored on this device</div>
            </div>
          </div>
          <Field label="Display name"><input value={name} onChange={e=>setName(e.target.value)} maxLength={24} /></Field>
          <div className="row" style={{marginTop:12}}>
            <button className="btn btn-primary" onClick={() => onSave({ ...settings, displayName: name.trim() || "NEXUS Player" })}>Save Profile</button>
          </div>
          <div className="notice" style={{marginTop:16}}><Info size={16} /><span>This profile is for the NEXUS platform/launcher. It does not sign into or modify Epic Games accounts.</span></div>
        </Glass>
        <Glass className="panel">
          <div className="panel-title">Platform Account (Online)</div>
          <div className="status-rows">
            <div className="status-row"><span>Auth mode</span><span>NEXUS platform account (backend)</span></div>
            <div className="status-row"><span>API</span><span className="mono truncate">{settings.apiBaseUrl}</span></div>
            <div className="status-row"><span>Session</span><Badge tone="warn">Requires deployed backend</Badge></div>
          </div>
          <div className="panel-divider" />
          <div className="mini-list">
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Secure auth endpoints in backend (JWT + bcrypt)</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> Role-based admin permissions</div>
            <div className="mini-item"><CheckCircle2 size={14} className="ic-good" /> No Epic credentials collected</div>
            <div className="mini-item"><AlertTriangle size={14} className="ic-warn" /> Live sign-in available after backend deployment</div>
          </div>
        </Glass>
      </div>
    </div>
  );
}
