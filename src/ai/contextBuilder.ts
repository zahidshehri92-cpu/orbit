import { useSceneStore } from '../store/sceneStore';
import { useUserStore } from '../store/userStore';

/** Everything the model needs to give a personalised, state-aware answer. */
export function buildContext() {
  const s = useSceneStore.getState();
  const u = useUserStore.getState();
  const now = new Date();
  const hour = now.getHours();

  const topTheme = Object.entries(u.themeUsage).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const activeHours = Object.entries(u.hourUsage)
    .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([h]) => Number(h));

  return {
    now: now.toISOString(),
    localTime: now.toLocaleTimeString(),
    partOfDay: hour < 5 ? 'late night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night',
    scene: {
      theme: s.themeMode,
      layout: s.layout,
      motion: s.motion,
      focusId: s.focusId,
      orbs: s.orbs.map((o) => ({ id: o.id, title: o.title, priority: o.priority, due: o.due ?? null })),
    },
    habits: { favouriteTheme: topTheme, usuallyActiveHours: activeHours },
    recentCommands: u.history.slice(-5).map((c) => c.text),
  };
}
