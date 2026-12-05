use chrono::Utc;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use sysinfo::System;
use tauri::{AppHandle, Manager};

const TARGET_VERSION: &str = "20.00";
const TARGET_CL: &str = "19458861";
const TARGET_BUILD: &str = "++Fortnite+Release-20.00-CL-19458861";

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct InstallStatus {
    pub path: String,
    pub exists: bool,
    pub is_valid_structure: bool,
    pub detected_version: Option<String>,
    pub detected_cl: Option<String>,
    pub build_version: Option<String>,
    pub is_target_build: bool,
    pub compatibility: String, // compatible | mismatch | unknown | missing
    pub missing_files: Vec<String>,
    pub warnings: Vec<String>,
    pub checked_at: String,
    pub shipping_exe: Option<String>,
    pub launcher_exe: Option<String>,
    pub install_size_bytes: u64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct LauncherSettings {
    pub install_path: String,
    pub api_base_url: String,
    pub web_base_url: String,
    pub display_name: String,
    pub fullscreen: bool,
    pub resolution: String,
    pub graphics_quality: String,
    pub limit_fps: bool,
    pub fps_limit: u32,
    pub master_volume: u32,
    pub music_volume: u32,
    pub sfx_volume: u32,
    pub voice_chat: bool,
    pub reduced_motion: bool,
    pub performance_overlay: bool,
    pub auto_check_updates: bool,
    pub enable_logging: bool,
    pub launch_args: String,
    pub preferred_region: String,
    pub theme_accent: String,
}

impl Default for LauncherSettings {
    fn default() -> Self {
        Self {
            install_path: String::new(),
            // Online-by-default (no localhost). Replace with your deployed NEXUS backend URL.
            api_base_url: "https://nexus-og-api.onrender.com".to_string(),
            web_base_url: "https://nexus-og-web.pages.dev".to_string(),
            display_name: "NEXUS Player".to_string(),
            fullscreen: true,
            resolution: "1920x1080".to_string(),
            graphics_quality: "Epic".to_string(),
            limit_fps: false,
            fps_limit: 144,
            master_volume: 80,
            music_volume: 40,
            sfx_volume: 80,
            voice_chat: false,
            reduced_motion: false,
            performance_overlay: false,
            auto_check_updates: true,
            enable_logging: true,
            launch_args: String::new(),
            preferred_region: "auto".to_string(),
            theme_accent: "#2de2e6".to_string(),
        }
    }
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct SystemInfo {
    pub os: String,
    pub os_version: String,
    pub cpu: String,
    pub total_memory_gb: f64,
    pub available_memory_gb: f64,
    pub app_version: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct LaunchResult {
    pub ok: bool,
    pub message: String,
    pub pid: Option<u32>,
    pub command: String,
}

fn settings_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to resolve app data dir: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create app data dir: {e}"))?;
    Ok(dir.join("settings.json"))
}

fn read_json_file<T: for<'de> Deserialize<'de>>(path: &Path) -> Result<T, String> {
    let raw = fs::read_to_string(path).map_err(|e| format!("Failed to read {}: {e}", path.display()))?;
    serde_json::from_str(&raw).map_err(|e| format!("Failed to parse {}: {e}", path.display()))
}

fn write_json_file<T: Serialize>(path: &Path, value: &T) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create {}: {e}", parent.display()))?;
    }
    let raw = serde_json::to_string_pretty(value).map_err(|e| format!("Failed to serialize: {e}"))?;
    fs::write(path, raw).map_err(|e| format!("Failed to write {}: {e}", path.display()))
}

fn normalize_install_path(input: &str) -> PathBuf {
    let p = PathBuf::from(input.trim());
    // If user selected the FortniteGame folder or Binaries folder, walk up to install root.
    if p.file_name().and_then(|s| s.to_str()) == Some("FortniteGame") {
        if let Some(parent) = p.parent() { return parent.to_path_buf(); }
    }
    let lower = p.to_string_lossy().to_lowercase();
    if lower.ends_with("fortnitegame\\binaries\\win64") || lower.ends_with("fortnitegame/binaries/win64") {
        if let Some(root) = p.parent().and_then(|p| p.parent()).and_then(|p| p.parent()).and_then(|p| p.parent()) {
            return root.to_path_buf();
        }
    }
    p
}

fn parse_build_cl(build_version: &str) -> Option<String> {
    // Example: ++Fortnite+Release-20.00-CL-19458861
    let marker = "-CL-";
    if let Some(idx) = build_version.rfind(marker) {
        let tail = &build_version[idx + marker.len()..];
        let cl: String = tail.chars().take_while(|c| c.is_ascii_digit()).collect();
        if !cl.is_empty() { return Some(cl); }
    }
    None
}

