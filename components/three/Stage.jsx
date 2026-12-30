"use client";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { useInView } from "../../lib/hooks";

export default function Stage({ children, camera = [0, 5.6, 7.2], look = [0, 0, 0], className = "stage", ...rest }) {
  const [ref, seen] = useInView();
  return (
    <div ref={ref} className={className} {...rest}>
      <Canvas frameloop={seen ? "always" : "never"} camera={{ position: camera, fov: 40 }} onCreated={({ camera: c }) => c.lookAt(...look)} dpr={[1, 2]}>
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}
