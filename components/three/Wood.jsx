import { Component, Suspense, useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";

// [beech se doori 0..1, rang]
const GLOW = {
  shadow: [[0, "rgba(0,0,0,0.85)"], [0.55, "rgba(0,0,0,0.6)"], [0.8, "rgba(0,0,0,0.18)"], [1, "rgba(0,0,0,0)"]],
  halo: [[0, "rgba(0,0,0,0)"], [0.26, "rgba(0,0,0,0)"], [0.45, "rgba(0,0,0,0.55)"], [0.75, "rgba(0,0,0,0.5)"], [1, "rgba(0,0,0,0)"]],
  // table ke kinare andhere mein, beech par spotlight
  dim: [[0, "rgba(10,3,1,0)"], [0.42, "rgba(10,3,1,0.08)"], [0.75, "rgba(10,3,1,0.5)"], [0.985, "rgba(10,3,1,0.72)"], [1, "rgba(10,3,1,0)"]],
  contact: [[0, "rgba(12,4,1,0.8)"], [0.5, "rgba(12,4,1,0.55)"], [1, "rgba(12,4,1,0)"]],
  light: [[0, "rgba(255,214,150,0.2)"], [0.55, "rgba(255,200,130,0.08)"], [1, "rgba(255,200,130,0)"]],
};

// Gol narm dhabba: table ki parchhai, bartan ke neeche ki parchhai aur upar ki chamak
export function Shine({ kind, size, position, order }) {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const fill = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    GLOW[kind].forEach(([at, color]) => fill.addColorStop(at, color));
    g.fillStyle = fill;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [kind]);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={order}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} blending={kind === "light" ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </mesh>
  );
}

function Edge() {
  const tex = useLoader(THREE.TextureLoader, "/art/wood-edge.webp");
  if (tex.colorSpace !== THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.needsUpdate = true;
  }
  return (
    <>
      {/* table ki motai aur neeche ki tirchhi chhilai */}
      <mesh position={[0, -0.17, 0]}>
        <cylinderGeometry args={[3.595, 3.595, 0.34, 96, 1, true]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.44, 0]}>
        <cylinderGeometry args={[3.595, 3.25, 0.2, 96, 1, true]} />
        <meshBasicMaterial map={tex} color="#6b5348" toneMapped={false} />
      </mesh>
    </>
  );
}

// image load na ho to sirf kinara gayab rahe
class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}

export const Wood = () => <Safe><Edge /></Safe>;