import { BrandConfig, DeviceProfile, PresetItem, ScrcpyConfig } from './types';

export const ASSETS = {
  mediaCinema: '/src/assets/images/media_cinema_frame_1797763315805.jpg',
  phoneWallpaper: '/src/assets/images/phone_wallpaper_studio_1797763073179.jpg',
  deskLight: '/src/assets/images/desk_backdrop_light_1797763075074.jpg',
  deskDark: '/src/assets/images/desk_backdrop_dark_1797763071916.jpg',
};

export const ACCENT_SWATCHES = [
  { name: 'Azul Apple', hex: '#0071E3' },
  { name: 'Grafito Pro', hex: '#1D1D1F' },
  { name: 'Índigo', hex: '#4F46E5' },
  { name: 'Verde Cine', hex: '#15803D' },
  { name: 'Ámbar', hex: '#B45309' },
  { name: 'Carmesí', hex: '#BE123C' },
];

export const FRAME_FINISHES: {
  id: BrandConfig['frameFinish'];
  label: string;
  outerClass: string;
  bezelClass: string;
  buttonClass: string;
}[] = [
  {
    id: 'natural',
    label: 'Titanio',
    outerClass:
      'bg-gradient-to-b from-[#D6D4CF] via-[#BCBAB4] to-[#9E9C96] shadow-[0_28px_70px_-18px_rgba(0,0,0,0.3)]',
    bezelClass: 'bg-[#0F0F11]',
    buttonClass: 'bg-[#A6A49E]',
  },
  {
    id: 'space-black',
    label: 'Negro Espacial',
    outerClass:
      'bg-gradient-to-b from-[#3A3A3E] via-[#202023] to-[#111113] shadow-[0_28px_70px_-18px_rgba(0,0,0,0.5)]',
    bezelClass: 'bg-[#050506]',
    buttonClass: 'bg-[#2E2E32]',
  },
  {
    id: 'silver',
    label: 'Plata',
    outerClass:
      'bg-gradient-to-b from-[#F2F3F6] via-[#DDE0E6] to-[#C2C6CE] shadow-[0_28px_70px_-18px_rgba(0,0,0,0.22)]',
    bezelClass: 'bg-[#141417]',
    buttonClass: 'bg-[#C8CBD1]',
  },
];

export const DEFAULT_BRAND: BrandConfig = {
  appName: 'Netxxus Screen',
  tagline: 'Tu pantalla grande en un clic',
  author: 'Netxxus',
  website: 'https://github.com/muecas723/Netxxus-Screen',
  accentColor: '#0071E3',
  logoDataUrl: null,
  windowTitle: 'Netxxus Screen',
  frameFinish: 'space-black',
  showControlBar: false,
  borderlessWindow: true,
  windowWidth: 1280,
  monogramStyle: 'rounded',
};

export const DEFAULT_SCRCPY_CONFIG: ScrcpyConfig = {
  autoConnect: true,
  maxSize: 0, // Calidad nativa para pantalla grande
  maxFps: 60,
  videoBitrate: 16,
  videoCodec: 'h264',
  videoBuffer: 50,
  noAudio: false,
  audioSource: 'output',
  audioBitrate: 192,
  turnScreenOff: false,
  stayAwake: true,
  alwaysOnTop: false,
  fullscreen: true,
  showTouches: false,
  powerOffOnClose: false,
  noControl: true, // El celular hace todo; la PC solo proyecta en grande
  disableScreensaver: true,
  orientation: 'auto',
  recordEnabled: false,
  recordFormat: 'mp4',
  recordFilename: 'netxxus-screen',
  crop: '',
  keyboardMode: 'sdk',
  mouseMode: 'sdk',
  serialOrIp: '',
};

export const PRESETS: PresetItem[] = [
  {
    id: 'cinema',
    name: 'Cine y Series',
    summary: 'Pantalla completa, máxima nitidez y sonido directo en la PC.',
    specLine: 'Nativa · 60 FPS · Audio 192k · Pantalla completa',
    config: {
      maxSize: 0,
      maxFps: 60,
      videoBitrate: 16,
      videoCodec: 'h264',
      videoBuffer: 50,
      noAudio: false,
      audioBitrate: 192,
      fullscreen: true,
      stayAwake: true,
      noControl: true,
      orientation: 'auto',
    },
  },
  {
    id: 'live',
    name: 'Deportes y En vivo',
    summary: 'Fluidez inmediata sin cortes para transmisiones rápidas.',
    specLine: '1920p · 60 FPS · Baja latencia · Audio PC',
    config: {
      maxSize: 1920,
      maxFps: 60,
      videoBitrate: 12,
      videoCodec: 'h264',
      videoBuffer: 0,
      noAudio: false,
      audioBitrate: 128,
      fullscreen: true,
      stayAwake: true,
      noControl: true,
      orientation: 'auto',
    },
  },
  {
    id: 'vertical',
    name: 'Apps y Vertical',
    summary: 'Ventana elegante vertical para ver contenido o seguir usando el celular.',
    specLine: 'Nativa · 60 FPS · Ventana limpia · Sin bordes',
    config: {
      maxSize: 0,
      maxFps: 60,
      videoBitrate: 14,
      videoCodec: 'h265',
      videoBuffer: 30,
      noAudio: false,
      audioBitrate: 192,
      fullscreen: false,
      stayAwake: true,
      noControl: true,
      orientation: '0',
    },
  },
];

export const DEFAULT_DEVICES: DeviceProfile[] = [
  {
    id: 'dev-1',
    name: 'Mi Celular Principal',
    model: 'Automático por USB',
    mode: 'usb',
    endpoint: '',
    port: '5555',
    pairCode: '',
    presetId: 'cinema',
    notes: 'Solo conecta el cable y se abrirá automáticamente.',
  },
  {
    id: 'dev-2',
    name: 'Celular por Wi‑Fi',
    model: 'Sin cables · Red de casa',
    mode: 'wifi',
    endpoint: '192.168.1.45',
    port: '5555',
    pairCode: '',
    presetId: 'cinema',
    notes: 'Asegúrate de que PC y celular estén en el mismo Wi‑Fi.',
  },
];
