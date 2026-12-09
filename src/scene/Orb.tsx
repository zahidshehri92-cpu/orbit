import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { OrbData, useSceneStore } from '../store/sceneStore';

interface Props { orb: OrbData; target: THREE.Vector3; dimmed: boolean; focused: boolean }

export function Orb({ orb, target, dimmed, focused }: Props) {
  const group = useRef<THREE.Group>(null!);
  const mesh = useRef<THREE.Mesh>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  const phase = useMemo(() => Math.random() * 10, []);
  const base = 0.3 + orb.priority * 0.07;
  const spawn = useRef(0); // 0 -> 1 pop-in animation

  useFrame((state, dt) => {
    const { motion, thinking } = useSceneStore.getState();
    const k = 1 - Math.exp(-4 * dt);

    group.current.position.lerp(target, k);
    spawn.current = Math.min(1, spawn.current + dt * 2);

    const t = state.clock.elapsedTime * motion.speed + phase;
    mesh.current.position.y = Math.sin(t) * 0.12 * motion.intensity;

    const pulse = thinking ? 1 + Math.sin(state.clock.elapsedTime * 6 + phase) * 0.12 : 1;
    const s = base * (focused ? 1.5 : 1) * pulse * easeOutBack(spawn.current);
    mesh.current.scale.setScalar(THREE.MathUtils.lerp(mesh.current.scale.x, s, k));
    mesh.current.rotation.y += dt * 0.4 * motion.speed;

    mat.current.opacity = THREE.MathUtils.lerp(mat.current.opacity, dimmed ? 0.12 : 1, k);
    const emissive = (focused ? 0.9 : 0.35) + (thinking ? 0.4 : 0) + orb.priority * 0.05;
    mat.current.emissiveIntensity = THREE.MathUtils.lerp(mat.current.emissiveIntensity, emissive, k);
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      <mesh
        ref={mesh}
        onClick={(e) => {
          e.stopPropagation();
          const s = useSceneStore.getState();
          s.focusOrb(s.focusId === orb.id ? null : orb.id);
        }}
      >
        <icosahedronGeometry args={[1, 3]} />
        <meshStandardMaterial
          ref={mat}
          color={orb.color}
          emissive={orb.color}
          emissiveIntensity={0.35}
          roughness={0.25}
          metalness={0.2}
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  );
}

function easeOutBack(x: number) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
