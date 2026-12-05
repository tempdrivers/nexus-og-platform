import type { InstallStatus, LauncherSettings, LaunchResult, SystemInfo, TargetBuild } from "./types";

const isTauri = () => typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (!isTauri()) {
    throw new Error("Tauri runtime not available");
  }
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

const DEFAULT_SETTINGS: LauncherSettings = {
  installPath: "",
  apiBaseUrl: "https://nexus-og-api.onrender.com",
  webBaseUrl: "https://nexus-og-web.pages.dev",
  displayName: "NEXUS Player",
  fullscreen: true,
  resolution: "1920x1080",
  graphicsQuality: "Epic",
  limitFps: false,
  fpsLimit: 144,
  masterVolume: 80,
  musicVolume: 40,
  sfxVolume: 80,
  voiceChat: false,
  reducedMotion: false,
  performanceOverlay: false,
  autoCheckUpdates: true,
  enableLogging: true,
  launchArgs: "",
  preferredRegion: "auto",
  themeAccent: "#2de2e6",
};

export async function getTargetBuild(): Promise<TargetBuild> {
  if (!isTauri()) return { version: "20.00", cl: "19458861", buildVersion: "++Fortnite+Release-20.00-CL-19458861", label: "Fortnite Chapter 3 Season 2" };
  return invoke<TargetBuild>("get_target_build");
}

export async function detectInstallation(path: string): Promise<InstallStatus> {
  if (!isTauri()) {
    // Web preview fallback: show a safe "not checked in browser preview" state
    return {
      path,
      exists: false,
      isValidStructure: false,
      detectedVersion: null,
      detectedCl: null,
      buildVersion: null,
      isTargetBuild: false,
      compatibility: "unknown",
      missingFiles: ["Install detection requires the NEXUS desktop launcher (Tauri runtime)."],
      warnings: ["Browser preview cannot access local Fortnite files."],
      checkedAt: new Date().toISOString(),
      shippingExe: null,
      launcherExe: null,
      installSizeBytes: 0,
    };
  }
  return invoke<InstallStatus>("detect_installation", { path });
}

export async function defaultInstallCandidates(): Promise<string[]> {
  if (!isTauri()) return [];
  return invoke<string[]>("default_install_candidates");
}

export async function loadSettings(): Promise<LauncherSettings> {
  if (!isTauri()) {
    const raw = localStorage.getItem("nexus_settings");
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  }
  return invoke<LauncherSettings>("load_settings");
}

export async function saveSettings(settings: LauncherSettings): Promise<LauncherSettings> {
  if (!isTauri()) {
    localStorage.setItem("nexus_settings", JSON.stringify(settings));
    return settings;
  }
  return invoke<LauncherSettings>("save_settings", { settings });
}

export async function getSystemInfo(): Promise<SystemInfo> {
  if (!isTauri()) {
    return { os: "windows", osVersion: "Web Preview", cpu: "Preview Mode", totalMemoryGb: 0, availableMemoryGb: 0, appVersion: "1.0.0-web-preview" };
  }
  return invoke<SystemInfo>("get_system_info");
}

export async function openPath(path: string): Promise<void> {
  if (!isTauri()) { window.alert(`Desktop action: open path\n${path}`); return; }
  return invoke<void>("open_path", { path });
}

export async function openUrl(url: string): Promise<void> {
  if (!isTauri()) { window.open(url, "_blank", "noopener,noreferrer"); return; }
  return invoke<void>("open_url", { url });
}

export async function launchFortnite(installPath: string, launchArgs?: string): Promise<LaunchResult> {
  if (!isTauri()) {
    return { ok: false, message: "Launching requires the NEXUS desktop launcher. The web preview cannot start local executables.", pid: null, command: "" };
  }
  return invoke<LaunchResult>("launch_fortnite", { installPath, launchArgs: launchArgs || null });
}

export async function writeLauncherLog(level: string, message: string): Promise<void> {
  if (!isTauri()) return;
  try { await invoke<void>("write_launcher_log", { level, message }); } catch { /* ignore */ }
}

export async function pickInstallFolder(): Promise<string | null> {
  if (!isTauri()) return null;
  const { open } = await import("@tauri-apps/plugin-dialog");
  const selected = await open({ directory: true, multiple: false, title: "Select your Fortnite 20.00 installation folder" });
  if (typeof selected === "string") return selected;
  return null;
}
