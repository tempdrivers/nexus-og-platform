import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, BadgeCheck, Boxes, ChevronRight, CircleUser, Crosshair, Download, ExternalLink,
  FolderOpen, Gamepad2, HardDrive, Home, Library, LogIn, Newspaper, Radar, RefreshCw,
  Search, Settings, Shield, Swords, Trophy, Users, Wrench, AlertTriangle, CheckCircle2, XCircle, Clock
} from "lucide-react";
import {
  defaultInstallCandidates, detectInstallation, getSystemInfo, getTargetBuild, launchFortnite,
  loadSettings, openPath, openUrl, pickInstallFolder, saveSettings, writeLauncherLog
} from "./lib/bridge";
import { FALLBACK_CATALOG, FALLBACK_LEADERBOARD, FALLBACK_NEWS, FALLBACK_STATUS, fetchLeaderboard, fetchPlatformCatalog, fetchPlatformNews, fetchServerStatus } from "./lib/platform";
import type { CosmeticItem, InstallStatus, LauncherSettings, LeaderboardEntry, NewsItem, ServerStatus, SystemInfo, TargetBuild } from "./lib/types";
import { HomePage, PlayPage, VersionsPage, InstallationPage, LockerPage, ArenaPage, EndgamePage, FriendsPage, StatsPage, NewsPage, SettingsPage, AccountPage } from "./Pages";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/play", label: "Play", icon: Gamepad2 },
  { to: "/versions", label: "Game Versions", icon: Library },
  { to: "/installation", label: "Installation", icon: HardDrive },
  { to: "/locker", label: "Locker", icon: Boxes },
  { to: "/arena", label: "Arena", icon: Trophy },
  { to: "/endgame", label: "Endgame", icon: Crosshair },
  { to: "/friends", label: "Friends", icon: Users },
  { to: "/stats", label: "Statistics", icon: Activity },
  { to: "/news", label: "News", icon: Newspaper },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/account", label: "Account", icon: CircleUser },
];

function cx(...v: Array<string | false | null | undefined>) { return v.filter(Boolean).join(" "); }
function fmtBytes(bytes: number) {
  if (!bytes) return "—";
  const gb = bytes / (1024 ** 3);
  if (gb >= 1) return `${gb.toFixed(2)} GB (sampled)`;
  const mb = bytes / (1024 ** 2);
  return `${mb.toFixed(0)} MB (sampled)`;
}
function statusColor(s: string) {
  if (s === "compatible" || s === "operational") return "var(--good)";
  if (s === "mismatch" || s === "degraded") return "var(--warn)";
  if (s === "missing" || s === "offline") return "var(--bad)";
  return "var(--muted)";
}
function statusLabel(s: string) {
  const map: Record<string, string> = { compatible: "Compatible", mismatch: "Version mismatch", unknown: "Not verified", missing: "Missing / invalid", operational: "Operational", degraded: "Degraded", offline: "Offline" };
  return map[s] || s;
}

