import JSZip from 'jszip';
import { BrandConfig, ScrcpyConfig } from '../types';

export const SCRCPY_REPO_URL = 'https://github.com/Genymobile/scrcpy';
export const SCRCPY_RELEASES_URL = 'https://github.com/Genymobile/scrcpy/releases/latest';

export function slugifyAppName(name: string): string {
  const clean = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'netxxus-screen';
}

export function escapeShellArg(value: string): string {
  return value.replace(/"/g, '\\"');
}

export function buildScrcpyArgs(config: ScrcpyConfig, brand: BrandConfig): string[] {
  const args: string[] = [];

  if (config.serialOrIp.trim()) {
    args.push(`--serial="${escapeShellArg(config.serialOrIp.trim())}"`);
  }

  const title = (brand.windowTitle || brand.appName || 'Netxxus Screen').trim();
  if (title) {
    args.push(`--window-title="${escapeShellArg(title)}"`);
  }

  if (brand.borderlessWindow && !config.fullscreen) {
    args.push('--window-borderless');
  }

  if (!config.fullscreen && brand.windowWidth > 0) {
    args.push(`--window-width=${brand.windowWidth}`);
  }

  if (config.maxSize > 0) {
    args.push(`--max-size=${config.maxSize}`);
  }

  if (config.maxFps > 0) {
    args.push(`--max-fps=${config.maxFps}`);
  }

  args.push(`--video-bit-rate=${config.videoBitrate}M`);
  args.push(`--video-codec=${config.videoCodec}`);

  if (config.videoBuffer > 0) {
    args.push(`--video-buffer=${config.videoBuffer}`);
  }

  if (config.noAudio) {
    args.push('--no-audio');
  } else {
    if (config.audioSource !== 'output') {
      args.push(`--audio-source=${config.audioSource}`);
    }
    if (config.audioBitrate !== 128) {
      args.push(`--audio-bit-rate=${config.audioBitrate}K`);
    }
  }

  if (config.turnScreenOff) args.push('--turn-screen-off');
  if (config.stayAwake) args.push('--stay-awake');
  if (config.alwaysOnTop) args.push('--always-on-top');
  if (config.fullscreen) args.push('--fullscreen');
  if (config.showTouches) args.push('--show-touches');
  if (config.powerOffOnClose) args.push('--power-off-on-close');
  if (config.noControl) args.push('--no-control');
  if (config.disableScreensaver) args.push('--disable-screensaver');

  if (config.orientation !== 'auto') {
    args.push(`--capture-orientation=${config.orientation}`);
  }

  if (config.crop.trim()) {
    args.push(`--crop=${config.crop.trim()}`);
  }

  if (!config.noControl && config.keyboardMode !== 'sdk') {
    args.push(`--keyboard=${config.keyboardMode}`);
  }

  if (!config.noControl && config.mouseMode !== 'sdk') {
    args.push(`--mouse=${config.mouseMode}`);
  }

  if (config.recordEnabled) {
    const base = (config.recordFilename.trim() || 'netxxus-screen').replace(/\.(mp4|mkv)$/i, '');
    args.push(`--record="${escapeShellArg(base)}.${config.recordFormat}"`);
  }

  return args;
}

export function buildScrcpyCommand(config: ScrcpyConfig, brand: BrandConfig): string {
  return `scrcpy ${buildScrcpyArgs(config, brand).join(' ')}`;
}

export function buildWindowsBat(config: ScrcpyConfig, brand: BrandConfig): string {
  const args = buildScrcpyArgs(config, brand).join(' ');
  const appName = brand.appName || 'Netxxus Screen';
  const waitLoop = config.autoConnect
    ? `
:wait_device
"%ADB_BIN%" start-server >nul 2>nul
"%ADB_BIN%" devices | findstr /R /C:"[0-9a-zA-Z].*device$" >nul
if %errorlevel% neq 0 (
  cls
  echo.
  echo   ${appName}
  echo   ${brand.tagline || 'Tu pantalla grande en un clic'}
  echo.
  echo   Conecta tu celular por cable USB y permite la Depuracion USB.
  echo   La pantalla grande se abrira automaticamente...
  echo.
  timeout /t 2 /nobreak >nul
  goto wait_device
)
`
    : '';

  return `@echo off
chcp 65001 >nul
title ${appName}
setlocal

rem Prioridad 1: motor portable en .\engine\ (desde ${SCRCPY_REPO_URL})
set "SCRCPY_BIN=scrcpy"
set "ADB_BIN=adb"
if exist "%~dp0engine\\scrcpy.exe" (
  set "SCRCPY_BIN=%~dp0engine\\scrcpy.exe"
  if exist "%~dp0engine\\adb.exe" set "ADB_BIN=%~dp0engine\\adb.exe"
)

where "%SCRCPY_BIN%" >nul 2>nul
if %errorlevel% neq 0 (
  if not exist "%SCRCPY_BIN%" (
    echo.
    echo   [${appName}] No se encontro el motor scrcpy (${SCRCPY_REPO_URL}).
    echo   Instalando automaticamente con winget...
    winget install --id Genymobile.scrcpy -e --accept-source-agreements --accept-package-agreements
    if %errorlevel% neq 0 (
      echo.
      echo   Descarga la version oficial en: ${SCRCPY_RELEASES_URL}
      pause
      exit /b 1
    )
  )
)
${waitLoop}
echo.
echo   Abriendo ${appName}...
"%SCRCPY_BIN%" ${args}
`;
}

export function buildPowerShellScript(config: ScrcpyConfig, brand: BrandConfig): string {
  const args = buildScrcpyArgs(config, brand).join(' ');
  const appName = brand.appName || 'Netxxus Screen';
  return `# ${appName} — Lanzador Automático (Motor: ${SCRCPY_REPO_URL})
$Host.UI.RawUI.WindowTitle = "${appName}"

$localScrcpy = Join-Path $PSScriptRoot "engine\\scrcpy.exe"
$localAdb = Join-Path $PSScriptRoot "engine\\adb.exe"
$scrcpyBin = if (Test-Path $localScrcpy) { $localScrcpy } else { "scrcpy" }
$adbBin = if (Test-Path $localAdb) { $localAdb } else { "adb" }

if ($scrcpyBin -eq "scrcpy" -and -not (Get-Command scrcpy -ErrorAction SilentlyContinue)) {
  Write-Host "Instalando motor oficial Genymobile/scrcpy..." -ForegroundColor Yellow
  winget install --id Genymobile.scrcpy -e --accept-source-agreements --accept-package-agreements
}

${
  config.autoConnect
    ? `Write-Host "${appName}" -ForegroundColor Cyan
Write-Host "Esperando tu celular... se abrira automaticamente al conectarlo." -ForegroundColor Gray
& $adbBin start-server | Out-Null
while (-not ((& $adbBin devices) -match "\\tdevice$")) {
  Start-Sleep -Seconds 2
}`
    : ''
}

& $scrcpyBin ${args}
`;
}

export function buildSetupEngineWindowsPs1(brand: BrandConfig): string {
  const appName = brand.appName || 'Netxxus Screen';
  return `# Descarga automatica del motor oficial Genymobile/scrcpy en ./engine/
# Para empaquetar ${appName} sin que el usuario tenga que instalar nada aparte.

$ErrorActionPreference = "Stop"
$engineDir = Join-Path $PSScriptRoot "engine"
$apiUrl = "https://api.github.com/repos/Genymobile/scrcpy/releases/latest"

Write-Host "Consultando ultima version oficial en GitHub (Genymobile/scrcpy)..." -ForegroundColor Cyan
$release = Invoke-RestMethod -Uri $apiUrl -Headers @{ "User-Agent" = "NetxxusScreen" }
$asset = $release.assets | Where-Object { $_.name -match "win64.*\\.zip$" } | Select-Object -First 1

if (-not $asset) {
  throw "No se encontro el archivo win64.zip en la ultima release de Genymobile/scrcpy."
}

$zipPath = Join-Path $env:TEMP $asset.name
Write-Host "Descargando $($asset.name)..." -ForegroundColor Gray
Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $zipPath

if (Test-Path $engineDir) { Remove-Item $engineDir -Recurse -Force }
$tempExtract = Join-Path $env:TEMP "scrcpy_extract_netxxus"
if (Test-Path $tempExtract) { Remove-Item $tempExtract -Recurse -Force }

Expand-Archive -Path $zipPath -DestinationPath $tempExtract -Force
$innerFolder = Get-ChildItem -Path $tempExtract -Directory | Select-Object -First 1
Move-Item -Path $innerFolder.FullName -Destination $engineDir

Remove-Item $zipPath -Force
Remove-Item $tempExtract -Recurse -Force

Write-Host "Motor scrcpy $($release.tag_name) listo en ./engine/" -ForegroundColor Green
Write-Host "Ya puedes ejecutar: npm run build:win" -ForegroundColor Gray
`;
}

export function buildUnixShellScript(config: ScrcpyConfig, brand: BrandConfig): string {
  const args = buildScrcpyArgs(config, brand).join(' ');
  const appName = brand.appName || 'Netxxus Screen';
  return `#!/usr/bin/env bash
set -euo pipefail

# ${appName} — ${brand.tagline || 'Tu pantalla grande en un clic'}
# Motor oficial: ${SCRCPY_REPO_URL}

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SCRCPY_BIN="scrcpy"
ADB_BIN="adb"

if [[ -x "$SCRIPT_DIR/engine/scrcpy" ]]; then
  SCRCPY_BIN="$SCRIPT_DIR/engine/scrcpy"
  [[ -x "$SCRIPT_DIR/engine/adb" ]] && ADB_BIN="$SCRIPT_DIR/engine/adb"
fi

if [[ "$SCRCPY_BIN" == "scrcpy" ]] && ! command -v scrcpy >/dev/null 2>&1; then
  echo "Necesitas el motor oficial Genymobile/scrcpy:"
  echo "  macOS:  brew install scrcpy android-platform-tools"
  echo "  Linux:  sudo apt install scrcpy adb"
  echo "  GitHub: ${SCRCPY_RELEASES_URL}"
  exit 1
fi

"$ADB_BIN" start-server >/dev/null 2>&1 || true

${
  config.autoConnect
    ? `echo "${appName} — Esperando tu celular..."
echo "Se abrirá en pantalla grande automáticamente al conectarlo."
until "$ADB_BIN" devices | awk 'NR>1 && $2=="device" {found=1} END {exit !found}'; do
  sleep 2
done`
    : ''
}

exec "$SCRCPY_BIN" ${args}
`;
}

export interface ProjectFile {
  path: string;
  label: string;
  content: string;
}

export function generateElectronProjectFiles(
  config: ScrcpyConfig,
  brand: BrandConfig
): ProjectFile[] {
  const slug = slugifyAppName(brand.appName);
  const safeName = brand.appName || 'Netxxus Screen';
  const safeTitle = brand.windowTitle || safeName;
  const safeTagline = brand.tagline || 'Tu pantalla grande en un clic';
  const safeAuthor = brand.author || 'Netxxus';
  const argsArray = buildScrcpyArgs(config, brand).map((a) => a.replace(/"/g, ''));

  const packageJson = JSON.stringify(
    {
      name: slug,
      version: '1.0.0',
      description: safeTagline,
      author: safeAuthor,
      main: 'main.js',
      scripts: {
        start: 'electron .',
        'setup:engine:win': 'powershell -ExecutionPolicy Bypass -File setup-engine.ps1',
        'build:win': 'electron-builder --win',
        'build:mac': 'electron-builder --mac',
        'build:linux': 'electron-builder --linux',
      },
      devDependencies: {
        electron: '^33.0.0',
        'electron-builder': '^25.0.0',
      },
      build: {
        appId: `com.${slug.replace(/-/g, '')}.app`,
        productName: safeName,
        files: ['main.js', 'preload.js', 'index.html', 'assets/**/*'],
        extraResources: [
          {
            from: 'engine',
            to: 'engine',
            filter: ['**/*'],
          },
        ],
        win: { target: 'nsis' },
        mac: { target: 'dmg', category: 'public.app-category.entertainment' },
      },
    },
    null,
    2
  );

  const mainJs = `const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { spawn, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

let mainWindow;
let scrcpyProcess = null;
let autoLaunchEnabled = ${config.autoConnect ? 'true' : 'false'};
let lastLaunchedSerial = null;
let pollTimer = null;

// Resuelve el motor oficial Genymobile/scrcpy:
// 1) Empaquetado junto a la app (resources/engine/)
// 2) Carpeta local de desarrollo (./engine/)
// 3) Instalado en el sistema (PATH)
function resolveBinary(name) {
  const ext = process.platform === 'win32' ? '.exe' : '';
  const candidates = [
    path.join(process.resourcesPath || '', 'engine', name + ext),
    path.join(__dirname, 'engine', name + ext),
  ];
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return { bin: candidate, source: 'portable' };
    }
  }
  return { bin: name, source: 'system' };
}

function getEngineInfo() {
  const scrcpy = resolveBinary('scrcpy');
  return new Promise((resolve) => {
    execFile(scrcpy.bin, ['--version'], (err, stdout) => {
      if (err) {
        resolve({ installed: false, source: 'missing', version: '' });
        return;
      }
      const firstLine = (stdout || '').split(/\\r?\\n/)[0] || 'scrcpy';
      resolve({ installed: true, source: scrcpy.source, version: firstLine.trim() });
    });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 680,
    height: 490,
    resizable: false,
    title: ${JSON.stringify(safeTitle)},
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#F5F5F7',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile('index.html');
  startDeviceWatch();
}

function listDevices() {
  const adb = resolveBinary('adb');
  return new Promise((resolve) => {
    execFile(adb.bin, ['devices'], (err, stdout) => {
      if (err) {
        resolve({ ok: false, error: 'Motor scrcpy/adb no detectado.', devices: [] });
        return;
      }
      const lines = stdout.split(/\\r?\\n/).slice(1).filter(Boolean);
      const devices = lines
        .map((line) => line.trim().split(/\\s+/))
        .filter((parts) => parts[0] && parts[1] === 'device')
        .map(([serial]) => ({ serial }));
      resolve({ ok: true, devices });
    });
  });
}

function launchMirror(serial) {
  if (scrcpyProcess) return { ok: true, running: true };
  const scrcpy = resolveBinary('scrcpy');
  const baseArgs = ${JSON.stringify(argsArray, null, 4)};
  const finalArgs = serial
    ? ['--serial=' + serial, ...baseArgs.filter((a) => !a.startsWith('--serial='))]
    : baseArgs;

  lastLaunchedSerial = serial || 'auto';
  scrcpyProcess = spawn(scrcpy.bin, finalArgs, { stdio: 'ignore' });
  notifyState();

  scrcpyProcess.on('error', () => {
    scrcpyProcess = null;
    notifyState([], 'No se encontró el motor scrcpy.');
  });

  scrcpyProcess.on('close', () => {
    scrcpyProcess = null;
    notifyState();
  });
  return { ok: true, running: true };
}

function notifyState(devices = [], error = '') {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('netxxus:state', {
      running: Boolean(scrcpyProcess),
      autoLaunch: autoLaunchEnabled,
      devices,
      error,
    });
  }
}

function startDeviceWatch() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(async () => {
    const res = await listDevices();
    if (!res.ok) {
      notifyState([], res.error);
      return;
    }
    if (res.devices.length === 0) {
      lastLaunchedSerial = null;
    } else if (
      autoLaunchEnabled &&
      !scrcpyProcess &&
      res.devices[0].serial !== lastLaunchedSerial
    ) {
      launchMirror(res.devices[0].serial);
    }
    notifyState(res.devices);
  }, 2000);
}

ipcMain.handle('netxxus:engine', () => getEngineInfo());
ipcMain.handle('netxxus:openReleases', () => shell.openExternal(${JSON.stringify(SCRCPY_RELEASES_URL)}));
ipcMain.handle('netxxus:start', async (_event, serial) => launchMirror(serial));
ipcMain.handle('netxxus:stop', () => {
  if (scrcpyProcess) {
    scrcpyProcess.kill();
    scrcpyProcess = null;
  }
  notifyState();
  return { ok: true };
});
ipcMain.handle('netxxus:toggleAuto', (_event, enabled) => {
  autoLaunchEnabled = Boolean(enabled);
  notifyState();
  return autoLaunchEnabled;
});
ipcMain.handle('netxxus:connectWifi', (_event, endpoint) => {
  const adb = resolveBinary('adb');
  return new Promise((resolve) => {
    execFile(adb.bin, ['connect', endpoint], (err, stdout) => {
      resolve({ ok: !err, message: err ? err.message : stdout.trim() });
    });
  });
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (pollTimer) clearInterval(pollTimer);
  if (scrcpyProcess) scrcpyProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});
`;

  const preloadJs = `const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('netxxus', {
  engineInfo: () => ipcRenderer.invoke('netxxus:engine'),
  openReleases: () => ipcRenderer.invoke('netxxus:openReleases'),
  start: (serial) => ipcRenderer.invoke('netxxus:start', serial),
  stop: () => ipcRenderer.invoke('netxxus:stop'),
  setAuto: (enabled) => ipcRenderer.invoke('netxxus:toggleAuto', enabled),
  connectWifi: (endpoint) => ipcRenderer.invoke('netxxus:connectWifi', endpoint),
  onState: (cb) => ipcRenderer.on('netxxus:state', (_e, data) => cb(data)),
});
`;

  const indexHtml = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <style>
      :root { --accent: ${brand.accentColor}; --bg: #F5F5F7; --card: #FFFFFF; --ink: #1D1D1F; --muted: #6E6E73; }
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif; }
      body { margin: 0; background: var(--bg); color: var(--ink); display: flex; align-items: center; justify-content: center; height: 100vh; padding: 28px; -webkit-app-region: drag; }
      .card { width: 100%; max-width: 560px; background: var(--card); border-radius: 24px; padding: 34px 32px; border: 1px solid rgba(0,0,0,0.07); text-align: center; -webkit-app-region: no-drag; }
      .logo { width: 56px; height: 56px; border-radius: 16px; background: var(--accent); color: #fff; font-size: 24px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px; }
      h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
      p.sub { margin: 6px 0 18px; color: var(--muted); font-size: 14px; }
      .engine { font-size: 12px; color: var(--muted); margin-bottom: 14px; }
      .status { font-size: 13px; color: var(--ink); margin-bottom: 20px; min-height: 20px; }
      .actions { display: flex; gap: 10px; justify-content: center; margin-bottom: 18px; flex-wrap: wrap; }
      button { border: none; border-radius: 12px; padding: 11px 20px; font-size: 14px; font-weight: 600; cursor: pointer; }
      .primary { background: var(--accent); color: #fff; }
      .secondary { background: #ECECF0; color: var(--ink); }
      .toggle { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); cursor: pointer; }
      .wifi { margin-top: 20px; padding-top: 16px; border-top: 1px solid rgba(0,0,0,0.07); display: flex; gap: 8px; }
      input { flex: 1; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.12); font-size: 13px; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="logo">${(safeName || 'N').charAt(0).toUpperCase()}</div>
      <h1>${safeName}</h1>
      <p class="sub">${safeTagline}</p>
      <div class="engine" id="engineLine">Verificando motor scrcpy...</div>
      <div class="status" id="status">Conecta tu celular por USB y se abrirá automáticamente.</div>
      <div class="actions">
        <button class="primary" id="startBtn">Abrir pantalla grande</button>
        <button class="secondary" id="stopBtn" style="display:none">Cerrar pantalla</button>
        <button class="secondary" id="dlEngineBtn" style="display:none">Descargar scrcpy</button>
      </div>
      <label class="toggle">
        <input type="checkbox" id="autoCheck" ${config.autoConnect ? 'checked' : ''} />
        Abrir automáticamente al conectar el celular
      </label>
      <div class="wifi">
        <input id="ipInput" placeholder="Opcional: IP por Wi-Fi (ej. 192.168.1.45:5555)" />
        <button class="secondary" id="wifiBtn">Conectar</button>
      </div>
    </div>
    <script>
      const engineLine = document.getElementById('engineLine');
      const statusEl = document.getElementById('status');
      const startBtn = document.getElementById('startBtn');
      const stopBtn = document.getElementById('stopBtn');
      const dlEngineBtn = document.getElementById('dlEngineBtn');
      const autoCheck = document.getElementById('autoCheck');

      window.netxxus.engineInfo().then((info) => {
        if (info.installed) {
          engineLine.textContent = info.version + ' · ' + (info.source === 'portable' ? 'integrado' : 'sistema');
          dlEngineBtn.style.display = 'none';
        } else {
          engineLine.textContent = 'Motor Genymobile/scrcpy no encontrado';
          dlEngineBtn.style.display = 'inline-block';
        }
      });

      dlEngineBtn.onclick = () => window.netxxus.openReleases();
      startBtn.onclick = () => window.netxxus.start();
      stopBtn.onclick = () => window.netxxus.stop();
      autoCheck.onchange = () => window.netxxus.setAuto(autoCheck.checked);
      document.getElementById('wifiBtn').onclick = async () => {
        const ep = document.getElementById('ipInput').value.trim();
        if (!ep) return;
        const res = await window.netxxus.connectWifi(ep);
        statusEl.textContent = res.message || 'Intentando conectar por Wi-Fi...';
      };
      window.netxxus.onState((s) => {
        if (s.error) {
          statusEl.textContent = s.error;
          return;
        }
        if (s.running) {
          statusEl.textContent = 'Proyectando en pantalla grande desde tu celular.';
          startBtn.style.display = 'none';
          stopBtn.style.display = 'inline-block';
        } else if (s.devices && s.devices.length) {
          statusEl.textContent = 'Celular listo: ' + s.devices[0].serial;
          startBtn.style.display = 'inline-block';
          stopBtn.style.display = 'none';
        } else {
          statusEl.textContent = 'Conecta tu celular por USB y se abrirá automáticamente.';
          startBtn.style.display = 'inline-block';
          stopBtn.style.display = 'none';
        }
      });
    </script>
  </body>
</html>
`;

  const readme = `# ${safeName}

${safeTagline}

Motor oficial: ${SCRCPY_REPO_URL}

## Empaquetar con el motor scrcpy integrado (Windows)
Ejecuta una sola vez para descargar la última versión oficial de \`Genymobile/scrcpy\` dentro de \`engine/\`:

\`\`\`bash
npm install
npm run setup:engine:win
npm run build:win
\`\`\`

El instalador final en \`dist/\` ya llevará **scrcpy y adb incluidos**, así que tus usuarios no tendrán que instalar nada adicional.

## Probar rápido en desarrollo
\`\`\`bash
npm start
\`\`\`

## Uso rápido en macOS / Linux
1. \`brew install scrcpy android-platform-tools\` (macOS) o \`sudo apt install scrcpy adb\` (Linux).
2. Ejecuta \`./lanzar-${slug}.sh\`.
`;

  return [
    { path: 'index.html', label: 'Interfaz', content: indexHtml },
    { path: 'main.js', label: 'Motor y auto', content: mainJs },
    { path: 'setup-engine.ps1', label: 'setup-engine.ps1', content: buildSetupEngineWindowsPs1(brand) },
    { path: 'package.json', label: 'package.json', content: packageJson },
    { path: 'preload.js', label: 'preload.js', content: preloadJs },
    { path: 'README-COMPILAR.md', label: 'Guía', content: readme },
  ];
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function downloadElectronProjectZip(config: ScrcpyConfig, brand: BrandConfig) {
  const zip = new JSZip();
  const slug = slugifyAppName(brand.appName);
  const folder = zip.folder(slug) || zip;

  const files = generateElectronProjectFiles(config, brand);
  files.forEach((f) => folder.file(f.path, f.content));

  folder.file(`lanzar-${slug}.bat`, buildWindowsBat(config, brand));
  folder.file(`lanzar-${slug}.sh`, buildUnixShellScript(config, brand));
  folder.file(`lanzar-${slug}.ps1`, buildPowerShellScript(config, brand));
  folder.file('engine/LEEME.txt', `Coloca aquí los binarios oficiales de ${SCRCPY_RELEASES_URL} o ejecuta: npm run setup:engine:win\n`);

  if (brand.logoDataUrl && brand.logoDataUrl.startsWith('data:image/')) {
    const base64 = brand.logoDataUrl.split(',')[1];
    const ext = brand.logoDataUrl.includes('png') ? 'png' : 'jpg';
    if (base64) {
      folder.file(`assets/logo.${ext}`, base64, { base64: true });
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${slug}-pc.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
