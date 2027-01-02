"use client";
import { Suspense, useEffect } from "react";
import { Canvas, invalidate } from "@react-three/fiber";
import { useInView } from "../../lib/hooks";

// frameloop "demand": kuch hil raha ho tabhi render
export default function Stage({ children, camera = [0, 5.6, 7.2], look = [0, 0, 0], className = "stage", ...rest }) {
  const [ref, seen] = useInView("40px");
  useEffect(() => {
    if (seen) invalidate();
  }, [seen]);
  return (
    <div ref={ref} className={className} {...rest}>
      <Canvas frameloop={seen ? "demand" : "never"} camera={{ position: camera, fov: 40 }} onCreated={({ camera: c }) => c.lookAt(...look)} dpr={[1, 1.5]} resize={{ offsetSize: true, scroll: false }}>
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}