function Badge({ tone, children }: { tone: "good" | "warn" | "bad" | "muted" | "cyan"; children: React.ReactNode }) {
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
      {right && <div>{right}</div>}
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [settings, setSettings] = useState<LauncherSettings | null>(null);
  const [target, setTarget] = useState<TargetBuild | null>(null);
  const [install, setInstall] = useState<InstallStatus | null>(null);
  const [sys, setSys] = useState<SystemInfo | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "good" | "warn" | "bad" | "muted"; msg: string } | null>(null);
  const [news, setNews] = useState<NewsItem[]>(FALLBACK_NEWS);
  const [newsSource, setNewsSource] = useState<"online" | "fallback">("fallback");
  const [catalog, setCatalog] = useState<CosmeticItem[]>(FALLBACK_CATALOG);
  const [catalogSource, setCatalogSource] = useState<"online" | "fallback">("fallback");
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>(FALLBACK_LEADERBOARD);
  const [leaderSource, setLeaderSource] = useState<"online" | "fallback">("fallback");
  const [statuses, setStatuses] = useState<ServerStatus[]>(FALLBACK_STATUS);
  const [statusSource, setStatusSource] = useState<"online" | "fallback">("fallback");

  const showToast = (kind: "good" | "warn" | "bad" | "muted", msg: string) => {
    setToast({ kind, msg });
    window.setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), 4200);
  };

  const refreshInstall = async (path: string) => {
    if (!path) { setInstall(null); return null; }
    const st = await detectInstallation(path);
    setInstall(st);
    return st;
  };

  const refreshPlatform = async (apiBaseUrl: string) => {
    const [n, c, l, s] = await Promise.all([
      fetchPlatformNews(apiBaseUrl),
      fetchPlatformCatalog(apiBaseUrl),
      fetchLeaderboard(apiBaseUrl),
      fetchServerStatus(apiBaseUrl),
    ]);
    setNews(n.items); setNewsSource(n.source);
    setCatalog(c.items); setCatalogSource(c.source);
    setLeaders(l.items); setLeaderSource(l.source);
    setStatuses(s.items); setStatusSource(s.source);
  };

  useEffect(() => {
    (async () => {
      const [t, s, info] = await Promise.all([getTargetBuild(), loadSettings(), getSystemInfo()]);
      setTarget(t);
      setSettings(s);
      setSys(info);
      if (s.installPath) {
        await refreshInstall(s.installPath);
      } else {
        const cands = await defaultInstallCandidates();
        if (cands.length > 0) {
          const next = { ...s, installPath: cands[0] };
          setSettings(next);
          await saveSettings(next);
          await refreshInstall(cands[0]);
          showToast("good", `Detected Fortnite install: ${cands[0]}`);
        }
      }
      await refreshPlatform(s.apiBaseUrl);
    })().catch((e) => showToast("bad", String(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistSettings = async (next: LauncherSettings) => {
    setSettings(next);
    const saved = await saveSettings(next);
    setSettings(saved);
    return saved;
  };

  const onPickFolder = async () => {
    try {
      const picked = await pickInstallFolder();
      if (!picked || !settings) return;
      const next = { ...settings, installPath: picked };
      await persistSettings(next);
      const st = await refreshInstall(picked);
      if (st?.isTargetBuild) showToast("good", "Target Fortnite 20.00-CL-19458861 detected.");
      else if (st?.isValidStructure) showToast("warn", "Fortnite install detected, but it does not match the 20.00 target build.");
      else showToast("bad", "Selected folder is not a valid Fortnite installation.");
    } catch (e) { showToast("bad", String(e)); }
  };

  const onVerify = async () => {
    if (!settings?.installPath) return showToast("warn", "Select a Fortnite installation folder first.");
    setBusy("verify");
    try {
      const st = await refreshInstall(settings.installPath);
      await writeLauncherLog("info", `Verification run: ${JSON.stringify({ path: st?.path, compat: st?.compatibility, build: st?.buildVersion })}`);
      if (st?.isTargetBuild) showToast("good", "Verification passed: target build 20.00-CL-19458861.");
      else showToast("warn", "Verification completed with warnings. See Installation details.");
    } finally { setBusy(null); }
  };

  const onLaunch = async () => {
    if (!settings) return;
    if (!settings.installPath) return showToast("warn", "Select your Fortnite 20.00 installation first.");
    setBusy("launch");
    try {
      const st = await refreshInstall(settings.installPath);
      if (!st?.isTargetBuild) {
        showToast("bad", "Launch blocked: only the verified Fortnite 20.00-CL-19458861 target build can be launched from this profile.");
        return;
      }
      // build safe launch args from settings
      const args: string[] = [];
      if (settings.fullscreen) args.push("-fullscreen"); else args.push("-windowed");
      if (settings.resolution.includes("x")) {
        const [w,h] = settings.resolution.split("x");
        if (Number(w) && Number(h)) { args.push(`-ResX=${Number(w)}`); args.push(`-ResY=${Number(h)}`); }
      }
      if (settings.launchArgs.trim()) args.push(settings.launchArgs.trim());
      const res = await launchFortnite(settings.installPath, args.join(" "));
      await writeLauncherLog(res.ok ? "info" : "error", `Launch: ${res.message} ${res.command}`);
      showToast(res.ok ? "good" : "bad", res.message);
    } catch (e) {
      showToast("bad", String(e));
    } finally { setBusy(null); }
  };

  const compat = install?.compatibility || "unknown";
  const compatTone = compat === "compatible" ? "good" : compat === "mismatch" ? "warn" : compat === "missing" ? "bad" : "muted";

  const pageMotion = {
    initial: { opacity: 0, y: 14, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -10, filter: "blur(4px)" },
    transition: { duration: 0.28, ease: "easeOut" },
  };

  return (
    <div className={cx("app", settings?.reducedMotion && "reduced-motion")}>
      <div className="bg-orb orb-a" />
      <div className="bg-orb orb-b" />
      <div className="bg-grid" />
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <div className="brand-mark-inner">N</div>
          </div>
          <div>
            <div className="brand-name">NEXUS OG</div>
            <div className="brand-sub">LAUNCHER // 20.00</div>
          </div>
        </div>

        <nav className="nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === "/"} className={({ isActive }) => cx("nav-item", isActive && "active")}>
                <Icon size={18} />
                <span>{item.label}</span>
                <ChevronRight size={14} className="nav-chev" />
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-card">
            <div className="sidebar-card-label">TARGET BUILD</div>
            <div className="sidebar-card-value">20.00</div>
            <div className="sidebar-card-sub">CL-19458861</div>
          </div>
          <div className="sidebar-status">
            <span className="dot" style={{ background: statusColor(compat) }} />
            <span>{statusLabel(compat)}</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <div className="topbar-title">FORTNITE MANAGEMENT PLATFORM</div>
            <div className="topbar-sub">Existing install only • No game files redistributed • No bypass/injection</div>
          </div>
          <div className="topbar-right">
            <button className="btn btn-ghost" onClick={() => settings && refreshPlatform(settings.apiBaseUrl).then(() => showToast("muted", "Platform status refreshed."))}>
              <RefreshCw size={16} /><span>Sync</span>
            </button>
            <div className="profile-pill">
              <div className="profile-avatar">{(settings?.displayName || "N").slice(0, 1).toUpperCase()}</div>
              <div>
                <div className="profile-name">{settings?.displayName || "NEXUS Player"}</div>
                <div className="profile-role">Platform Member</div>
              </div>
            </div>
          </div>
        </header>

        <div className="content">
          <AnimatePresence mode="wait">
            <motion.div key={location.pathname} {...pageMotion}>
              <Routes location={location}>
                <Route path="/" element={<HomePage install={install} settings={settings} target={target} onLaunch={onLaunch} onVerify={onVerify} busy={busy} news={news} newsSource={newsSource} statuses={statuses} statusSource={statusSource} />} />
                <Route path="/play" element={<PlayPage install={install} settings={settings} onLaunch={onLaunch} onVerify={onVerify} busy={busy} onOpenFolder={() => install?.path && openPath(install.path)} />} />
                <Route path="/versions" element={<VersionsPage install={install} target={target} />} />
                <Route path="/installation" element={<InstallationPage install={install} settings={settings} onPickFolder={onPickFolder} onVerify={onVerify} onOpenFolder={() => install?.path && openPath(install.path)} busy={busy} />} />
                <Route path="/locker" element={<LockerPage catalog={catalog} source={catalogSource} apiBaseUrl={settings?.apiBaseUrl || ""} />} />
                <Route path="/arena" element={<ArenaPage leaders={leaders} source={leaderSource} />} />
                <Route path="/endgame" element={<EndgamePage />} />
                <Route path="/friends" element={<FriendsPage />} />
                <Route path="/stats" element={<StatsPage leaders={leaders} source={leaderSource} />} />
                <Route path="/news" element={<NewsPage news={news} source={newsSource} />} />
                <Route path="/settings" element={<SettingsPage settings={settings} sys={sys} onSave={async (s) => { await persistSettings(s); showToast("good", "Settings saved."); }} onReset={async () => {
                  if (!settings) return;
                  const next = { ...settings, apiBaseUrl: "https://nexus-og-api.onrender.com", webBaseUrl: "https://nexus-og-web.pages.dev" };
                  await persistSettings(next); showToast("good", "Online endpoints reset to defaults.");
                }} onRefreshPlatform={async () => { if (settings) { await refreshPlatform(settings.apiBaseUrl); showToast("muted", "Platform data refreshed."); } }} onOpenWeb={() => settings && openUrl(settings.webBaseUrl)} onOpenAdmin={() => settings && openUrl(settings.webBaseUrl.replace(/\/$/, "") + "/admin")} />} />
                <Route path="/account" element={<AccountPage settings={settings} onSave={async (s) => { await persistSettings(s); showToast("good", "Profile saved."); }} />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div className={cx("toast", `toast-${toast.kind}`)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            {toast.kind === "good" ? <CheckCircle2 size={16} /> : toast.kind === "bad" ? <XCircle size={16} /> : toast.kind === "warn" ? <AlertTriangle size={16} /> : <Clock size={16} />}
            <span>{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
