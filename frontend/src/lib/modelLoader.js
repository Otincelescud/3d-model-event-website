// src/lib/modelLoader.js
//
// Downloading and parsing a model is the expensive half of the showcase: a
// multi-megabyte .obj costs a network round trip plus a few hundred
// milliseconds of blocked main thread. It lives here, apart from the viewer
// component, so the carousel can warm this work — and the three.js chunk it
// drags in — before a card is ever shown.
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

// Parsed models, keyed by url, capped at the size of the carousel's window:
// the card on screen plus the one either side of it. Three parsed meshes is
// what it takes for a step in either direction to be instant; a fourth would
// only be holding geometry for a card nobody can reach in one move.
export const MAX_LOADED_MODELS = 3;

const modelCache = new Map();

// GPU buffers are not garbage collected — an evicted model has to hand its
// geometry back explicitly or it stays resident for the life of the page.
function disposeModel(object) {
  object.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry.dispose();
    // Every mesh shares the one material normalize() made; disposing an
    // already-disposed material is a no-op.
    child.material.dispose();
  });
}

/**
 * Narrow the cache to `urls`, freeing everything else. The carousel calls this
 * before preloading a new window, so the models it drops are ones whose cards
 * React has already unmounted.
 */
export function retainModels(urls) {
  const keep = new Set(urls.filter(Boolean).slice(0, MAX_LOADED_MODELS));

  for (const [url, pending] of modelCache) {
    if (keep.has(url)) continue;
    modelCache.delete(url);
    pending.then(disposeModel, () => {});
  }

  return keep;
}

/**
 * Download, parse and normalize a model, reusing the in-flight or finished
 * work when the same url has been asked for before.
 */
export function preloadModel(url) {
  if (!url) return Promise.resolve(null);

  let pending = modelCache.get(url);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      new OBJLoader().load(url, (obj) => resolve(normalize(obj, url)), undefined, reject);
    });
    // Don't cache a failure — a later attempt deserves a fresh request.
    pending.catch(() => modelCache.delete(url));
    modelCache.set(url, pending);

    // Backstop for callers that preload without declaring a window first: the
    // cap holds either way, oldest entry out.
    while (modelCache.size > MAX_LOADED_MODELS) {
      const [oldest] = modelCache.keys();
      retainModels([...modelCache.keys()].filter((u) => u !== oldest));
    }
  }

  return pending;
}
