import { Component, Suspense, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { reducedMotion } from "../../lib/hooks";

// image load na ho to sirf wahi cheez gayab rahe
class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}

// koylon ki dhadakti aag: tray ke upar judne wali roshni
function GlowPlane({ size }) {
  const tex = useLoader(THREE.TextureLoader, "/art/angeethi-glow.webp");
  const mat = useRef();
  if (tex.colorSpace !== THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
  }
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    mat.current.opacity = reducedMotion() ? 0.75 : 0.82 + Math.sin(t * 2.1) * 0.18 + Math.sin(t * 5.3) * 0.08 + Math.sin(t * 11.7) * 0.04;
  });
  return (
    <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-0.9}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial ref={mat} map={tex} transparent depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}
export const Glow = (props) => <Safe><GlowPlane {...props} /></Safe>;

// hamesha same "random", taaki render par jagah na badle
const rand = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// tray ke ring par koi jagah
const onBed = (i, k) => {
  const a = rand(i, k) * Math.PI * 2;
  const r = 1.7 + rand(i, k + 1) * 2;
  return [Math.sin(a) * r, Math.cos(a) * r];
};

function dot(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([at, color]) => fill.addColorStop(at, color));
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// dhuaan: kai chhote gol dhabbon se bana ek naram gubbar
function puff() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  for (let i = 0; i < 38; i++) {
    const x = 128 + (rand(i, 1) - 0.5) * 120;
    const y = 128 + (rand(i, 2) - 0.5) * 140;
    const r = 24 + rand(i, 3) * 38;
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, "rgba(255,255,255,0.16)");
    fill.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = fill;
    g.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const PUFFS = 22;

export function Smoke() {
  const group = useRef();
  const map = useMemo(puff, []);
  const time = useRef(0);
  useFrame((_, dt) => {
    if (!reducedMotion()) time.current += Math.min(dt, 0.05);
    group.current.children.forEach((s, i) => {
      const life = 6 + rand(i, 5) * 4;
      const p = (time.current / life + rand(i, 6)) % 1; // 0 = abhi nikla, 1 = gayab
      const [x, z] = onBed(i, 7);
      s.position.set(x + Math.sin(p * 4 + i) * 0.25 + p * 0.5, 0.15 + p * 2.9, z);
      const size = 0.7 + p * 2.2;
      s.scale.set(size, size * 1.25, 1);
      s.material.opacity = Math.sin(p * Math.PI) * (1 - p * 0.35) * 0.42;
      s.material.rotation = (rand(i, 9) - 0.5) * 2 + p * (i % 2 ? 0.8 : -0.8);
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: PUFFS }, (_, i) => (
        <sprite key={i} renderOrder={2}>
          <spriteMaterial map={map} color="#b9aca0" transparent depthWrite={false} opacity={0} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
}

let steamMap; // saari dishes ek hi tasveer baantti hain
const WISPS = 6;

// garm bartan se uthti bhaap. size = dish ki chaudai, seed se har dish ki lehar alag
export function Steam({ size, seed }) {
  const group = useRef();
  const map = useMemo(() => (steamMap ??= puff()), []);
  const time = useRef(0);
  useFrame((state, dt) => {
    const still = reducedMotion();
    if (!still) {
      time.current += Math.min(dt, 0.05);
      state.invalidate();
    }
    group.current.children.forEach((s, i) => {
      const k = seed * 17 + i;
      const p = (time.current / (2.8 + rand(k, 21) * 1.6) + i / WISPS + rand(seed, 22)) % 1;
      const x = (rand(k, 23) - 0.5) * 0.38 + Math.sin(p * 5 + k) * 0.08 * p;
      s.position.set(x * size, (0.1 + p * 0.66) * size, 0.05);
      const w = (0.22 + p * 0.38) * size;
      s.scale.set(w, w * 1.7, 1);
      s.material.opacity = Math.sin(p * Math.PI) * (1 - p * 0.4) * 0.5;
      s.material.rotation = (rand(k, 24) - 0.5) * 0.8 + p * (k % 2 ? 0.6 : -0.6);
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: WISPS }, (_, i) => (
        <sprite key={i} renderOrder={2}>
          <spriteMaterial map={map} color="#f3e6d6" transparent depthWrite={false} opacity={0} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
}

const SPARKS = 46;

// chhote angare jo koylon se udkar bujhte hain
export function Sparks() {
  const group = useRef();
  const map = useMemo(() => dot([[0, "rgba(255,245,200,1)"], [0.22, "rgba(255,170,50,0.95)"], [0.5, "rgba(255,70,0,0.35)"], [1, "rgba(255,40,0,0)"]]), []);
  const time = useRef(0);
  useFrame((state, dt) => {
    const still = reducedMotion();
    if (!still) {
      time.current += Math.min(dt, 0.05);
      state.invalidate(); // jab tak hero dikh raha hai, aag chalti rahe
    }
    group.current.children.forEach((s, i) => {
      const life = 1.8 + rand(i, 11) * 2.8;
      const p = (time.current / life + rand(i, 12)) % 1;
      const [x, z] = onBed(i, 13);
      s.position.set(x + Math.sin(p * 9 + i) * 0.16 * p, 0.08 + p * (0.8 + rand(i, 15) * 2.2), z);
      const size = (0.09 + rand(i, 16) * 0.14) * (1 - p * 0.6);
      s.scale.set(size, size * 1.4, 1);
      s.material.opacity = (1 - p) * (0.7 + 0.3 * Math.sin(time.current * 14 + i * 3));
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: SPARKS }, (_, i) => (
        <sprite key={i} renderOrder={3}>
          <spriteMaterial map={map} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
}