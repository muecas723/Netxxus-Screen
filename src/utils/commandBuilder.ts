import JSZip from 'jszip';
import { BrandConfig, ScrcpyConfig } from '../types';

export const SCRCPY_REPO_URL = 'https://github.com/Genymobile/scrcpy';
export const SCRCPY_RELEASES_URL = 'https://github.com/Genymobile/scrcpy/releases/latest';
export const DEFAULT_USER_REPO_URL = 'https://github.com/muecas723/Netxxus-Screen';

export function slugifyAppName(name: string): string {
  const clean = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'netxxus-screen';
}

export function toPascalIdentifier(name: string): string {
  const clean = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '');
  return clean || 'NetxxusScreen';
}

export function escapeShellArg(value: string): string {
  return value.replace(/"/g, '\\"');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeCSharp(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function buildScrcpyArgsList(config: ScrcpyConfig, brand: BrandConfig): string[] {
  const args: string[] = [];

  if (config.serialOrIp.trim()) {
    args.push(`--serial=${config.serialOrIp.trim()}`);
  }

  const title = (brand.windowTitle || brand.appName || 'Netxxus Screen').trim();
  if (title) {
    args.push(`--window-title=${title}`);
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
    args.push(`--record=${base}.${config.recordFormat}`);
  }

  return args;
}

export function buildScrcpyArgs(config: ScrcpyConfig, brand: BrandConfig): string[] {
  return buildScrcpyArgsList(config, brand).map((arg) => {
    const eqIdx = arg.indexOf('=');
    if (eqIdx === -1) return arg;
    const key = arg.slice(0, eqIdx);
    const val = arg.slice(eqIdx + 1);
    if (/\s/.test(val)) {
      return `${key}="${escapeShellArg(val)}"`;
    }
    return arg;
  });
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
    echo   Usa el archivo ${toPascalIdentifier(appName)}.exe portable que ya trae todo adentro.
    pause
    exit /b 1
  )
)
${waitLoop}
"%SCRCPY_BIN%" ${args}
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
  echo "Instala el motor oficial Genymobile/scrcpy:"
  echo "  macOS:  brew install scrcpy android-platform-tools"
  echo "  Linux:  sudo apt install scrcpy adb"
  exit 1
fi

"$ADB_BIN" start-server >/dev/null 2>&1 || true

