export type ThemeMode = 'calm' | 'energetic' | 'night';

export interface Theme {
  bg: string;
  ambient: number;
  light: string;
  accent: string;
  text: string;
  muted: string;
  panel: string;
  defaultMotion: { speed: number; intensity: number };
}

export const themes: Record<ThemeMode, Theme> = {
  calm: {
    bg: '#0f1b24', ambient: 0.7, light: '#cfe9ff', accent: '#7fd6c2',
    text: '#eaf4f7', muted: '#8aa3ae', panel: 'rgba(20,38,49,0.82)',
    defaultMotion: { speed: 0.4, intensity: 0.5 },
  },
  energetic: {
    bg: '#1a0f26', ambient: 0.9, light: '#ffd9a8', accent: '#ff8a4c',
    text: '#fff3e8', muted: '#b59aa8', panel: 'rgba(45,22,58,0.82)',
    defaultMotion: { speed: 1.6, intensity: 1.4 },
  },
  night: {
    bg: '#05070d', ambient: 0.25, light: '#8aa4ff', accent: '#8aa4ff',
    text: '#d9e0ff', muted: '#6b7390', panel: 'rgba(12,16,32,0.85)',
    defaultMotion: { speed: 0.7, intensity: 0.8 },
  },
};
