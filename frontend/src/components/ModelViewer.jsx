// src/components/ModelViewer.jsx
import { useState, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

import { preloadModel } from "@/lib/modelLoader";

// The stage covers most of the viewport, so a plain wheel-to-zoom would trap
// the page: scrolling over the card would never reach the sections below. Zoom
// is gated behind Ctrl/⌘ (the map convention) or a two-finger pinch, leaving
// the bare wheel to scroll the page as usual.
//
// The gate is flipped on the controls instance rather than through a prop:
// these listeners run in the capture phase, ahead of the ones OrbitControls
// puts on the canvas, and a React state update would not have committed in
// time for the very gesture that opened the gate.
function useZoomGate(controlsRef) {
  useEffect(() => {
    const setZoom = (on) => {
      if (controlsRef.current) controlsRef.current.enableZoom = on;
    };
    const syncKey = (e) => setZoom(e.ctrlKey || e.metaKey);
    const syncTouch = (e) => setZoom(e.touches.length > 1);
    // Releasing the key while another window has focus never fires keyup.
    const clear = () => setZoom(false);

    const capture = { capture: true };
    window.addEventListener("keydown", syncKey, capture);
    window.addEventListener("keyup", syncKey, capture);
    window.addEventListener("touchstart", syncTouch, { capture: true, passive: true });
    window.addEventListener("touchend", syncTouch, { capture: true, passive: true });
    window.addEventListener("blur", clear);

    return () => {
      window.removeEventListener("keydown", syncKey, capture);
      window.removeEventListener("keyup", syncKey, capture);
      window.removeEventListener("touchstart", syncTouch, capture);
      window.removeEventListener("touchend", syncTouch, capture);
      window.removeEventListener("blur", clear);
    };
  }, [controlsRef]);
}

/**
 * `active` marks the card on screen. The two neighbouring cards mount a viewer
 * too — that is what makes cycling instant — but they render on demand and sit
 * still, so only one canvas is driving an animation loop at a time.
 */
export default function ModelViewer({ url, fallback, active = true }) {
  const controlsRef = useRef(null);
  useZoomGate(controlsRef);

  // Keyed by url so a model swap shows the fallback again without having to
  // null the state out synchronously inside the effect.
  const [loaded, setLoaded] = useState({ url: null, obj: null });

  useEffect(() => {
    let cancelled = false;

    preloadModel(url).then(
      // clone() shares the cached geometry and material — it only gives this
      // viewer its own node to attach, so two mounts can't fight over one.
      (obj) => {
        if (!cancelled && obj) setLoaded({ url, obj: obj.clone() });
      },
      () => {},
    );

    return () => {
      cancelled = true;
    };
  }, [url]);

  const obj = loaded.url === url ? loaded.obj : null;
  if (!obj) return fallback;

  return (
    <Canvas
      camera={{ position: [2.6, 2, 2.6], fov: 45 }}
      frameloop={active ? "always" : "demand"}
      dpr={active ? [1, 2] : [1, 1.5]}
      // A neighbour's canvas is scenery: let clicks fall through to the card,
      // which selects it. Canvas sets pointerEvents:auto inline, so this has to
      // be overridden here rather than with a class on a parent.
      style={{ pointerEvents: active ? "auto" : "none" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1.4} />
      <directionalLight position={[-4, 2, -3]} intensity={0.4} />
      {/* dispose={null}: the geometry belongs to the loader cache, not to this
          canvas, so unmounting a card must not free it. */}
      <primitive object={obj} dispose={null} />
      <OrbitControls
        ref={controlsRef}
        // A neighbour is a click target for selecting it, not something to
        // orbit, and only the card on screen should spin.
        enabled={active}
        autoRotate={active}
        // Opened by the zoom gate above for the duration of a Ctrl/pinch gesture.
        enableZoom={false}
        zoomToCursor
        minDistance={1.4}
        maxDistance={9}
        enablePan={false}
        autoRotateSpeed={0.8}
      />
    </Canvas>
  );
}