${
  config.autoConnect
    ? `echo "${appName} — Esperando tu celular..."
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

export function generateNativeProjectFiles(
  config: ScrcpyConfig,
  brand: BrandConfig
): ProjectFile[] {
  const assemblyName = toPascalIdentifier(brand.appName || 'NetxxusScreen');
  const safeName = brand.appName || 'Netxxus Screen';
  const safeTagline = brand.tagline || 'Tu pantalla grande en un clic';
  const safeAuthor = brand.author || 'Netxxus';
  const repoUrl = (brand.website || DEFAULT_USER_REPO_URL).trim();
  const initial = (safeName.trim().charAt(0) || 'N').toUpperCase();
  const accentHex = /^#[0-9a-fA-F]{6}$/.test(brand.accentColor)
    ? brand.accentColor.toUpperCase()
    : '#0071E3';

  const argsListCSharp = buildScrcpyArgsList(config, brand)
    .map((a) => `            "${escapeCSharp(a)}"`)
    .join(',\n');

  const csproj = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <UseWPF>true</UseWPF>
    <AssemblyName>${assemblyName}</AssemblyName>
    <RootNamespace>NetxxusScreen</RootNamespace>
    <Product>${escapeXml(safeName)}</Product>
    <Company>${escapeXml(safeAuthor)}</Company>
    <Description>${escapeXml(safeTagline)}</Description>
    <Version>1.0.0</Version>

    <!-- Un solo .exe portable con TODO incluido (sin instalar nada) -->
    <RuntimeIdentifier>win-x64</RuntimeIdentifier>
    <SelfContained>true</SelfContained>
    <PublishSingleFile>true</PublishSingleFile>
    <IncludeNativeLibrariesForSelfExtract>true</IncludeNativeLibrariesForSelfExtract>
    <EnableCompressionInSingleFile>true</EnableCompressionInSingleFile>
    <DebugType>none</DebugType>
  </PropertyGroup>

  <!-- Motor oficial Genymobile/scrcpy incrustado dentro del .exe -->
  <ItemGroup Condition="Exists('engine.zip')">
    <EmbeddedResource Include="engine.zip" LogicalName="NetxxusScreen.engine.zip" />
  </ItemGroup>
</Project>
`;

  const appXaml = `<Application x:Class="NetxxusScreen.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             StartupUri="MainWindow.xaml">
  <Application.Resources>
    <SolidColorBrush x:Key="BrandAccent" Color="${accentHex}" />
  </Application.Resources>
</Application>
`;

  const appXamlCs = `using System.Windows;

namespace NetxxusScreen;

public partial class App : Application
{
}
`;

  const engineManagerCs = `using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;

namespace NetxxusScreen;

public sealed record DeviceInfo(string Serial, string State);

public sealed class EngineManager
{
    private const string EmbeddedResourceName = "NetxxusScreen.engine.zip";
    private readonly string _engineRoot;
    private Process? _scrcpyProcess;
    private string _lastError = string.Empty;

    public string ScrcpyExePath { get; private set; } = string.Empty;
    public string AdbExePath { get; private set; } = string.Empty;
    public bool IsEmbeddedEngine { get; private set; }
    public bool IsRunning => _scrcpyProcess is { HasExited: false };

    public event Action<bool, string>? MirrorStateChanged;

    public EngineManager()
    {
        var localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        _engineRoot = Path.Combine(localAppData, "${assemblyName}", "engine");
    }

    public async Task<(bool Ok, string Message)> EnsureEngineReadyAsync()
    {
        return await Task.Run(() =>
        {
            try
            {
                var assembly = Assembly.GetExecutingAssembly();
                using var resourceStream = assembly.GetManifestResourceStream(EmbeddedResourceName);

                if (resourceStream != null)
                {
                    var stampFile = Path.Combine(_engineRoot, ".engine_version");
                    var currentStamp = resourceStream.Length.ToString();

                    var existingScrcpy = FindBinary(_engineRoot, "scrcpy.exe");
                    var existingStamp = File.Exists(stampFile) ? File.ReadAllText(stampFile).Trim() : string.Empty;

                    if (existingScrcpy == null || existingStamp != currentStamp)
                    {
                        if (Directory.Exists(_engineRoot))
                        {
                            try { Directory.Delete(_engineRoot, true); } catch { }
                        }
                        Directory.CreateDirectory(_engineRoot);

                        using var archive = new ZipArchive(resourceStream, ZipArchiveMode.Read);
                        archive.ExtractToDirectory(_engineRoot, overwriteFiles: true);
                        File.WriteAllText(stampFile, currentStamp);
                    }

                    ScrcpyExePath = FindBinary(_engineRoot, "scrcpy.exe") ?? "scrcpy.exe";
                    AdbExePath = FindBinary(_engineRoot, "adb.exe") ?? "adb.exe";
                    IsEmbeddedEngine = true;
                    StartAdbServerQuietly();
                    return (true, "Motor scrcpy integrado listo.");
                }

                // Respaldo: carpeta engine/ junto al ejecutable o PATH del sistema
                var appDir = AppContext.BaseDirectory;
                var localScrcpy = FindBinary(Path.Combine(appDir, "engine"), "scrcpy.exe");
                if (localScrcpy != null)
                {
                    ScrcpyExePath = localScrcpy;
                    AdbExePath = FindBinary(Path.Combine(appDir, "engine"), "adb.exe") ?? "adb.exe";
                    IsEmbeddedEngine = true;
                    StartAdbServerQuietly();
                    return (true, "Motor scrcpy portable listo.");
                }

                ScrcpyExePath = "scrcpy.exe";
                AdbExePath = "adb.exe";
                IsEmbeddedEngine = false;
                StartAdbServerQuietly();
                return (true, "Usando motor scrcpy del sistema.");
            }
            catch (Exception ex)
            {
                return (false, $"Error al preparar el motor: {ex.Message}");
            }
        });
    }

    private void StartAdbServerQuietly()
    {
        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = AdbExePath,
                Arguments = "start-server",
                UseShellExecute = false,
                CreateNoWindow = true,
                WorkingDirectory = GetWorkingDirectory(AdbExePath)
            };
            using var proc = Process.Start(psi);
            proc?.WaitForExit(4000);
        }
        catch { }
    }

    private static string GetWorkingDirectory(string exePath)
    {
        var dir = Path.GetDirectoryName(exePath);
        return !string.IsNullOrWhiteSpace(dir) && Directory.Exists(dir) ? dir : AppContext.BaseDirectory;
    }

    private static string? FindBinary(string rootDir, string fileName)
    {
        if (!Directory.Exists(rootDir)) return null;
        return Directory.EnumerateFiles(rootDir, fileName, SearchOption.AllDirectories).FirstOrDefault();
    }

    public async Task<List<DeviceInfo>> ListDevicesAsync()
    {
        var devices = new List<DeviceInfo>();
        try
        {
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
            var psi = new ProcessStartInfo
            {
                FileName = AdbExePath,
                Arguments = "devices",
                UseShellExecute = false,
                RedirectStandardOutput = true,
                CreateNoWindow = true,
                WorkingDirectory = GetWorkingDirectory(AdbExePath)
            };

            using var proc = Process.Start(psi);
            if (proc == null) return devices;

            var output = await proc.StandardOutput.ReadToEndAsync(cts.Token);
            await proc.WaitForExitAsync(cts.Token);

            foreach (var rawLine in output.Split(new[] { '\\r', '\\n' }, StringSplitOptions.RemoveEmptyEntries).Skip(1))
            {
                var parts = rawLine.Trim().Split(new[] { ' ', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
                if (parts.Length >= 2)
                {
                    devices.Add(new DeviceInfo(parts[0], parts[1].ToLowerInvariant()));
                }
            }
        }
        catch
        {
            // Ignora timeout o inicializacion temporal de adb
        }
        return devices;
    }

    public async Task<string> ConnectWifiAsync(string endpoint)
    {
        try
        {
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(8));
            var psi = new ProcessStartInfo
            {
                FileName = AdbExePath,
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true,
                WorkingDirectory = GetWorkingDirectory(AdbExePath)
            };
            psi.ArgumentList.Add("connect");
            psi.ArgumentList.Add(endpoint.Trim());

            using var proc = Process.Start(psi);
            if (proc == null) return "No se pudo iniciar ADB.";
            var stdout = await proc.StandardOutput.ReadToEndAsync(cts.Token);
            var stderr = await proc.StandardError.ReadToEndAsync(cts.Token);
            await proc.WaitForExitAsync(cts.Token);
            return string.IsNullOrWhiteSpace(stdout) ? stderr.Trim() : stdout.Trim();
        }
        catch (OperationCanceledException)
        {
            return "Tiempo de espera agotado. Revisa la IP y que ambos estén en el mismo Wi-Fi.";
        }
        catch (Exception ex)
        {
            return ex.Message;
        }
    }

    public bool StartMirror(string? serial, bool fullscreen, bool noControl)
    {
        if (IsRunning) return true;
        _lastError = string.Empty;

        var args = new List<string>
        {
${argsListCSharp}
        };

        args.RemoveAll(a => a == "--fullscreen" || a == "--no-control" || a.StartsWith("--serial="));
        if (!string.IsNullOrWhiteSpace(serial)) args.Insert(0, $"--serial={serial}");
        if (fullscreen) args.Add("--fullscreen");
        if (noControl) args.Add("--no-control");

        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = ScrcpyExePath,
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardError = true,
                WorkingDirectory = GetWorkingDirectory(ScrcpyExePath)
            };

            foreach (var arg in args)
            {
                psi.ArgumentList.Add(arg);
            }

            var process = Process.Start(psi);
            if (process == null) return false;

            _scrcpyProcess = process;
            process.ErrorDataReceived += (_, e) =>
            {
                if (!string.IsNullOrWhiteSpace(e.Data))
                {
                    _lastError = e.Data.Trim();
                }
            };
            process.BeginErrorReadLine();

            process.EnableRaisingEvents = true;
            process.Exited += (_, _) =>
            {
                var exitCode = 0;
                try { exitCode = process.ExitCode; } catch { }
                var errorMessage = exitCode != 0 ? _lastError : string.Empty;
                _scrcpyProcess = null;
                MirrorStateChanged?.Invoke(false, errorMessage);
            };

            MirrorStateChanged?.Invoke(true, string.Empty);
            return true;
        }
        catch (Exception ex)
        {
            MirrorStateChanged?.Invoke(false, ex.Message);
            return false;
        }
    }

    public void StopMirror()
    {
        try
        {
            if (_scrcpyProcess is { HasExited: false })
            {
                _scrcpyProcess.Kill(entireProcessTree: true);
            }
        }
        catch { }
        finally
        {
            _scrcpyProcess = null;
            MirrorStateChanged?.Invoke(false, string.Empty);
        }
    }
}
`;

  const mainWindowXaml = `<Window x:Class="NetxxusScreen.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="${escapeXml(safeName)}"
        Width="600" Height="470"
        WindowStartupLocation="CenterScreen"
        WindowStyle="None"
        AllowsTransparency="True"
        Background="Transparent"
        ResizeMode="NoResize"
        Loaded="Window_Loaded"
        Closing="Window_Closing">
  <Window.Resources>
    <Style x:Key="PrimaryButton" TargetType="Button">
      <Setter Property="Foreground" Value="White" />
      <Setter Property="Background" Value="{StaticResource BrandAccent}" />
      <Setter Property="FontFamily" Value="Segoe UI Variable Text, Segoe UI" />
      <Setter Property="FontSize" Value="13.5" />
      <Setter Property="FontWeight" Value="SemiBold" />
      <Setter Property="Padding" Value="24,11" />
      <Setter Property="Cursor" Value="Hand" />
      <Setter Property="Template">
        <Setter.Value>
          <ControlTemplate TargetType="Button">
            <Border x:Name="Bd"
                    Background="{TemplateBinding Background}"
                    CornerRadius="11"
                    Padding="{TemplateBinding Padding}">
              <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center" />
            </Border>
            <ControlTemplate.Triggers>
              <Trigger Property="IsMouseOver" Value="True">
                <Setter TargetName="Bd" Property="Opacity" Value="0.9" />
              </Trigger>
              <Trigger Property="IsPressed" Value="True">
                <Setter TargetName="Bd" Property="Opacity" Value="0.8" />
              </Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>

    <Style x:Key="SecondaryButton" TargetType="Button">
      <Setter Property="Foreground" Value="#1D1D1F" />
      <Setter Property="Background" Value="#ECECF0" />
      <Setter Property="FontFamily" Value="Segoe UI Variable Text, Segoe UI" />
      <Setter Property="FontSize" Value="12.5" />
      <Setter Property="FontWeight" Value="Medium" />
      <Setter Property="Padding" Value="14,0" />
      <Setter Property="Height" Value="34" />
      <Setter Property="Cursor" Value="Hand" />
      <Setter Property="Template">
        <Setter.Value>
          <ControlTemplate TargetType="Button">
            <Border x:Name="Bd"
                    Background="{TemplateBinding Background}"
                    CornerRadius="9"
                    Padding="{TemplateBinding Padding}">
              <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center" />
            </Border>
            <ControlTemplate.Triggers>
              <Trigger Property="IsMouseOver" Value="True">
                <Setter TargetName="Bd" Property="Background" Value="#DFDFE5" />
              </Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>
  </Window.Resources>

  <Border CornerRadius="22" Background="#F5F5F7" BorderBrush="#1A000000" BorderThickness="1" Margin="14">
    <Border.Effect>
      <DropShadowEffect BlurRadius="28" ShadowDepth="6" Opacity="0.18" Color="#000000" />
    </Border.Effect>

    <Grid>
      <Grid.RowDefinitions>
        <RowDefinition Height="44" />
        <RowDefinition Height="*" />
      </Grid.RowDefinitions>

      <!-- Barra superior limpia tipo macOS -->
      <Border Grid.Row="0" Background="Transparent" MouseLeftButtonDown="Header_MouseLeftButtonDown">
        <Grid Margin="18,0,16,0">
          <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
            <Ellipse Width="11" Height="11" Fill="#FF5F57" Margin="0,0,7,0" Cursor="Hand" ToolTip="Cerrar" MouseLeftButtonUp="Close_Click" />
            <Ellipse Width="11" Height="11" Fill="#FEBC2E" Margin="0,0,7,0" Cursor="Hand" ToolTip="Minimizar" MouseLeftButtonUp="Minimize_Click" />
            <Ellipse Width="11" Height="11" Fill="#28C840" Opacity="0.45" />
          </StackPanel>
          <TextBlock x:Name="EngineLabel"
                     Text="Iniciando motor..."
                     HorizontalAlignment="Right"
                     VerticalAlignment="Center"
                     FontFamily="Segoe UI Variable Text, Segoe UI"
                     FontSize="11.5"
                     Foreground="#6E6E73" />
        </Grid>
      </Border>

      <!-- Contenido principal -->
      <Border Grid.Row="1" Margin="22,4,22,22" CornerRadius="18" Background="#FFFFFF" BorderBrush="#14000000" BorderThickness="1" Padding="28,24">
        <StackPanel VerticalAlignment="Center">
          <Border Width="54" Height="54" CornerRadius="15" Background="{StaticResource BrandAccent}" HorizontalAlignment="Center" Margin="0,0,0,12">
            <TextBlock Text="${escapeXml(initial)}"
                       Foreground="White"
                       FontFamily="Segoe UI Variable Display, Segoe UI"
                       FontSize="24"
                       FontWeight="SemiBold"
                       HorizontalAlignment="Center"
                       VerticalAlignment="Center" />
          </Border>

          <TextBlock Text="${escapeXml(safeName)}"
                     FontFamily="Segoe UI Variable Display, Segoe UI"
                     FontSize="24"
                     FontWeight="SemiBold"
                     Foreground="#1D1D1F"
                     HorizontalAlignment="Center" />

          <TextBlock Text="${escapeXml(safeTagline)}"
                     FontFamily="Segoe UI Variable Text, Segoe UI"
                     FontSize="13"
                     Foreground="#6E6E73"
                     HorizontalAlignment="Center"
                     Margin="0,4,0,16" />

          <TextBlock x:Name="StatusText"
                     Text="Conecta tu celular por USB y se abrirá automáticamente."
                     FontFamily="Segoe UI Variable Text, Segoe UI"
                     FontSize="13"
                     Foreground="#1D1D1F"
                     TextAlignment="Center"
                     TextWrapping="Wrap"
                     Margin="0,0,0,18" />

          <StackPanel Orientation="Horizontal" HorizontalAlignment="Center" Margin="0,0,0,18">
            <Button x:Name="ActionButton"
                    Style="{StaticResource PrimaryButton}"
                    Content="Abrir pantalla grande"
                    Click="ActionButton_Click" />
          </StackPanel>

          <StackPanel Orientation="Horizontal" HorizontalAlignment="Center" Margin="0,0,0,16">
            <CheckBox x:Name="AutoCheck"
                      Content="Auto-abrir al conectar"
                      IsChecked="${config.autoConnect ? 'True' : 'False'}"
                      FontSize="12"
                      Foreground="#6E6E73"
                      Margin="0,0,14,0" />
            <CheckBox x:Name="FullscreenCheck"
                      Content="Pantalla completa"
                      IsChecked="${config.fullscreen ? 'True' : 'False'}"
                      FontSize="12"
                      Foreground="#6E6E73"
                      Margin="0,0,14,0" />
            <CheckBox x:Name="NoControlCheck"
                      Content="Solo pantalla"
                      IsChecked="${config.noControl ? 'True' : 'False'}"
                      FontSize="12"
                      Foreground="#6E6E73" />
          </StackPanel>

          <Border BorderBrush="#12000000" BorderThickness="0,1,0,0" Padding="0,14,0,0">
            <Grid>
              <Grid.ColumnDefinitions>
                <ColumnDefinition Width="*" />
                <ColumnDefinition Width="Auto" />
              </Grid.ColumnDefinitions>
              <TextBox x:Name="WifiInput"
                       Grid.Column="0"
                       Height="34"
                       VerticalContentAlignment="Center"
                       Padding="10,0"
                       FontSize="12.5"
                       Background="#F5F5F7"
                       BorderBrush="#1A000000"
                       BorderThickness="1"
                       ToolTip="IP:Puerto del celular en tu red Wi-Fi"
                       Text="192.168.1.45:5555" />
              <Button Grid.Column="1"
                      Style="{StaticResource SecondaryButton}"
                      Content="Conectar Wi-Fi"
                      Click="WifiButton_Click"
                      Margin="8,0,0,0" />
            </Grid>
          </Border>
        </StackPanel>
      </Border>
    </Grid>
  </Border>
</Window>
`;

  const mainWindowCs = `using System.ComponentModel;
using System.Windows;
using System.Windows.Input;
using System.Windows.Threading;

namespace NetxxusScreen;

public partial class MainWindow : Window
{
    private readonly EngineManager _engine = new();
    private readonly DispatcherTimer _pollTimer = new();
    private string? _lastLaunchedSerial;
    private bool _isPolling;

    public MainWindow()
    {
        InitializeComponent();
        _engine.MirrorStateChanged += (running, error) =>
            Dispatcher.Invoke(() => UpdateUiState(running, error));
        _pollTimer.Interval = TimeSpan.FromSeconds(2);
        _pollTimer.Tick += async (_, _) => await PollDevicesAsync();
    }

    private async void Window_Loaded(object sender, RoutedEventArgs e)
    {
        var (ok, message) = await _engine.EnsureEngineReadyAsync();
        EngineLabel.Text = _engine.IsEmbeddedEngine ? "scrcpy integrado" : "scrcpy sistema";
        StatusText.Text = ok ? message + " Esperando celular..." : message;
        if (ok)
        {
            _pollTimer.Start();
            await PollDevicesAsync();
        }
    }

    private async Task PollDevicesAsync()
    {
        if (_isPolling) return;
        _isPolling = true;
        try
        {
            var devices = await _engine.ListDevicesAsync();
            if (devices.Count == 0)
            {
                _lastLaunchedSerial = null;
                if (!_engine.IsRunning)
                {
                    StatusText.Text = "Conecta tu celular por USB y se abrirá automáticamente.";
                }
                return;
            }

            var unauthorized = devices.FirstOrDefault(d => d.State == "unauthorized");
            var ready = devices.FirstOrDefault(d => d.State == "device");

            if (ready == null && unauthorized != null)
            {
                StatusText.Text = "Mira la pantalla de tu celular y pulsa 'Permitir depuración USB'.";
                return;
            }

            if (ready == null)
            {
                StatusText.Text = "Reconectando celular...";
                return;
            }

            if (!_engine.IsRunning)
            {
                StatusText.Text = $"Celular listo: {ready.Serial}";
                if (AutoCheck.IsChecked == true && _lastLaunchedSerial != ready.Serial)
                {
                    _lastLaunchedSerial = ready.Serial;
                    _engine.StartMirror(ready.Serial, FullscreenCheck.IsChecked == true, NoControlCheck.IsChecked == true);
                }
            }
        }
        finally
        {
            _isPolling = false;
        }
    }

    private void UpdateUiState(bool running, string error)
    {
        ActionButton.Content = running ? "Cerrar pantalla grande" : "Abrir pantalla grande";
        if (running)
        {
            StatusText.Text = "Proyectando en pantalla grande desde tu celular.";
        }
        else if (!string.IsNullOrWhiteSpace(error))
        {
            StatusText.Text = $"No se pudo proyectar: {error}";
        }
    }

    private async void ActionButton_Click(object sender, RoutedEventArgs e)
    {
        if (_engine.IsRunning)
        {
            _engine.StopMirror();
            return;
        }

        var devices = await _engine.ListDevicesAsync();
        var ready = devices.FirstOrDefault(d => d.State == "device");
        if (ready == null)
        {
            var unauthorized = devices.FirstOrDefault(d => d.State == "unauthorized");
            StatusText.Text = unauthorized != null
                ? "Pulsa 'Permitir depuración USB' en tu celular primero."
                : "No hay celular detectado. Conecta el cable USB o usa Wi-Fi.";
            return;
        }

        _lastLaunchedSerial = ready.Serial;
        var ok = _engine.StartMirror(ready.Serial, FullscreenCheck.IsChecked == true, NoControlCheck.IsChecked == true);
        if (!ok)
        {
            StatusText.Text = "No se pudo iniciar scrcpy. Verifica que el celular esté autorizado.";
        }
    }

    private async void WifiButton_Click(object sender, RoutedEventArgs e)
    {
        var ep = WifiInput.Text.Trim();
        if (string.IsNullOrWhiteSpace(ep)) return;
        StatusText.Text = $"Conectando a {ep}...";
        var result = await _engine.ConnectWifiAsync(ep);
        StatusText.Text = result;
        await PollDevicesAsync();
    }

    private void Header_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ButtonState == MouseButtonState.Pressed) DragMove();
    }

    private void Minimize_Click(object sender, MouseButtonEventArgs e) => WindowState = WindowState.Minimized;
    private void Close_Click(object sender, MouseButtonEventArgs e) => Close();

    private void Window_Closing(object? sender, CancelEventArgs e)
    {
        _pollTimer.Stop();
        _engine.StopMirror();
    }
}
`;

  const buildPortablePs1 = `# Compila UN SOLO .EXE portable de ${safeName} con Genymobile/scrcpy incrustado adentro.
# No requiere instalador para el usuario final.

$ErrorActionPreference = "Stop"

Write-Host "1/3 Descargando motor oficial Genymobile/scrcpy (win64)..." -ForegroundColor Cyan
$release = Invoke-RestMethod -Uri "https://api.github.com/repos/Genymobile/scrcpy/releases/latest" -Headers @{ "User-Agent" = "${assemblyName}" }
$asset = $release.assets | Where-Object { $_.name -match "win64.*\\.zip$" } | Select-Object -First 1

if (-not $asset) {
  throw "No se encontro win64.zip en la ultima release de Genymobile/scrcpy."
}

$engineZip = Join-Path $PSScriptRoot "engine.zip"
Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $engineZip
Write-Host "    Motor $($release.tag_name) incrustado en engine.zip" -ForegroundColor Gray

Write-Host "2/3 Compilando ejecutable nativo C# (.NET 8 self-contained single-file)..." -ForegroundColor Cyan
$distDir = Join-Path $PSScriptRoot "dist"
if (Test-Path $distDir) { Remove-Item $distDir -Recurse -Force }

dotnet publish (Join-Path $PSScriptRoot "NetxxusScreen.csproj") \`
  -c Release \`
  -r win-x64 \`
  --self-contained true \`
  -p:AssemblyName=${assemblyName} \`
  -p:PublishSingleFile=true \`
  -p:IncludeNativeLibrariesForSelfExtract=true \`
  -p:EnableCompressionInSingleFile=true \`
  -o $distDir

Write-Host "3/3 Listo!" -ForegroundColor Green
Write-Host "    Ejecutable unico portable: $distDir\\${assemblyName}.exe" -ForegroundColor White
`;

  const githubWorkflowYml = `name: Compilar ${assemblyName}.exe portable

on:
  push:
    branches: [main, master]
    tags: ['v*']
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-windows-exe:
    runs-on: windows-latest
    steps:
      - name: Descargar codigo del repositorio
        uses: actions/checkout@v4

      - name: Configurar .NET 8 SDK
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'

      - name: Descargar motor oficial Genymobile/scrcpy (win64)
        shell: pwsh
        run: |
          $release = Invoke-RestMethod -Uri "https://api.github.com/repos/Genymobile/scrcpy/releases/latest" -Headers @{ "User-Agent" = "${assemblyName}" }
          $asset = $release.assets | Where-Object { $_.name -match "win64.*\\.zip$" } | Select-Object -First 1
          if (-not $asset) { throw "No se encontro win64.zip en Genymobile/scrcpy" }
          Invoke-WebRequest -Uri $asset.browser_download_url -OutFile "engine.zip"
          Write-Host "Incrustando $($asset.name) dentro del .exe"

      - name: Publicar un solo .exe portable (todo adentro)
        shell: pwsh
        run: |
          dotnet publish NetxxusScreen.csproj -c Release -r win-x64 --self-contained true -p:AssemblyName=${assemblyName} -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true -o dist

      - name: Subir ${assemblyName}.exe como descarga
        uses: actions/upload-artifact@v4
        with:
          name: ${assemblyName}-win-x64-portable
          path: dist/${assemblyName}.exe

      - name: Publicar en GitHub Releases si es un tag v*
        if: startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          files: dist/${assemblyName}.exe
`;

  const readme = `# ${safeName} (Nativo C# · 1 solo .exe portable)

${safeTagline}

- **Repositorio oficial**: ${repoUrl}
- **Motor multimedia**: ${SCRCPY_REPO_URL} (incrustado dentro del propio \`.exe\`)
- **Sin instalación**: el usuario final solo abre \`${assemblyName}.exe\`, conecta su celular y disfruta en pantalla grande.

## Opción 1: Compilar automáticamente en la nube (GitHub Actions) — Recomendado
No necesitas instalar Visual Studio ni .NET en tu PC:
1. Sube estos archivos a tu repositorio \`${repoUrl}\` (incluyendo la carpeta \`.github/\`).
2. Ve a la pestaña **Actions** en GitHub y espera a que termine **Compilar ${assemblyName}.exe portable**.
3. Descarga \`${assemblyName}.exe\` listo para usar con **scrcpy y adb ya incluidos adentro**.

## Opción 2: Compilar en tu propia PC con Windows
Requiere únicamente [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0):

\`\`\`powershell
powershell -ExecutionPolicy Bypass -File build-portable.ps1
\`\`\`

El ejecutable final aparecerá en \`dist\\${assemblyName}.exe\`.

## Licencia
Código de ${safeName} bajo licencia **Apache-2.0**, compatible con **Genymobile/scrcpy**.
`;

  return [
    { path: 'MainWindow.xaml.cs', label: 'MainWindow.cs', content: mainWindowCs },
    { path: 'MainWindow.xaml', label: 'Interfaz XAML', content: mainWindowXaml },
    { path: 'EngineManager.cs', label: 'EngineManager.cs', content: engineManagerCs },
    { path: 'NetxxusScreen.csproj', label: '.csproj', content: csproj },
    { path: 'build-portable.ps1', label: 'build-portable.ps1', content: buildPortablePs1 },
    { path: '.github/workflows/build-exe.yml', label: 'GitHub Actions', content: githubWorkflowYml },
    { path: 'App.xaml', label: 'App.xaml', content: appXaml },
    { path: 'App.xaml.cs', label: 'App.xaml.cs', content: appXamlCs },
    { path: 'README.md', label: 'README.md', content: readme },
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

export async function downloadNativeProjectZip(config: ScrcpyConfig, brand: BrandConfig) {
  const zip = new JSZip();
  const slug = slugifyAppName(brand.appName);
  const folder = zip.folder(slug) || zip;

  const files = generateNativeProjectFiles(config, brand);
  files.forEach((f) => folder.file(f.path, f.content));

  folder.file(`lanzar-${slug}.bat`, buildWindowsBat(config, brand));
  folder.file(`lanzar-${slug}.sh`, buildUnixShellScript(config, brand));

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
  anchor.download = `${slug}-nativo-exe.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
