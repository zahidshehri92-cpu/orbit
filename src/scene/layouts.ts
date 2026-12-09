import * as THREE from "three";
import { Layout, OrbData } from "../store/sceneStore";

export function layoutPositions(
  orbs: OrbData[],
  layout: Layout,
): Record<string, THREE.Vector3> {
  const out: Record<string, THREE.Vector3> = {};
  const n = orbs.length;

  if (layout === "ring") {
    const r = Math.max(1.8, n * 0.38);
    orbs.forEach((o, i) => {
      const a = (i / Math.max(n, 1)) * Math.PI * 2;
      out[o.id] = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    });
  } else if (layout === "grid") {
    const cols = Math.ceil(Math.sqrt(n));
    orbs.forEach((o, i) => {
      const x = (i % cols) - (cols - 1) / 2;
      const y = -(Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2);
      out[o.id] = new THREE.Vector3(x * 1.5, y * 1.5, 0);
    });
  } else {
    [...orbs]
      .sort((a, b) => b.priority - a.priority)
      .forEach((o, i) => {
        const r = 0.2 + i * 0.5;
        const a = i * 0.95;
        out[o.id] = new THREE.Vector3(
          Math.cos(a) * r,
          (i - n / 2) * 0.12,
          Math.sin(a) * r,
        );
      });
  }
  return out;
}