fn parse_build_version_name(build_version: &str) -> Option<String> {
    // Example: ++Fortnite+Release-20.00-CL-19458861 -> 20.00
    let marker = "Release-";
    if let Some(idx) = build_version.find(marker) {
        let tail = &build_version[idx + marker.len()..];
        let ver: String = tail.chars().take_while(|c| c.is_ascii_digit() || *c == '.').collect();
        if !ver.is_empty() { return Some(ver.trim_end_matches('.').to_string()); }
    }
    None
}

fn dir_size_bytes(path: &Path, limit_files: usize) -> u64 {
    let mut total: u64 = 0;
    let mut count: usize = 0;
    let mut stack = vec![path.to_path_buf()];
    while let Some(cur) = stack.pop() {
        if let Ok(entries) = fs::read_dir(&cur) {
            for entry in entries.flatten() {
                let p = entry.path();
                if let Ok(meta) = entry.metadata() {
                    if meta.is_dir() {
                        // only shallow-ish scan to avoid long hangs
                        if count < limit_files { stack.push(p); }
                    } else {
                        total = total.saturating_add(meta.len());
                        count += 1;
                        if count >= limit_files { return total; }
                    }
                }
            }
        }
    }
    total
}

fn required_files(root: &Path) -> Vec<PathBuf> {
    vec![
        root.join("FortniteGame/Binaries/Win64/FortniteClient-Win64-Shipping.exe"),
        root.join("FortniteGame/Binaries/Win64/FortniteLauncher.exe"),
        root.join("Cloud/cloudcontent.json"),
        root.join("Engine/Binaries/Win64/CrashReportClient.exe"),
    ]
}

fn detect_installation_internal(input: &str) -> InstallStatus {
    let normalized = normalize_install_path(input);
    let path_str = normalized.to_string_lossy().to_string();
    let exists = normalized.exists();
    let mut missing_files: Vec<String> = Vec::new();
    let mut warnings: Vec<String> = Vec::new();
    let mut build_version: Option<String> = None;
    let mut detected_version: Option<String> = None;
    let mut detected_cl: Option<String> = None;

    if !exists {
        return InstallStatus {
            path: path_str,
            exists: false,
            is_valid_structure: false,
            detected_version: None,
            detected_cl: None,
            build_version: None,
            is_target_build: false,
            compatibility: "missing".to_string(),
            missing_files: vec!["Selected install path does not exist.".to_string()],
            warnings: vec![],
            checked_at: Utc::now().to_rfc3339(),
            shipping_exe: None,
            launcher_exe: None,
            install_size_bytes: 0,
        };
    }

    for req in required_files(&normalized) {
        if !req.exists() {
            missing_files.push(req.strip_prefix(&normalized).unwrap_or(&req).to_string_lossy().to_string());
        }
    }

    let cloud_path = normalized.join("Cloud/cloudcontent.json");
    if cloud_path.exists() {
        match fs::read_to_string(&cloud_path) {
            Ok(raw) => match serde_json::from_str::<serde_json::Value>(&raw) {
                Ok(v) => {
                    let bv = v.get("BuildVersion").and_then(|x| x.as_str()).map(|s| s.to_string());
                    if let Some(bv) = bv {
                        detected_cl = parse_build_cl(&bv);
                        detected_version = parse_build_version_name(&bv);
                        build_version = Some(bv);
                    } else {
                        warnings.push("cloudcontent.json is missing BuildVersion.".to_string());
                    }
                }
                Err(e) => warnings.push(format!("cloudcontent.json could not be parsed: {e}")),
            },
            Err(e) => warnings.push(format!("cloudcontent.json could not be read: {e}")),
        }
    } else {
        warnings.push("Cloud/cloudcontent.json not found; version cannot be fully verified.".to_string());
    }

    let shipping_exe = normalized.join("FortniteGame/Binaries/Win64/FortniteClient-Win64-Shipping.exe");
    let launcher_exe = normalized.join("FortniteGame/Binaries/Win64/FortniteLauncher.exe");

    let is_target_build = build_version.as_deref() == Some(TARGET_BUILD)
        || (detected_version.as_deref() == Some(TARGET_VERSION) && detected_cl.as_deref() == Some(TARGET_CL));

    let is_valid_structure = shipping_exe.exists() && launcher_exe.exists();
    let compatibility = if !is_valid_structure {
        "missing".to_string()
    } else if is_target_build {
        "compatible".to_string()
    } else if build_version.is_some() {
        "mismatch".to_string()
    } else {
        "unknown".to_string()
    };

    if detected_version.is_some() && detected_version.as_deref() != Some(TARGET_VERSION) {
        warnings.push(format!(
            "Detected version {} does not match target {}.",
            detected_version.clone().unwrap_or_default(),
            TARGET_VERSION
        ));
    }
    if detected_cl.is_some() && detected_cl.as_deref() != Some(TARGET_CL) {
        warnings.push(format!(
            "Detected CL {} does not match target CL {}.",
            detected_cl.clone().unwrap_or_default(),
            TARGET_CL
        ));
    }

    let install_size_bytes = dir_size_bytes(&normalized.join("FortniteGame"), 4000);

    InstallStatus {
        path: path_str,
        exists: true,
        is_valid_structure,
        detected_version,
        detected_cl,
        build_version,
        is_target_build,
        compatibility,
        missing_files,
        warnings,
        checked_at: Utc::now().to_rfc3339(),
        shipping_exe: if shipping_exe.exists() { Some(shipping_exe.to_string_lossy().to_string()) } else { None },
        launcher_exe: if launcher_exe.exists() { Some(launcher_exe.to_string_lossy().to_string()) } else { None },
        install_size_bytes,
    }
}

