import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode, themes } from '../theme/themes';

export type Layout = 'ring' | 'grid' | 'priority_spiral';

export interface OrbData {
  id: string;
  title: string;
  priority: number; // 1 (low) - 5 (urgent)
  color: string;
  due?: string;     // ISO date
  createdAt: number;
}

interface SceneState {
  orbs: OrbData[];
  layout: Layout;
  themeMode: ThemeMode;
  motion: { speed: number; intensity: number };
  focusId: string | null;
  thinking: boolean;

  spawnOrb: (o: Omit<OrbData, 'id' | 'createdAt'>) => OrbData;
  removeOrb: (id: string) => boolean;
  focusOrb: (id: string | null) => boolean;
  setTheme: (m: ThemeMode) => void;
  setMotion: (speed: number, intensity: number) => void;
  setLayout: (l: Layout) => void;
  setThinking: (b: boolean) => void;
}

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export const useSceneStore = create<SceneState>()(
  persist(
    (set, get) => ({
      orbs: [
        { id: 'seed1', title: 'Welcome to Orbit', priority: 2, color: '#7fd6c2', createdAt: Date.now() },
        { id: 'seed2', title: 'Try: "add gym tomorrow"', priority: 3, color: '#ffb347', createdAt: Date.now() },
      ],
      layout: 'ring',
      themeMode: 'night',
      motion: themes.night.defaultMotion,
      focusId: null,
      thinking: false,

      spawnOrb: (o) => {
        const orb: OrbData = {
          ...o,
          priority: clamp(Math.round(o.priority), 1, 5),
          id: Math.random().toString(36).slice(2, 9),
          createdAt: Date.now(),
        };
        set((s) => ({ orbs: [...s.orbs, orb] }));
        return orb;
      },
      removeOrb: (id) => {
        const exists = get().orbs.some((o) => o.id === id);
        if (!exists) return false;
        set((s) => ({
          orbs: s.orbs.filter((o) => o.id !== id),
          focusId: s.focusId === id ? null : s.focusId,
        }));
        return true;
      },
      focusOrb: (id) => {
        if (id !== null && !get().orbs.some((o) => o.id === id)) return false;
        set({ focusId: id });
        return true;
      },
      setTheme: (m) => set({ themeMode: m, motion: themes[m].defaultMotion }),
      setMotion: (speed, intensity) =>
        set({ motion: { speed: clamp(speed, 0.1, 3), intensity: clamp(intensity, 0, 2) } }),
      setLayout: (l) => set({ layout: l }),
      setThinking: (b) => set({ thinking: b }),
    }),
    {
      name: 'orbit-scene',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        orbs: s.orbs, layout: s.layout, themeMode: s.themeMode, motion: s.motion,
      }),
    }
  )
);
