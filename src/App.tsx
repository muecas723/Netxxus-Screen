/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { DEFAULT_BRAND, DEFAULT_SCRCPY_CONFIG } from './constants';
import { BrandConfig, NavSection, ScrcpyConfig } from './types';
import { BrandMark } from './components/BrandMark';
import { ScreenView } from './components/ScreenView';
import { ConnectView } from './components/ConnectView';
import { CustomizeView } from './components/CustomizeView';
import {
  buildWindowsBat,
  downloadTextFile,
  slugifyAppName,
} from './utils/commandBuilder';

const STORAGE_KEYS = {
  brand: 'netxxus_screen_brand_v2',
  config: 'netxxus_screen_config_v2',
  dark: 'netxxus_screen_dark_v2',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) } as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'screen', label: 'Pantalla' },
  { id: 'connect', label: 'Conexión' },
  { id: 'customize', label: 'Personalizar' },
];

export default function App() {
  const [section, setSection] = useState<NavSection>('screen');
  const [brand, setBrand] = useState<BrandConfig>(() =>
    readStorage(STORAGE_KEYS.brand, DEFAULT_BRAND)
  );
  const [config, setConfig] = useState<ScrcpyConfig>(() =>
    readStorage(STORAGE_KEYS.config, DEFAULT_SCRCPY_CONFIG)
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.dark) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.brand, JSON.stringify(brand));
    } catch {
      // ignore storage quota errors
    }
    document.documentElement.style.setProperty(
      '--brand-accent',
      brand.accentColor
    );
    document.title = brand.appName || 'Netxxus Screen';
  }, [brand]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.dark, String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  const updateBrand = (patch: Partial<BrandConfig>) =>
    setBrand((prev) => ({ ...prev, ...patch }));

  const updateConfig = (patch: Partial<ScrcpyConfig>) =>
    setConfig((prev) => ({ ...prev, ...patch }));

  const slug = slugifyAppName(brand.appName);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] dark:bg-[#0B0B0D] text-[#1D1D1F] dark:text-[#F5F5F7]">
      {/* Apple-minimal 3-zone top bar */}
      <header className="sticky top-0 z-30 h-14 px-5 sm:px-8 flex items-center justify-between gap-6 bg-[#F5F5F7]/85 dark:bg-[#0B0B0D]/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08]">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setSection('screen')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandMark brand={brand} size="sm" />
          <span className="font-display text-[15px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
            {brand.appName || 'Netxxus Screen'}
          </span>
        </button>

        {/* Simple navigation links */}
        <nav className="flex items-center gap-6 sm:gap-8" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                    : 'text-[#6E6E73] dark:text-[#98989F] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Primary action & theme */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#6E6E73] dark:text-[#98989F] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            {darkMode ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(`lanzar-${slug}.bat`, buildWindowsBat(config, brand))
            }
            className="hidden sm:inline-flex h-8 px-4 rounded-full text-white text-[12px] font-medium items-center whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: brand.accentColor }}
          >
            Descargar PC
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {section === 'screen' && (
          <ScreenView
            brand={brand}
            config={config}
            onUpdateConfig={updateConfig}
          />
        )}

        {section === 'connect' && <ConnectView brand={brand} />}

        {section === 'customize' && (
          <CustomizeView
            brand={brand}
            config={config}
            onUpdateBrand={updateBrand}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="py-8 px-5 text-center text-[12px] text-[#6E6E73] dark:text-[#98989F]">
        {brand.appName || 'Netxxus Screen'}
        <span className="mx-2" aria-hidden="true">·</span>
        {brand.tagline || 'Tu pantalla grande en un clic'}
        {brand.website && (
          <>
            <span className="mx-2" aria-hidden="true">·</span>
            <a
              href={brand.website}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
            >
              GitHub
            </a>
          </>
        )}
      </footer>
    </div>
  );
}
