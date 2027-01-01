import { Component, Suspense } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";

// Ek image fail ya late ho to sirf wahi cheez gayab rahe, poora canvas ya page nahi
class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}

function useArt(name) {
  const tex = useLoader(THREE.TextureLoader, `/art/${name}.webp`);
  // pehle GPU upload se pehle hi set, taaki rang na jhapke
  if (tex.colorSpace !== THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
  }
  return tex;
}

// soft.value > 0 ho to tasveer chhote mipmap se padhi jaati hai: sasta depth of field
function addSoftness(shader) {
  shader.uniforms.soft = this.userData.soft;
  shader.fragmentShader = "uniform float soft;\n" + shader.fragmentShader.replace("#include <map_fragment>", "diffuseColor *= texture2D( map, vMapUv, soft );");
}

// Camera ki taraf dekhta hua dish
function DishSprite({ name, width, position }) {
  const tex = useArt(name);
  const h = width * (tex.image.height / tex.image.width);
  return (
    <sprite position={position} scale={[width, h, 1]}>
      <spriteMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} userData={{ soft: { value: 0 } }} onBeforeCompile={addSoftness} />
    </sprite>
  );
}

// Zameen par bichhi hui cheez (koyle ki tray, table)
function FloorPlane({ name, size, y = 0 }) {
  const tex = useArt(name);
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export const Dish = (props) => <Safe key={props.name}><DishSprite {...props} /></Safe>;
export const Floor = (props) => <Safe key={props.name}><FloorPlane {...props} /></Safe>;