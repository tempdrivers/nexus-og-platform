import type { CosmeticItem, LeaderboardEntry, NewsItem, ServerStatus } from "./types";

export const FALLBACK_NEWS: NewsItem[] = [
  {
    id: "n1",
    title: "NEXUS OG Launcher Ready",
    body: "Manage your existing Fortnite 20.00 (CL-19458861) installation with verified build detection, settings, and a premium launcher experience. NEXUS does not distribute Fortnite files.",
    tag: "PLATFORM",
    date: "2026-12-04",
  },
  {
    id: "n2",
    title: "Chapter 3 Season 2 Target Build",
    body: "This platform is configured for Fortnite v20.00 build CL-19458861. Use the Installation page to verify your install and confirm compatibility before launching.",
    tag: "COMPATIBILITY",
    date: "2026-12-04",
  },
  {
    id: "n3",
    title: "Online Platform Services",
    body: "Accounts, catalog, leaderboards, and admin controls are served by the NEXUS online API. Configure your deployed API URL in Settings if you run your own instance.",
    tag: "ONLINE",
    date: "2026-12-04",
  },
];

export const FALLBACK_CATALOG: CosmeticItem[] = [
  { id: "cid_001", name: "Renegade Raider", type: "Outfit", rarity: "Rare", set: "Storm Scavenger", image: "https://fortnite-api.com/images/cosmetics/br/cid_028_athena_commando_f/featured.png", description: "Rare outfit. Catalog metadata for authorized/private test environments." },
  { id: "cid_002", name: "Black Knight", type: "Outfit", rarity: "Legendary", set: "Fort Knights", image: "https://fortnite-api.com/images/cosmetics/br/cid_035_athena_commando_m_medieval/featured.png", description: "Legendary outfit. Catalog metadata for authorized/private test environments." },
  { id: "cid_003", name: "Midas", type: "Outfit", rarity: "Legendary", set: "Golden Ghost", image: "https://fortnite-api.com/images/cosmetics/br/cid_694_athena_commando_m_catburglar/featured.png", description: "Legendary outfit. Catalog metadata for authorized/private test environments." },
  { id: "cid_004", name: "Omega", type: "Outfit", rarity: "Legendary", set: "Omega", image: "https://fortnite-api.com/images/cosmetics/br/cid_116_athena_commando_m_carbideblack/featured.png", description: "Legendary outfit. Catalog metadata for authorized/private test environments." },
  { id: "cid_005", name: "Drift", type: "Outfit", rarity: "Legendary", set: "Drift", image: "https://fortnite-api.com/images/cosmetics/br/cid_161_athena_commando_m_drift/featured.png", description: "Legendary outfit. Catalog metadata for authorized/private test environments." },
  { id: "cid_006", name: "Storm Sentry", type: "Outfit", rarity: "Epic", set: "Storm Stalker", image: "https://fortnite-api.com/images/cosmetics/br/cid_117_athena_commando_m_tacticaljungle/featured.png", description: "Epic outfit." },
  { id: "pick_001", name: "Reaper", type: "Pickaxe", rarity: "Epic", image: "https://fortnite-api.com/images/cosmetics/br/pickaxe_id_041_venomhalloween/featured.png", description: "Harvesting tool." },
  { id: "glider_001", name: "Wings of Valor", type: "Glider", rarity: "Legendary", set: "Valiant", image: "https://fortnite-api.com/images/cosmetics/br/glider_id_063_tacticalbiker/featured.png", description: "Glider." },
  { id: "emote_001", name: "Floss", type: "Emote", rarity: "Rare", image: "https://fortnite-api.com/images/cosmetics/br/eid_floss/featured.png", description: "Emote." },
  { id: "wrap_001", name: "Golden Scales", type: "Wrap", rarity: "Legendary", image: "https://fortnite-api.com/images/cosmetics/br/wrap_057_banana/featured.png", description: "Wrap." },
  { id: "bb_001", name: "Black Shield", type: "Back Bling", rarity: "Legendary", set: "Fort Knights", image: "https://fortnite-api.com/images/cosmetics/br/bid_004_blackknight/featured.png", description: "Back bling." },
  { id: "trail_001", name: "Rainbow Trail", type: "Contrail", rarity: "Epic", image: "https://fortnite-api.com/images/cosmetics/br/trails_id_009_rainbow/featured.png", description: "Contrail." },
];

