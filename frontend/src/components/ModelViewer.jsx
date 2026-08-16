// src/components/ModelViewer.jsx
import React, { useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

export default function ModelViewer({ url, fallback }) {
  const [obj, setObj] = useState(null);

  useEffect(() => {
    setObj(null);
    const loader = new OBJLoader();
    let cancelled = false;

    loader.load(url, (loadedObj) => {
      if (!cancelled) setObj(loadedObj);
    });

    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!obj) return fallback;

  return (
    <Canvas camera={{ position: [3, 3, 3], fov: 50 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <primitive object={obj} />
      <OrbitControls />
    </Canvas>
  );
}