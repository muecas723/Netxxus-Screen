import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { BrandConfig } from '../types';

interface ConnectViewProps {
  brand: BrandConfig;
}

export function ConnectView({ brand }: ConnectViewProps) {
  const [mode, setMode] = useState<'usb' | 'wifi'>('usb');
  const [ip, setIp] = useState('192.168.1.45');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const cleanIp = ip.trim() || '192.168.1.45';

  return (
    <div className="max-w-[780px] mx-auto space-y-8 pt-2">
      <div className="text-center space-y-2">
        <h1 className="font-display text-[clamp(1.9rem,3.5vw,2.6rem)] font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7]">
          Conectar en tres pasos
        </h1>
        <p className="text-[15px] text-[#6E6E73] dark:text-[#98989F]">
          Solo lo configuras una vez. Después {brand.appName} se abre solo cada vez que conectas tu celular.
        </p>
      </div>

      {/* Mode selector */}
      <div className="flex justify-center">
        <div className="inline-grid grid-cols-2 gap-1 p-1 bg-[#EAEAEF] dark:bg-[#1E1E22] rounded-full">
          <button
            type="button"
            onClick={() => setMode('usb')}
            className={`px-5 py-2 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'usb'
                ? 'bg-white dark:bg-[#323236] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm'
                : 'text-[#6E6E73] dark:text-[#98989F]'
            }`}
          >
            Cable USB (más fácil)
          </button>
          <button
            type="button"
            onClick={() => setMode('wifi')}
            className={`px-5 py-2 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'wifi'
                ? 'bg-white dark:bg-[#323236] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm'
                : 'text-[#6E6E73] dark:text-[#98989F]'
            }`}
          >
            Wi‑Fi sin cables
          </button>
        </div>
      </div>

      {mode === 'usb' ? (
        <div className="rounded-2xl bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.1] divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          <div className="p-6 space-y-3">
            <h2 className="font-display text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              01. Instala el motor en tu PC (una sola vez)
            </h2>
            <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] leading-relaxed">
              Usa el motor oficial{' '}
              <a
                href="https://github.com/Genymobile/scrcpy"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                Genymobile/scrcpy
              </a>
              . Abre PowerShell en Windows o Terminal en Mac y pega este comando.
            </p>
            <div className="space-y-2 pt-1">
              {[
                { id: 'win', label: 'Windows', cmd: 'winget install Genymobile.scrcpy' },
                { id: 'mac', label: 'macOS', cmd: 'brew install scrcpy android-platform-tools' },
              ].map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-3 bg-[#F5F5F7] dark:bg-[#222225] rounded-xl px-4 py-2.5"
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <span className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F] w-16 shrink-0">
                      {row.label}
                    </span>
                    <code className="font-mono text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                      {row.cmd}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(row.id, row.cmd)}
                    className="text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] shrink-0 cursor-pointer"
                    aria-label="Copiar comando"
                  >
                    {copiedId === row.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 space-y-2">
            <h2 className="font-display text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              02. Activa Depuración USB en tu celular
            </h2>
            <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] leading-relaxed">
              Ve a Ajustes → Información del teléfono y toca 7 veces en Número de compilación. Luego entra a Opciones de desarrollador y activa Depuración USB.
            </p>
          </div>

          <div className="p-6 space-y-2">
            <h2 className="font-display text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              03. Abre {brand.appName} y conecta el cable
            </h2>
            <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] leading-relaxed">
              La primera vez toca Permitir en el aviso de tu teléfono. A partir de ahí, se abrirá en pantalla grande automáticamente cada vez que lo enchufes.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.1] p-6 space-y-5">
          <div>
            <h2 className="font-display text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Proyectar sin cables por Wi‑Fi
            </h2>
            <p className="text-[13px] text-[#6E6E73] dark:text-[#98989F] mt-1">
              Conecta la PC y el celular a la misma red Wi‑Fi (idealmente 5 GHz para ver video fluido).
            </p>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F] mb-1.5">
              Dirección IP de tu celular
            </label>
            <input
              type="text"
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              placeholder="192.168.1.45"
              className="w-full max-w-xs h-10 px-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#222225] border border-black/[0.08] dark:border-white/[0.1] text-[13px] font-mono tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]"
            />
          </div>

          <div className="space-y-3 pt-1">
            {[
              {
                id: 'tcpip',
                title: '1. Activa el modo inalámbrico (con el cable conectado)',
                cmd: 'adb tcpip 5555',
              },
              {
                id: 'connect',
                title: '2. Desconecta el cable y vincula tu celular',
                cmd: `adb connect ${cleanIp}:5555`,
              },
            ].map((item) => (
              <div key={item.id} className="space-y-1.5">
                <div className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989F]">
                  {item.title}
                </div>
                <div className="flex items-center justify-between gap-3 bg-[#F5F5F7] dark:bg-[#222225] rounded-xl px-4 py-2.5">
                  <code className="font-mono text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                    {item.cmd}
                  </code>
                  <button
                    type="button"
                    onClick={() => copy(item.id, item.cmd)}
                    className="text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] shrink-0 cursor-pointer"
                    aria-label="Copiar comando"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
