export type Compatibility = "compatible" | "mismatch" | "unknown" | "missing";

export interface InstallStatus {
  path: string;
  exists: boolean;
  isValidStructure: boolean;
  detectedVersion: string | null;
  detectedCl: string | null;
  buildVersion: string | null;
  isTargetBuild: boolean;
  compatibility: Compatibility;
  missingFiles: string[];
  warnings: string[];
  checkedAt: string;
  shippingExe: string | null;
  launcherExe: string | null;
  installSizeBytes: number;
}

export interface LauncherSettings {
  installPath: string;
  apiBaseUrl: string;
  webBaseUrl: string;
  displayName: string;
  fullscreen: boolean;
  resolution: string;
  graphicsQuality: string;
  limitFps: boolean;
  fpsLimit: number;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  voiceChat: boolean;
  reducedMotion: boolean;
  performanceOverlay: boolean;
  autoCheckUpdates: boolean;
  enableLogging: boolean;
  launchArgs: string;
  preferredRegion: string;
  themeAccent: string;
}

export interface SystemInfo {
  os: string;
  osVersion: string;
  cpu: string;
  totalMemoryGb: number;
  availableMemoryGb: number;
  appVersion: string;
}

export interface LaunchResult {
  ok: boolean;
  message: string;
  pid: number | null;
  command: string;
}

export interface TargetBuild {
  version: string;
  cl: string;
  buildVersion: string;
  label: string;
}

export interface NewsItem {
  id: string;
  title: string;
  body: string;
  tag: string;
  date: string;
  image?: string;
}

export interface CosmeticItem {
  id: string;
  name: string;
  type: "Outfit" | "Back Bling" | "Pickaxe" | "Glider" | "Emote" | "Wrap" | "Contrail";
  rarity: "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary" | "Icon Series";
  set?: string;
  image: string;
  description: string;
}

export interface LeaderboardEntry {
  rank: number;
  player: string;
  points: number;
  wins: number;
  matches: number;
}

export interface ServerStatus {
  service: string;
  status: "operational" | "degraded" | "offline" | "unknown";
  detail: string;
}
