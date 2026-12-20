import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS, FRAME_FINISHES, PRESETS } from '../constants';
import { BrandConfig, ScrcpyConfig } from '../types';
import {
  buildScrcpyCommand,
  buildUnixShellScript,
  buildWindowsBat,
  downloadElectronProjectZip,
  downloadTextFile,
  slugifyAppName,
} from '../utils/commandBuilder';
import { ToggleSwitch } from './ToggleSwitch';

interface ScreenViewProps {
  brand: BrandConfig;
  config: ScrcpyConfig;
  onUpdateConfig: (patch: Partial<ScrcpyConfig>) => void;
}

export function ScreenView({ brand, config, onUpdateConfig }: ScreenViewProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('cinema');
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(34);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [packaging, setPackaging] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 0.4));
    }, 300);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const finish =
    FRAME_FINISHES.find((f) => f.id === brand.frameFinish) || FRAME_FINISHES[1];
  const isVertical = config.orientation === '0' || config.orientation === '180';
  const slug = slugifyAppName(brand.appName);
  const command = buildScrcpyCommand(config, brand);

  const handlePresetClick = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(presetId);
    setImageFailed(false);
    onUpdateConfig(preset.config);
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  const handleDownloadZip = async () => {
    setPackaging(true);
    try {
      await downloadElectronProjectZip(config, brand);
    } finally {
      setPackaging(false);
    }
  };

  const formatTime = (pct: number) => {
    const totalSeconds = Math.round((pct / 100) * 5880); // 1h 38m movie
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-10">
      {/* Calm Apple-style Hero Heading */}
      <section className="text-center max-w-2xl mx-auto pt-2 space-y-3">
        <h1 className="font-display text-[clamp(2.1rem,4.2vw,3.35rem)] font-semibold tracking-[-0.03em] text-[#1D1D1F] dark:text-[#F5F5F7] leading-[1.08] [text-wrap:balance]">
          Tu celular, en pantalla grande.
        </h1>
        <p className="text-[16px] text-[#6E6E73] dark:text-[#98989F] leading-relaxed">
          Conecta tu teléfono y disfruta series, deportes o tus apps multimedia con máxima nitidez y sonido directo en la PC. Sin complicaciones.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <button
            type="button"
            onClick={() =>
              downloadTextFile(`lanzar-${slug}.bat`, buildWindowsBat(config, brand))
            }
            className="h-11 px-6 rounded-full text-white text-[14px] font-medium inline-flex items-center gap-2 transition-opacity hover:opacity-92 whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: brand.accentColor }}
          >
            <Download className="w-4 h-4" />
            Descargar para Windows
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `lanzar-${slug}.sh`,
                buildUnixShellScript(config, brand)
              )
            }
            className="h-11 px-5 rounded-full bg-white dark:bg-[#1C1C1E] border border-black/[0.1] dark:border-white/[0.12] text-[#1D1D1F] dark:text-[#F5F5F7] text-[14px] font-medium hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap cursor-pointer"
          >
            macOS / Linux
          </button>
        </div>
      </section>

      {/* Centerpiece Big-Screen Multimedia Display */}
      <section className="flex flex-col items-center">
        <div
          className={`transition-all duration-300 w-full ${
            isVertical ? 'max-w-[330px]' : 'max-w-[980px]'
          } ${finish.outerClass} rounded-[28px] p-[10px]`}
        >
          <div
            className={`relative w-full overflow-hidden rounded-[20px] ${finish.bezelClass} ${
              isVertical ? 'aspect-[9/17]' : 'aspect-[16/9]'
            } group`}
          >
            {!imageFailed ? (
              <img
                src={isVertical ? ASSETS.phoneWallpaper : ASSETS.mediaCinema}
                alt="Vista previa de aplicación multimedia en pantalla grande"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-full object-cover select-none"
              />
            ) : (
              <div
                className="w-full h-full"
                style={{
                  background:
                    'linear-gradient(145deg, #1E293B 0%, #334155 48%, #0F172A 100%)',
                }}
              />
            )}

            {/* Measured contrast scrim for clean legible overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />

            {/* Quiet top label */}
            <div className="absolute top-4 left-5 right-5 flex items-center justify-between text-white/90 text-[12px] font-medium">
              <span>{brand.windowTitle || brand.appName}</span>
              <span className="tabular-nums opacity-85">
                {config.maxSize === 0 ? 'Calidad nativa' : `${config.maxSize}p`}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {config.maxFps} FPS
              </span>
            </div>

            {/* Center subtle play/pause */}
            <button
              type="button"
              aria-label={isPlaying ? 'Pausar vista previa' : 'Reproducir vista previa'}
              onClick={() => setIsPlaying((p) => !p)}
              className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 cursor-pointer"
            >
              <span className="w-16 h-16 rounded-full bg-black/45 backdrop-blur-md border border-white/25 flex items-center justify-center text-white">
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5" />
                )}
              </span>
            </button>

            {/* Bottom minimal playback & display bar */}
            <div className="absolute bottom-0 left-0 right-0 px-5 pb-4 pt-6 space-y-2.5">
              <div className="w-full h-1 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-white text-[12px] tabular-nums">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="hover:opacity-75 transition-opacity cursor-pointer"
                    aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ noAudio: !config.noAudio })}
                    className="hover:opacity-75 transition-opacity cursor-pointer"
                    aria-label={config.noAudio ? 'Activar audio' : 'Silenciar'}
                  >
                    {config.noAudio ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                  <span className="opacity-85">{formatTime(progress)}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="hidden sm:inline opacity-80">
                    {config.noControl
                      ? 'Se controla desde el celular'
                      : 'Control con mouse activo'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateConfig({ fullscreen: !config.fullscreen })
                    }
                    className="hover:opacity-75 transition-opacity cursor-pointer"
                    aria-label={
                      config.fullscreen ? 'Usar ventana' : 'Pantalla completa'
                    }
                  >
                    {config.fullscreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Simple explanatory line */}
        <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] mt-4 text-center">
          Tu celular reproduce y controla todo
          <span className="mx-2" aria-hidden="true">·</span>
          La PC funciona como pantalla grande y altavoz
        </p>
      </section>

      {/* 3 Effortless Multimedia Modes */}
      <section className="max-w-[980px] mx-auto space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[19px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
            Elige cómo quieres verlo
          </h2>
          <span className="text-[12px] text-[#6E6E73] dark:text-[#98989F]">
            Un solo toque
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset.id)}
                className={`text-left p-5 rounded-2xl bg-white dark:bg-[#161618] border transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--brand-accent)] shadow-[0_6px_24px_-12px_rgba(0,113,227,0.3)]'
                    : 'border-black/[0.08] dark:border-white/[0.1] hover:border-black/[0.18] dark:hover:border-white/[0.22]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {preset.name}
                  </span>
                  {active && (
                    <span
                      className="text-[11px] font-medium"
                      style={{ color: brand.accentColor }}
                    >
                      Activo
                    </span>
                  )}
                </div>
                <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] mt-1.5 leading-relaxed">
                  {preset.summary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Simple Automatic Preferences Card */}
      <section className="max-w-[980px] mx-auto rounded-2xl bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.1] p-6 space-y-1">
        <div className="pb-3">
          <h2 className="font-display text-[17px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
            Comportamiento automático
          </h2>
          <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] mt-0.5">
            Configurado para que solo conectes el celular y empieces a disfrutar.
          </p>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          <ToggleSwitch
            checked={config.autoConnect}
            onChange={(v) => onUpdateConfig({ autoConnect: v })}
            label="Abrir automáticamente al conectar el celular"
            description="El programa espera en silencio y proyecta apenas detecta el teléfono."
          />
          <ToggleSwitch
            checked={config.fullscreen}
            onChange={(v) => onUpdateConfig({ fullscreen: v })}
            label="Iniciar en pantalla completa"
            description="Ideal para ver películas, series o partidos sin distracciones."
          />
          <ToggleSwitch
            checked={!config.noAudio}
            onChange={(v) => onUpdateConfig({ noAudio: !v })}
            label="Enviar el sonido a los altavoces de la PC"
            description="Disfruta el audio del celular en tus bocinas o audífonos del ordenador."
          />
          <ToggleSwitch
            checked={config.noControl}
            onChange={(v) => onUpdateConfig({ noControl: v })}
            label="Solo pantalla (controlar todo desde el celular)"
            description="La PC solo proyecta en grande mientras manejas tus apps desde el teléfono."
          />
          <ToggleSwitch
            checked={config.turnScreenOff}
            onChange={(v) => onUpdateConfig({ turnScreenOff: v })}
            label="Apagar la pantalla física del celular"
            description="Útil si ya pusiste play y quieres ahorrar batería mientras miras."
          />
        </div>

        {/* Quiet bottom export row */}
        <div className="pt-5 mt-2 border-t border-black/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowAdvanced((s) => !s)}
            className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
          >
            {showAdvanced ? 'Ocultar comando técnico' : 'Ver comando scrcpy'}
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={packaging}
            className="text-[13px] font-medium hover:underline cursor-pointer disabled:opacity-60"
            style={{ color: brand.accentColor }}
          >
            {packaging
              ? 'Preparando archivo...'
              : 'Descargar programa de escritorio completo (.zip)'}
          </button>
        </div>

        {showAdvanced && (
          <div className="pt-3">
            <div className="flex items-center justify-between gap-3 bg-[#F5F5F7] dark:bg-[#222225] rounded-xl px-4 py-3">
              <code className="font-mono text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] overflow-x-auto whitespace-nowrap">
                {command}
              </code>
              <button
                type="button"
                onClick={handleCopyCommand}
                className="text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] shrink-0 flex items-center gap-1.5 text-[12px] font-medium cursor-pointer"
              >
                {copiedCmd ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