#[tauri::command]
fn get_target_build() -> serde_json::Value {
    serde_json::json!({
        "version": TARGET_VERSION,
        "cl": TARGET_CL,
        "buildVersion": TARGET_BUILD,
        "label": "Fortnite Chapter 3 Season 2"
    })
}

#[tauri::command]
fn detect_installation(path: String) -> InstallStatus {
    detect_installation_internal(&path)
}

#[tauri::command]
fn default_install_candidates() -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    let mut push = |p: PathBuf| {
        if p.exists() {
            let s = p.to_string_lossy().to_string();
            if !out.iter().any(|x| x.eq_ignore_ascii_case(&s)) { out.push(s); }
        }
    };
    if let Ok(user) = std::env::var("USERPROFILE") {
        let u = PathBuf::from(&user);
        push(u.join("Downloads\\20.00"));
        push(u.join("Desktop\\20.00"));
        push(u.join("Documents\\20.00"));
    }
    push(PathBuf::from("C:\\Fortnite\\20.00"));
    push(PathBuf::from("D:\\Fortnite\\20.00"));
    push(PathBuf::from("C:\\Games\\Fortnite\\20.00"));
    // Also detect current workspace-style location relative to cwd
    if let Ok(cwd) = std::env::current_dir() {
        push(cwd.join("20.00"));
        if let Some(parent) = cwd.parent() { push(parent.join("20.00")); }
    }
    out
}

#[tauri::command]
fn load_settings(app: AppHandle) -> Result<LauncherSettings, String> {
    let path = settings_path(&app)?;
    if !path.exists() {
        let defaults = LauncherSettings::default();
        write_json_file(&path, &defaults)?;
        return Ok(defaults);
    }
    let mut settings: LauncherSettings = read_json_file(&path).unwrap_or_default();
    // sanitize / ensure online defaults if empty
    let defaults = LauncherSettings::default();
    if settings.api_base_url.trim().is_empty() { settings.api_base_url = defaults.api_base_url; }
    if settings.web_base_url.trim().is_empty() { settings.web_base_url = defaults.web_base_url; }
    if settings.display_name.trim().is_empty() { settings.display_name = defaults.display_name; }
    Ok(settings)
}

#[tauri::command]
fn save_settings(app: AppHandle, settings: LauncherSettings) -> Result<LauncherSettings, String> {
    let path = settings_path(&app)?;
    let mut s = settings;
    // Hard guard: never persist localhost/local hosts-style values as defaults; keep user-provided https URLs.
    if s.api_base_url.trim().is_empty() { s.api_base_url = LauncherSettings::default().api_base_url; }
    if s.web_base_url.trim().is_empty() { s.web_base_url = LauncherSettings::default().web_base_url; }
    write_json_file(&path, &s)?;
    Ok(s)
}

#[tauri::command]
fn get_system_info(app: AppHandle) -> SystemInfo {
    let mut sys = System::new();
    sys.refresh_memory();
    // CPU brand (best effort)
    let cpu = std::env::var("PROCESSOR_IDENTIFIER").unwrap_or_else(|_| "Windows PC".to_string());
    let total = sys.total_memory() as f64 / 1024.0 / 1024.0 / 1024.0;
    let avail = sys.available_memory() as f64 / 1024.0 / 1024.0 / 1024.0;
    let version = app.package_info().version.to_string();
    SystemInfo {
        os: std::env::consts::OS.to_string(),
        os_version: System::long_os_version().unwrap_or_else(|| "Windows".to_string()),
        cpu,
        total_memory_gb: (total * 10.0).round() / 10.0,
        available_memory_gb: (avail * 10.0).round() / 10.0,
        app_version: version,
    }
}

#[tauri::command]
fn open_path(path: String) -> Result<(), String> {
    let p = PathBuf::from(&path);
    if !p.exists() { return Err(format!("Path does not exist: {path}")); }
    open::that_detached(&p).map_err(|e| format!("Failed to open path: {e}"))
}

