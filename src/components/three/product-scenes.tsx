"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group } from "three";

function Metal({
  color = "#2c2c31",
  emissive,
  emissiveIntensity = 0,
}: {
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  return (
    <meshStandardMaterial
      metalness={0.88}
      roughness={0.26}
      color={color}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissiveIntensity}
    />
  );
}

function RotatingGroup({
  children,
  animate,
}: {
  children: ReactNode;
  animate: boolean;
}) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!animate || !g.current) return;
    g.current.rotation.y += dt * 0.14;
  });
  return <group ref={g}>{children}</group>;
}

function PiezometerScene({ animate }: { animate: boolean }) {
  return (
    <RotatingGroup animate={animate}>
      <mesh position={[0, -0.55, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 1.4, 24]} />
        <Metal color="#3a3a40" />
      </mesh>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.35, 32]} />
        <Metal color="#35353b" />
      </mesh>
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />
        <Metal emissive="#2563eb" emissiveIntensity={0.45} color="#1e293b" />
      </mesh>
    </RotatingGroup>
  );
}

function InclinometerScene({ animate }: { animate: boolean }) {
  return (
    <RotatingGroup animate={animate}>
      <group rotation={[0, 0, 0.55]}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 1.2, 28]} />
          <Metal color="#323238" />
        </mesh>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 1.25, 20]} />
          <Metal emissive="#1d4ed8" emissiveIntensity={0.25} color="#1e293b" />
        </mesh>
      </group>
    </RotatingGroup>
  );
}

function TiltmeterScene({ animate }: { animate: boolean }) {
  return (
    <RotatingGroup animate={animate}>
      <mesh position={[0, -0.35, 0]} castShadow>
        <boxGeometry args={[0.9, 0.12, 0.55]} />
        <Metal color="#2f2f35" />
      </mesh>
      <mesh position={[0.15, 0.05, 0]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[0.55, 0.14, 0.4]} />
        <Metal emissive="#2563eb" emissiveIntensity={0.2} color="#252530" />
      </mesh>
    </RotatingGroup>
  );
}

function DataLoggerScene({ animate }: { animate: boolean }) {
  return (
    <RotatingGroup animate={animate}>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.85, 0.55, 0.38]} />
        <Metal color="#2e2e34" />
      </mesh>
      <mesh position={[0, 0, 0.2]} castShadow>
        <boxGeometry args={[0.65, 0.35, 0.04]} />
        <Metal color="#25252c" />
      </mesh>
      {[-0.2, 0, 0.2].map((x) => (
        <mesh key={x} position={[x, 0.12, 0.22]} castShadow>
          <boxGeometry args={[0.06, 0.04, 0.02]} />
          <Metal emissive="#60a5fa" emissiveIntensity={0.8} color="#172554" />
        </mesh>
      ))}
    </RotatingGroup>
  );
}

export function ProductScene({
  productId,
  animate,
}: {
  productId: string;
  animate: boolean;
}) {
  switch (productId) {
    case "envirosense":
      return <PiezometerScene animate={animate} />;
    case "tempprobe-wp":
      return <InclinometerScene animate={animate} />;
    case "connecthub":
      return <DataLoggerScene animate={animate} />;
    case "envirowatch-platform":
      return <TiltmeterScene animate={animate} />;
    default:
      return <PiezometerScene animate={animate} />;
  }
}
