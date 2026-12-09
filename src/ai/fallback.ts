import { AIResponse, ToolCall } from "./tools";
import { useSceneStore } from "../store/sceneStore";

/** Offline keyword parser so the app still works without the server. */
export function offlineParse(raw: string): AIResponse {
  const t = raw.toLowerCase();
  const s = useSceneStore.getState();
  const actions: ToolCall[] = [];
  let message = "I'm offline, so I only understood basic commands.";

  if (/night|dark/.test(t)) {
    actions.push({ name: "set_theme", input: { mode: "night" } });
    message = "Night mode on.";
  } else if (/calm|relax|stress|slow/.test(t)) {
    actions.push({ name: "set_theme", input: { mode: "calm" } });
    message = "Calming things down.";
  } else if (/energy|energetic|boost|fast/.test(t)) {
    actions.push({ name: "set_theme", input: { mode: "energetic" } });
    message = "Energy up.";
  } else if (/spiral|priority/.test(t)) {
    actions.push({
      name: "arrange_orbs",
      input: { layout: "priority_spiral" },
    });
    message = "Arranged by priority.";
  } else if (/grid/.test(t)) {
    actions.push({ name: "arrange_orbs", input: { layout: "grid" } });
    message = "Grid layout.";
  } else if (/ring|circle/.test(t)) {
    actions.push({ name: "arrange_orbs", input: { layout: "ring" } });
    message = "Ring layout.";
  } else if (/urgent|focus/.test(t)) {
    const top = [...s.orbs].sort((a, b) => b.priority - a.priority)[0];
    if (top) {
      actions.push({ name: "focus_orb", input: { id: top.id } });
      message = `Focusing on "${top.title}".`;
    }
  } else if (/^(add|create|new)\s+/.test(t)) {
    const title = raw.replace(/^(add|create|new)\s+/i, "").trim();
    actions.push({
      name: "spawn_orb",
      input: { title, priority: /urgent|asap/.test(t) ? 5 : 3 },
    });
    message = `Added "${title}".`;
  } else if (/reset|unfocus|back/.test(t)) {
    actions.push({ name: "focus_orb", input: { id: null } });
    message = "Back to the full view.";
  }
  return { message, actions };
}
