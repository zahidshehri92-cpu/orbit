import React, { useMemo, useRef } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { useSceneStore } from '../store/sceneStore';
import { themes } from '../theme/themes';
import { Orb } from './Orb';
import { CameraRig } from './CameraRig';
import { layoutPositions } from './layouts';
import { rig } from './rig';

function Rotor({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-6 * dt);
    if (useSceneStore.getState().focusId !== null) rig.targetRotY = 0;
    rig.rotY += (rig.targetRotY - rig.rotY) * k;
    rig.rotX += (rig.targetRotX - rig.rotX) * k;
    rig.zoom += (rig.targetZoom - rig.zoom) * k;
    ref.current.rotation.y = rig.rotY;
    ref.current.rotation.x = rig.rotX;
  });
  return <group ref={ref}>{children}</group>;
}

function Lights() {
  const mode = useSceneStore((s) => s.themeMode);
  const th = themes[mode];
  return (
    <>
      <color attach="background" args={[th.bg]} />
      <fog attach="fog" args={[th.bg, 8, 20]} />
      <ambientLight intensity={th.ambient} />
      <pointLight position={[4, 5, 5]} intensity={40} color={th.light} />
      <pointLight position={[-5, -3, -2]} intensity={15} color={th.accent} />
    </>
  );
}

function Stars() {
  const geo = useMemo(() => {
    const p = new Float32Array(300 * 3);
    for (let i = 0; i < p.length; i++) p[i] = (Math.random() - 0.5) * 30;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  const ref = useRef<THREE.Points>(null!);
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.02 * useSceneStore.getState().motion.speed;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.04} color="#ffffff" transparent opacity={0.6} />
    </points>
  );
}

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function Scene() {
  const orbs = useSceneStore((s) => s.orbs);
  const layout = useSceneStore((s) => s.layout);
  const focusId = useSceneStore((s) => s.focusId);
  const targets = useMemo(() => layoutPositions(orbs, layout), [orbs, layout]);

  // gesture bookkeeping (plain refs, no re-render)
  const last = useRef<{ x: number; y: number } | null>(null);
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);
  const moved = useRef(false);
  const lastTap = useRef(0);

  const resetView = () => {
    useSceneStore.getState().focusOrb(null);
    rig.targetRotY = 0; rig.targetRotX = 0; rig.targetZoom = 7;
  };

  const responder = useRef(
    PanResponder.create({
      // "Capture" lets us take over when the finger moves, while plain taps still reach the orbs
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 6,
      onPanResponderGrant: () => { last.current = null; pinchStart.current = null; moved.current = true; },
      onPanResponderMove: (e, g) => {
        const t = e.nativeEvent.touches;
        if (t.length >= 2) {
          const dist = Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
          if (!pinchStart.current) pinchStart.current = { dist, zoom: rig.targetZoom };
          rig.targetZoom = clamp(pinchStart.current.zoom * (pinchStart.current.dist / dist), 3.5, 12);
          last.current = null;
        } else {
          pinchStart.current = null;
          if (last.current) {
            rig.targetRotY += (g.moveX - last.current.x) * 0.008;
            rig.targetRotX = clamp(rig.targetRotX + (g.moveY - last.current.y) * 0.004, -0.8, 0.8);
          }
          last.current = { x: g.moveX, y: g.moveY };
        }
      },
      onPanResponderRelease: () => { last.current = null; pinchStart.current = null; },
      onPanResponderTerminate: () => { last.current = null; pinchStart.current = null; },
    })
  ).current;

  return (
    <View
      style={StyleSheet.absoluteFill}
      {...responder.panHandlers}
      onTouchStart={() => { moved.current = false; }}
      onTouchEnd={() => {
        // double tap on empty space resets the view
        if (moved.current) return;
        const now = Date.now();
        if (now - lastTap.current < 300) resetView();
        lastTap.current = now;
      }}
    >
      <Canvas camera={{ position: [0, 0, 7], fov: 55 }}>
        <Lights />
        <Stars />
        <CameraRig targets={targets} />
        <Rotor>
          {orbs.map((o) => (
            <Orb
              key={o.id}
              orb={o}
              target={targets[o.id] ?? new THREE.Vector3()}
              focused={focusId === o.id}
              dimmed={focusId !== null && focusId !== o.id}
            />
          ))}
        </Rotor>
      </Canvas>
    </View>
  );
}
