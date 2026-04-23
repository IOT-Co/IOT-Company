"use client";

import { PresentationControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { Suspense, useEffect } from "react";
import { Product3DFallback } from "./Product3DFallback";
import { ProductScene } from "./product-scenes";
import {
  useInViewCanvas,
  type InViewCanvasOptions,
} from "./useInViewCanvas";

// THREE.Clock deprecation in dev: @react-three/fiber still instantiates Clock on
// three@^0.183; upgrade fiber when a release switches to Timer (avoid pinning old three).

type Product3DViewerProps = {
  productId: string;
  label: string;
  className?: string;
  /** Smaller stage for home showcase strip */
  compact?: boolean;
  /**
   * When many viewers exist on one page (e.g. /products), use a stricter
   * intersection rule so fewer WebGL contexts are active at once.
   */
  strictInView?: boolean;
};

/** Lets the browser restore the WebGL context after loss (GPU pressure, tab churn). */
function WebGlContextGuard() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => e.preventDefault();
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [gl]);
  return null;
}

export function Product3DViewer({
  productId,
  label,
  className = "",
  compact = false,
  strictInView = false,
}: Product3DViewerProps) {
  const intersectionOptions: InViewCanvasOptions = strictInView
    ? { rootMargin: "24px", threshold: 0.45 }
    : compact
      ? { rootMargin: "120px", threshold: 0.06 }
      : { rootMargin: "72px", threshold: 0.12 };

  const { ref: setContainerRef, inView } =
    useInViewCanvas<HTMLDivElement>(intersectionOptions);
  const reduceMotion = useReducedMotion();
  const animate = !reduceMotion;

  return (
    <div
      ref={setContainerRef}
      role="img"
      aria-label={`${label}: interactive 3D preview. Drag to rotate.`}
      className={`relative overflow-hidden rounded-sm border border-border bg-gradient-to-br from-accent/15 via-wash-mid to-transparent ${compact ? "aspect-[16/9] min-h-[200px] sm:min-h-[240px]" : "aspect-[4/3] min-h-[280px] lg:min-h-[22rem]"} ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-30 tg-noise"
        aria-hidden
      />
      {!inView ? (
        <Product3DFallback title={label} />
      ) : (
        <Canvas
          className="absolute inset-0 block h-full w-full touch-none"
          style={{ touchAction: "none" }}
          camera={{
            position: compact ? [0, 0.15, 4.4] : [0, 0.2, 5.4],
            fov: compact ? 44 : 40,
          }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            stencil: false,
            preserveDrawingBuffer: false,
          }}
          dpr={compact ? [1, 1.5] : [1, 2]}
        >
          <WebGlContextGuard />
          <ambientLight intensity={0.5} />
          <directionalLight position={[6, 10, 8]} intensity={1.25} />
          <directionalLight
            position={[-5, 3, -4]}
            intensity={0.4}
            color="#93c5fd"
          />
          <Suspense fallback={null}>
            <PresentationControls
              global
              polar={[-0.4, Math.PI / 3]}
              azimuth={[-Math.PI / 3, Math.PI / 3]}
              snap
              speed={1.35}
            >
              <group position={[0, compact ? -0.05 : 0, 0]}>
                <ProductScene productId={productId} animate={animate} />
              </group>
            </PresentationControls>
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
