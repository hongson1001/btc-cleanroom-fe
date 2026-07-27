'use client';
import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTheme } from 'next-themes';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

/**
 * Cảnh 3D "phòng sạch": trường hạt bụi trôi lên (mô phỏng laminar airflow) + một node
 * cảm biến wireframe xoay chậm ở tâm. Canvas TRONG SUỐT (alpha) để hoà vào nền gradient
 * của hero. Màu đổi theo tông sáng/tối. Tôn trọng prefers-reduced-motion (đứng yên).
 *
 * Dùng qua next/dynamic ssr:false (WebGL không SSR). Nhẹ: ~1600 điểm, không postprocessing.
 */

interface Palette {
  particle: string;
  wire: string;
  glow: string;
  particleOpacity: number;
}

function ParticleField({
  count,
  color,
  opacity,
  reduced,
}: {
  count: number;
  color: string;
  opacity: number;
  reduced: boolean;
}) {
  const ref = useRef<THREE.Points>(null);
  const SPAN = 14; // hộp không gian hạt
  const TOP = SPAN / 2;

  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * SPAN;
      positions[i * 3 + 1] = (Math.random() - 0.5) * SPAN;
      positions[i * 3 + 2] = (Math.random() - 0.5) * SPAN;
      speeds[i] = 0.15 + Math.random() * 0.5; // tốc trôi lên khác nhau
    }
    return { positions, speeds };
  }, [count]);

  useFrame((_, delta) => {
    const pts = ref.current;
    if (!pts) return;
    // Xoay cả trường rất chậm → cảm giác chiều sâu/parallax.
    if (!reduced) pts.rotation.y += delta * 0.04;
    const dt = reduced ? 0 : Math.min(delta, 0.05);
    if (dt > 0) {
      const arr = pts.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += speeds[i] * dt; // trôi LÊN
        if (arr[i * 3 + 1] > TOP) {
          arr[i * 3 + 1] = -TOP; // vượt trần → về đáy (wrap liền mạch)
          arr[i * 3] = (Math.random() - 0.5) * SPAN;
          arr[i * 3 + 2] = (Math.random() - 0.5) * SPAN;
        }
      }
      pts.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.06}
        sizeAttenuation
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function SensorNode({ color, reduced }: { color: string; reduced: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current && !reduced) {
      ref.current.rotation.y += delta * 0.25;
      ref.current.rotation.x += delta * 0.1;
    }
  });
  return (
    <group ref={ref}>
      <mesh>
        <icosahedronGeometry args={[2.1, 1]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.28} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.15, 0]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

// Nhận diện BCT — teal/emerald (khác cyan-sky của INSTI).
const LIGHT: Palette = {
  particle: '#14b8a6',
  wire: '#0d9488',
  glow: '#2dd4bf',
  particleOpacity: 0.55,
};
const DARK: Palette = {
  particle: '#5eead4',
  wire: '#2dd4bf',
  glow: '#34d399',
  particleOpacity: 0.85,
};

export default function CleanroomParticles3D({
  className,
}: {
  className?: string;
}) {
  const { resolvedTheme } = useTheme();
  const reduced = useReducedMotion() ?? false;
  const pal = resolvedTheme === 'dark' ? DARK : LIGHT;

  return (
    <div className={className} aria-hidden>
      <Canvas
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 9], fov: 55 }}
        dpr={[1, 1.75]}
        style={{ background: 'transparent' }}
      >
        <ParticleField
          count={1600}
          color={pal.particle}
          opacity={pal.particleOpacity}
          reduced={reduced}
        />
        <SensorNode color={pal.wire} reduced={reduced} />
      </Canvas>
    </div>
  );
}