#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err("Only http/https URLs are allowed.".to_string());
    }
    open::that_detached(&url).map_err(|e| format!("Failed to open URL: {e}"))
}

#[tauri::command]
fn launch_fortnite(install_path: String, launch_args: Option<String>) -> LaunchResult {
    let status = detect_installation_internal(&install_path);
    if !status.exists || !status.is_valid_structure {
        return LaunchResult {
            ok: false,
            message: "Cannot launch: selected Fortnite installation is missing required files.".to_string(),
            pid: None,
            command: String::new(),
        };
    }
    if !status.is_target_build {
        return LaunchResult {
            ok: false,
            message: format!(
                "Cannot launch: installation is not the verified target build ({}-CL-{}). Detected: {} (CL {}). Select a compatible 20.00 install.",
                TARGET_VERSION,
                TARGET_CL,
                status.detected_version.unwrap_or_else(|| "unknown".to_string()),
                status.detected_cl.unwrap_or_else(|| "unknown".to_string())
            ),
            pid: None,
            command: String::new(),
        };
    }

    let exe = status.shipping_exe.clone().unwrap_or_default();
    let exe_path = PathBuf::from(&exe);
    if !exe_path.exists() {
        return LaunchResult { ok: false, message: "Shipping executable not found.".to_string(), pid: None, command: exe };
    }

    // IMPORTANT: Direct local process start only. No DLL injection, no redirects, no auth bypass, no hosts edits.
    // NOTE: An Epic-distributed Fortnite client may hand off to Epic Games Launcher when started directly.
    // That is the original client's behavior; NEXUS does not control Epic services and does not bypass them.
    let mut cmd = Command::new(&exe_path);
    cmd.current_dir(exe_path.parent().unwrap_or(Path::new(&status.path)));

    // Safe, user-visible optional args only (display-related). No auth/bypass flags.
    let mut applied_args: Vec<String> = Vec::new();
    if let Some(extra) = launch_args {
        for arg in extra.split_whitespace() {
            let lower = arg.to_lowercase();
            let blocked = ["-auth_login", "-auth_password", "-auth_type"];
            if blocked.iter().any(|b| lower.starts_with(b)) { continue; }
            let allowed_prefixes = ["-windowed", "-fullscreen", "-nosound", "-dx11", "-dx12", "-resx=", "-resy=", "-log"];
            if allowed_prefixes.iter().any(|p| lower.starts_with(p)) {
                applied_args.push(arg.to_string());
            }
        }
    }
    // Always include -LOG for diagnostics (harmless).
    if !applied_args.iter().any(|a| a.eq_ignore_ascii_case("-log")) {
        applied_args.push("-LOG".to_string());
    }

    for a in &applied_args { cmd.arg(a); }

    match cmd.spawn() {
        Ok(child) => {
            let pid = child.id();
            let command = format!("{} {}", exe, applied_args.join(" ")).trim().to_string();
            LaunchResult {
                ok: true,
                message: "Launch command issued for FortniteClient-Win64-Shipping.exe (verified 20.00-CL-19458861). No files were modified. Note: Epic-distributed builds may hand off to Epic Games Launcher when opened directly; NEXUS does not bypass Epic services.".to_string(),
                pid: Some(pid),
                command,
            }
        }
        Err(e) => LaunchResult {
            ok: false,
            message: format!("Failed to start Fortnite executable: {e}"),
            pid: None,
            command: exe,
        }
    }
}

#[tauri::command]
fn get_launcher_log_path(app: AppHandle) -> Result<String, String> {
    let dir = app.path().app_log_dir().map_err(|e| format!("Failed to resolve log dir: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create log dir: {e}"))?;
    Ok(dir.to_string_lossy().to_string())
}

#[tauri::command]
fn write_launcher_log(app: AppHandle, level: String, message: String) -> Result<(), String> {
    let dir = app.path().app_log_dir().map_err(|e| format!("Failed to resolve log dir: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create log dir: {e}"))?;
    let file = dir.join("nexus-launcher.log");
    let line = format!("{} [{}] {}\n", Utc::now().to_rfc3339(), level.to_uppercase(), message);
    use std::io::Write;
    let mut f = fs::OpenOptions::new().create(true).append(true).open(&file)
        .map_err(|e| format!("Failed to open log file: {e}"))?;
    f.write_all(line.as_bytes()).map_err(|e| format!("Failed to write log: {e}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            get_target_build,
            detect_installation,
            default_install_candidates,
            load_settings,
            save_settings,
            get_system_info,
            open_path,
            open_url,
            launch_fortnite,
            get_launcher_log_path,
            write_launcher_log,
        ])
        .run(tauri::generate_context!())
        .expect("error while running NEXUS OG LAUNCHER");
}
