// Mirror of the tool schemas on the server (server/tools.ts).
export type ToolCall =
  | { name: 'spawn_orb'; input: { title: string; priority?: number; color?: string; due?: string } }
  | { name: 'focus_orb'; input: { id: string | null } }
  | { name: 'set_theme'; input: { mode: 'calm' | 'energetic' | 'night' } }
  | { name: 'set_scene_motion'; input: { speed: number; intensity: number } }
  | { name: 'arrange_orbs'; input: { layout: 'ring' | 'grid' | 'priority_spiral' } }
  | { name: 'remove_orb'; input: { id: string } };

export interface AIResponse {
  message: string;
  actions: ToolCall[];
}
