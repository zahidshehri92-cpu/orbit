import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CommandLog { text: string; at: number; reply?: string }

interface UserState {
  history: CommandLog[];                 // last 30 commands
  themeUsage: Record<string, number>;    // how often each theme is chosen
  hourUsage: Record<number, number>;     // when the user is active
  record: (c: CommandLog) => void;
  bumpTheme: (m: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      history: [],
      themeUsage: {},
      hourUsage: {},
      record: (c) =>
        set((s) => {
          const h = new Date(c.at).getHours();
          return {
            history: [...s.history, c].slice(-30),
            hourUsage: { ...s.hourUsage, [h]: (s.hourUsage[h] ?? 0) + 1 },
          };
        }),
      bumpTheme: (m) =>
        set((s) => ({ themeUsage: { ...s.themeUsage, [m]: (s.themeUsage[m] ?? 0) + 1 } })),
    }),
    { name: 'orbit-user', storage: createJSONStorage(() => AsyncStorage) }
  )
);
