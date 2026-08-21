// src/components/ModelViewer.jsx
import { useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

// Cheap string hash, so a model's colour is picked "at random" but stays the
// same every time that model is shown instead of flickering on each remount.
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

// Full saturation, mid lightness — reads as a bold filament colour under the
// stage lighting rather than a muddy pastel.
function vibrantColor(seed) {
  const hue = (hashString(seed) % 360) / 360;
  return new THREE.Color().setHSL(hue, 0.82, 0.55);
}

// Recenter the model on the origin, scale it to a consistent size so every
// model fills the same stage regardless of export units, and paint it in its
// own vibrant colour.
function normalize(object, seed, targetSize = 2) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const largest = Math.max(size.x, size.y, size.z);

  object.position.sub(center);
  if (largest > 0) object.scale.setScalar(targetSize / largest);

  const material = new THREE.MeshStandardMaterial({
    color: vibrantColor(seed),
    roughness: 0.4,
    metalness: 0.05,
  });

  object.traverse((child) => {
    if (!child.isMesh) return;
    // Plenty of .obj exports ship without normals; without these the mesh
    // renders flat black under the directional lights.
    if (!child.geometry.attributes.normal) child.geometry.computeVertexNormals();
    child.material = material;
  });

  return object;
}

export default function ModelViewer({ url, fallback }) {
  // Keyed by url so a model swap shows the fallback again without having to
  // null the state out synchronously inside the effect.
  const [loaded, setLoaded] = useState({ url: null, obj: null });

  useEffect(() => {
    const loader = new OBJLoader();
    let cancelled = false;

    loader.load(url, (loadedObj) => {
      if (!cancelled) setLoaded({ url, obj: normalize(loadedObj, url) });
    });

    return () => {
      cancelled = true;
    };
  }, [url]);

  const obj = loaded.url === url ? loaded.obj : null;
  if (!obj) return fallback;

  return (
    <Canvas camera={{ position: [2.6, 2, 2.6], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1.4} />
      <directionalLight position={[-4, 2, -3]} intensity={0.4} />
      <primitive object={obj} />
      {/* enableZoom={false} keeps the mouse wheel scrolling the page instead of
          being swallowed by the canvas — the page must stay scrollable here. */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.8}
      />
    </Canvas>
  );
}
