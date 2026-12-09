import * as Haptics from 'expo-haptics';
import { ToolCall } from './tools';
import { useSceneStore } from '../store/sceneStore';
import { useUserStore } from '../store/userStore';

const HEX = /^#[0-9a-fA-F]{6}$/;
const PALETTE = ['#7fd6c2', '#ffb347', '#ff6b8b', '#8aa4ff', '#c792ea', '#9be564'];

/** Applies model tool calls to the scene store. Validates every input. */
export function executeToolCalls(calls: ToolCall[]) {
  const scene = useSceneStore.getState();
  for (const call of calls) {
    try {
      switch (call.name) {
        case 'spawn_orb': {
          const i = scene.orbs.length % PALETTE.length;
          const orb = scene.spawnOrb({
            title: String(call.input.title).slice(0, 60),
            priority: call.input.priority ?? 3,
            color: call.input.color && HEX.test(call.input.color) ? call.input.color : PALETTE[i],
            due: call.input.due,
          });
          scene.focusOrb(orb.id);
          break;
        }
        case 'focus_orb':
          scene.focusOrb(call.input.id);
          break;
        case 'set_theme':
          scene.setTheme(call.input.mode);
          useUserStore.getState().bumpTheme(call.input.mode);
          break;
        case 'set_scene_motion':
          scene.setMotion(call.input.speed, call.input.intensity);
          break;
        case 'arrange_orbs':
          scene.focusOrb(null);
          scene.setLayout(call.input.layout);
          break;
        case 'remove_orb':
          scene.removeOrb(call.input.id);
          break;
      }
    } catch (e) {
      console.warn('Tool failed', call.name, e);
    }
  }
  if (calls.length) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
