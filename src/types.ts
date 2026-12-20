export type NavSection = 'screen' | 'connect' | 'customize';

export type FrameFinish = 'natural' | 'space-black' | 'silver';

export type VideoCodec = 'h264' | 'h265' | 'av1';

export type AudioSource = 'output' | 'mic' | 'playback';

export type OrientationMode = '0' | '90' | '180' | '270' | 'auto';

export type ConnectionMode = 'usb' | 'wifi' | 'pair';

export interface BrandConfig {
  appName: string;
  tagline: string;
  author: string;
  website: string;
  accentColor: string;
  logoDataUrl: string | null;
  windowTitle: string;
  frameFinish: FrameFinish;
  showControlBar: boolean;
  borderlessWindow: boolean;
  windowWidth: number;
  monogramStyle: 'rounded' | 'circle' | 'sharp';
}

export interface ScrcpyConfig {
  autoConnect: boolean;
  maxSize: number; // 0 = nativo
  maxFps: number;
  videoBitrate: number; // Mbps
  videoCodec: VideoCodec;
  videoBuffer: number; // ms
  noAudio: boolean;
  audioSource: AudioSource;
  audioBitrate: number; // kbps
  turnScreenOff: boolean;
  stayAwake: boolean;
  alwaysOnTop: boolean;
  fullscreen: boolean;
  showTouches: boolean;
  powerOffOnClose: boolean;
  noControl: boolean;
  disableScreensaver: boolean;
  orientation: OrientationMode;
  recordEnabled: boolean;
  recordFormat: 'mp4' | 'mkv';
  recordFilename: string;
  crop: string;
  keyboardMode: 'sdk' | 'uhid' | 'aoa';
  mouseMode: 'sdk' | 'uhid' | 'aoa';
  serialOrIp: string;
}

export interface DeviceProfile {
  id: string;
  name: string;
  model: string;
  mode: ConnectionMode;
  endpoint: string; // serial or IP
  port: string;
  pairCode: string;
  presetId: string;
  notes: string;
}

export interface PresetItem {
  id: string;
  name: string;
  summary: string;
  specLine: string;
  config: Partial<ScrcpyConfig>;
}
