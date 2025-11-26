import * as THREE from 'three';

export const ShapeGenerators = {
  heart: (count) => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()); // Uniform distribution in circle, but mapped to heart
      
      // Heart formula
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const z = (Math.random() - 0.5) * 5; // Thickness

      // Scale and randomize slightly to fill volume
      const scale = 0.5;
      positions[i * 3] = x * scale * r + (Math.random() - 0.5);
      positions[i * 3 + 1] = y * scale * r + (Math.random() - 0.5);
      positions[i * 3 + 2] = z;
    }
    return positions;
  },

  flower: (count) => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI;
      
      // Flower-like parametric surface (Rose)
      const k = 5; // Petals
      const r = Math.cos(k * u) + 2;
      
      const x = r * Math.sin(v) * Math.cos(u);
      const y = r * Math.sin(v) * Math.sin(u);
      const z = r * Math.cos(v);

      const scale = 3;
      positions[i * 3] = x * scale;
      positions[i * 3 + 1] = y * scale;
      positions[i * 3 + 2] = z * scale;
    }
    return positions;
  },

  saturn: (count) => {
    const positions = new Float32Array(count * 3);
    const ringCount = Math.floor(count * 0.7);
    const planetCount = count - ringCount;

    // Planet
    for (let i = 0; i < planetCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 4;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    // Rings
    for (let i = planetCount; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 6 + Math.random() * 4; // Ring radius range
      
      positions[i * 3] = r * Math.cos(angle);
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5; // Thin ring
      positions[i * 3 + 2] = r * Math.sin(angle);
    }
    return positions;
  },

  fireworks: (count) => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 0.5) * 10; // Burst effect

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    return positions;
  },

  buddha: (count) => {
    // Simplified meditating figure using stacked spheres/shapes
    const positions = new Float32Array(count * 3);
    
    const headCount = Math.floor(count * 0.15);
    const bodyCount = Math.floor(count * 0.35);
    const legsCount = count - headCount - bodyCount;

    let idx = 0;

    // Head
    for (let i = 0; i < headCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2;
      positions[idx++] = r * Math.sin(phi) * Math.cos(theta);
      positions[idx++] = r * Math.sin(phi) * Math.sin(theta) + 5; // Offset Y
      positions[idx++] = r * Math.cos(phi);
    }

    // Body (Cone-ish)
    for (let i = 0; i < bodyCount; i++) {
      const h = Math.random() * 6; // Height
      const r = 1.5 + (1 - h/6) * 2; // Taper
      const theta = Math.random() * Math.PI * 2;

      positions[idx++] = r * Math.cos(theta);
      positions[idx++] = h - 1; // Offset Y
      positions[idx++] = r * Math.sin(theta);
    }

    // Legs (Crossed - simplified as a torus/oval at bottom)
    for (let i = 0; i < legsCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = 4 + Math.random();
      
      positions[idx++] = r * Math.cos(theta);
      positions[idx++] = -1 + (Math.random() - 0.5);
      positions[idx++] = r * Math.sin(theta) * 0.7; // Flattened
    }

    return positions;
  }
};