export const FALLBACK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, player: "NEXUS_Alpha", points: 12500, wins: 142, matches: 380 },
  { rank: 2, player: "StormRunner", points: 11240, wins: 128, matches: 355 },
  { rank: 3, player: "TiltedKing", points: 9870, wins: 101, matches: 340 },
  { rank: 4, player: "C3S2_Veteran", points: 8640, wins: 89, matches: 301 },
  { rank: 5, player: "LootLake", points: 7420, wins: 74, matches: 290 },
];

export const FALLBACK_STATUS: ServerStatus[] = [
  { service: "NEXUS API", status: "unknown", detail: "Configure and deploy the online API to enable live platform data." },
  { service: "Accounts", status: "unknown", detail: "Depends on NEXUS API deployment." },
  { service: "Catalog / Locker", status: "unknown", detail: "Depends on NEXUS API deployment." },
  { service: "Leaderboards", status: "unknown", detail: "Depends on NEXUS API deployment." },
  { service: "Fortnite 20.00 Client", status: "unknown", detail: "Local install status is checked on the Installation page." },
];

async function fetchJson<T>(url: string, timeoutMs = 6000): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json() as T;
  } finally {
    clearTimeout(t);
  }
}

export async function fetchPlatformNews(apiBaseUrl: string): Promise<{ items: NewsItem[]; source: "online" | "fallback" }> {
  try {
    const data = await fetchJson<{ items: NewsItem[] }>(`${apiBaseUrl.replace(/\/$/, "")}/v1/news`);
    if (Array.isArray(data.items) && data.items.length) return { items: data.items, source: "online" };
    return { items: FALLBACK_NEWS, source: "fallback" };
  } catch {
    return { items: FALLBACK_NEWS, source: "fallback" };
  }
}

export async function fetchPlatformCatalog(apiBaseUrl: string): Promise<{ items: CosmeticItem[]; source: "online" | "fallback" }> {
  try {
    const data = await fetchJson<{ items: CosmeticItem[] }>(`${apiBaseUrl.replace(/\/$/, "")}/v1/catalog`);
    if (Array.isArray(data.items) && data.items.length) return { items: data.items, source: "online" };
    return { items: FALLBACK_CATALOG, source: "fallback" };
  } catch {
    return { items: FALLBACK_CATALOG, source: "fallback" };
  }
}

export async function fetchLeaderboard(apiBaseUrl: string): Promise<{ items: LeaderboardEntry[]; source: "online" | "fallback" }> {
  try {
    const data = await fetchJson<{ items: LeaderboardEntry[] }>(`${apiBaseUrl.replace(/\/$/, "")}/v1/stats/leaderboard`);
    if (Array.isArray(data.items) && data.items.length) return { items: data.items, source: "online" };
    return { items: FALLBACK_LEADERBOARD, source: "fallback" };
  } catch {
    return { items: FALLBACK_LEADERBOARD, source: "fallback" };
  }
}

export async function fetchServerStatus(apiBaseUrl: string): Promise<{ items: ServerStatus[]; source: "online" | "fallback" }> {
  try {
    const data = await fetchJson<{ items: ServerStatus[] }>(`${apiBaseUrl.replace(/\/$/, "")}/v1/status`);
    if (Array.isArray(data.items) && data.items.length) return { items: data.items, source: "online" };
    return { items: FALLBACK_STATUS, source: "fallback" };
  } catch {
    return { items: FALLBACK_STATUS, source: "fallback" };
  }
}
