import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FolderArchive, Upload, X } from 'lucide-react';
import { ACCENT_SWATCHES, FRAME_FINISHES } from '../constants';
import { BrandConfig, ScrcpyConfig } from '../types';
import {
  buildUnixShellScript,
  buildWindowsBat,
  downloadNativeProjectZip,
  downloadTextFile,
  generateNativeProjectFiles,
  slugifyAppName,
} from '../utils/commandBuilder';
import { BrandMark } from './BrandMark';

interface CustomizeViewProps {
  brand: BrandConfig;
  config: ScrcpyConfig;
  onUpdateBrand: (patch: Partial<BrandConfig>) => void;
}

export function CustomizeView({
  brand,
  config,
  onUpdateBrand,
}: CustomizeViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [packaging, setPackaging] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [selectedFile, setSelectedFile] = useState('MainWindow.xaml.cs');
  const [copied, setCopied] = useState(false);

  const slug = slugifyAppName(brand.appName);
  const projectFiles = useMemo(
    () => generateNativeProjectFiles(config, brand),
    [config, brand]
  );
  const activeFile =
    projectFiles.find((f) => f.path === selectedFile) || projectFiles[0];

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateBrand({ logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadZip = async () => {
    setPackaging(true);
    try {
      await downloadNativeProjectZip(config, brand);
    } finally {
      setPackaging(false);
    }
  };

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-[980px] mx-auto space-y-8 pt-2">
      <div className="text-center space-y-2">
        <h1 className="font-display text-[clamp(1.9rem,3.5vw,2.6rem)] font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7]">
          Personaliza {brand.appName || 'tu programa'}
        </h1>
        <p className="text-[15px] text-[#6E6E73] dark:text-[#98989F]">
          Ajusta el logo, el color y descarga tu aplicación lista para instalar en Windows o Mac.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Brand settings */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.1] p-6 space-y-5">
          <div className="flex items-center gap-4">
            <BrandMark brand={brand} size="lg" />
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 px-4 rounded-full bg-[#F0F0F4] dark:bg-[#232326] hover:bg-[#E4E4EA] dark:hover:bg-[#2E2E32] text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Subir tu logo
              </button>
              {brand.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateBrand({ logoDataUrl: null })}
                  className="h-9 px-3 rounded-full border border-black/[0.1] dark:border-white/[0.12] text-[12px] text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Quitar
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F] mb-1.5">
                Nombre del programa
              </label>
              <input
                type="text"
                value={brand.appName}
                onChange={(e) =>
                  onUpdateBrand({
                    appName: e.target.value,
                    windowTitle: e.target.value,
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#222225] border border-black/[0.08] dark:border-white/[0.1] text-[13px] text-[#1D1D1F] dark:text-[#F5F5F7]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F] mb-1.5">
                Frase corta
              </label>
              <input
                type="text"
                value={brand.tagline}
                onChange={(e) => onUpdateBrand({ tagline: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#222225] border border-black/[0.08] dark:border-white/[0.1] text-[13px] text-[#1D1D1F] dark:text-[#F5F5F7]"
              />
            </div>
          </div>

          <div>
            <div className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F] mb-2">
              Color principal
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onUpdateBrand({ accentColor: swatch.hex })}
                  aria-label={swatch.name}
                  className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-105 cursor-pointer ${
                    brand.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                      ? 'border-[#1D1D1F] dark:border-white scale-105'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
              <label className="flex items-center gap-2 h-8 px-2.5 rounded-full bg-[#F5F5F7] dark:bg-[#222225] border border-black/[0.08] dark:border-white/[0.1] cursor-pointer text-[12px] font-mono">
                <input
                  type="color"
                  value={brand.accentColor}
                  onChange={(e) =>
                    onUpdateBrand({ accentColor: e.target.value })
                  }
                  className="w-4 h-4 rounded border-0 p-0 bg-transparent cursor-pointer"
                />
                {brand.accentColor.toUpperCase()}
              </label>
            </div>
          </div>

          <div>
            <div className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F] mb-2">
              Acabado de la pantalla
            </div>
            <div className="grid grid-cols-3 gap-2">
              {FRAME_FINISHES.map((finish) => (
                <button
                  key={finish.id}
                  type="button"
                  onClick={() => onUpdateBrand({ frameFinish: finish.id })}
                  className={`py-2 rounded-xl text-[13px] font-medium border transition-colors cursor-pointer ${
                    brand.frameFinish === finish.id
                      ? 'border-transparent text-white'
                      : 'border-black/[0.08] dark:border-white/[0.1] text-[#1D1D1F] dark:text-[#F5F5F7]'
                  }`}
                  style={
                    brand.frameFinish === finish.id
                      ? { backgroundColor: brand.accentColor }
                      : undefined
                  }
                >
                  {finish.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Export card */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.1] p-6 space-y-5">
          <div>
            <h2 className="font-display text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Ejecutable nativo (.exe único)
            </h2>
            <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] mt-1 leading-relaxed">
              Código nativo en C# (.NET 8 WPF) con <strong className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">scrcpy incrustado adentro</strong>. No requiere instalador ni programas extra.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={packaging}
              className="w-full h-11 px-4 rounded-xl text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-92 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: brand.accentColor }}
            >
              <FolderArchive className="w-4 h-4" />
              {packaging ? 'Empaquetando...' : 'Descargar proyecto nativo (.zip)'}
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(`lanzar-${slug}.bat`, buildWindowsBat(config, brand))
              }
              className="w-full h-10 px-4 rounded-xl bg-[#F0F0F4] dark:bg-[#232326] hover:bg-[#E4E4EA] dark:hover:bg-[#2E2E32] text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Lanzador rápido Windows (.bat)
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `lanzar-${slug}.sh`,
                  buildUnixShellScript(config, brand)
                )
              }
              className="w-full h-10 px-4 rounded-xl border border-black/[0.1] dark:border-white/[0.12] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Lanzador macOS / Linux (.sh)
            </button>
          </div>

          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6E6E73] dark:text-[#98989F]">
                Motor:{' '}
                <a
                  href="https://github.com/Genymobile/scrcpy"
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
                >
                  Genymobile/scrcpy
                </a>
              </span>
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                className="font-medium hover:underline cursor-pointer whitespace-nowrap"
                style={{ color: brand.accentColor }}
              >
                {showCode ? 'Ocultar código' : 'Ver código nativo'}
              </button>
            </div>
            <p className="text-[#6E6E73] dark:text-[#98989F] leading-relaxed">
              Incluye <code className="font-mono">.github/workflows/build-exe.yml</code>: al subir el proyecto a tu repo, GitHub compila automáticamente el <code className="font-mono">.exe</code> portable con scrcpy adentro.
            </p>
          </div>
        </section>
      </div>

      {/* Collapsible Electron code viewer */}
      {showCode && (
        <section className="rounded-2xl bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.1] overflow-hidden">
          <div className="px-4 py-3 border-b border-black/[0.07] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1">
              {projectFiles.map((file) => (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFile(file.path)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeFile.path === file.path
                      ? 'bg-[#F0F0F4] dark:bg-[#2A2A2E] text-[#1D1D1F] dark:text-[#F5F5F7]'
                      : 'text-[#6E6E73] dark:text-[#98989F] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {file.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyFile}
              className="h-8 px-3 rounded-lg bg-[#F0F0F4] dark:bg-[#232326] text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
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
          <pre className="p-5 overflow-x-auto max-h-[380px] text-[12px] leading-relaxed font-mono text-[#1D1D1F] dark:text-[#E5E5EA] bg-[#FAFAFC] dark:bg-[#111113]">
            <code>{activeFile.content}</code>
          </pre>
        </section>
      )}
    </div>
  );
}
