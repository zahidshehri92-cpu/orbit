import { useFrame, useThree } from "@react-three/fiber/native";
import * as THREE from "three";
import { useSceneStore } from "../store/sceneStore";
import { rig } from "./rig";

const look = new THREE.Vector3();

export function CameraRig({
  targets,
}: {
  targets: Record<string, THREE.Vector3>;
}) {
  const { camera } = useThree();

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-3.5 * dt);
    const { focusId } = useSceneStore.getState();
    const t = focusId ? targets[focusId] : null;

    const goal = t
      ? new THREE.Vector3(t.x, t.y + 0.2, t.z + 2.6)
      : new THREE.Vector3(0, rig.rotX * 3, rig.zoom);
    camera.position.lerp(goal, k);

    look.lerp(t ?? new THREE.Vector3(0, 0, 0), k);
    camera.lookAt(look);
  });
  return null;
}
