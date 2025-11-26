import * as THREE from 'three';
import { ShapeGenerators } from './shapes.js';

export class ParticleSystem {
    constructor(scene, count = 15000) {
        this.scene = scene;
        this.count = count;
        this.currentShape = 'heart';
        this.targetPositions = null;
        this.originalPositions = null; // Store base shape positions for breathing effect

        // Geometry
        this.geometry = new THREE.BufferGeometry();
        this.positions = new Float32Array(this.count * 3);
        this.colors = new Float32Array(this.count * 3);

        // Initialize positions
        const initialPos = ShapeGenerators[this.currentShape](this.count);
        this.targetPositions = initialPos;
        this.originalPositions = new Float32Array(initialPos);
        this.positions.set(initialPos);

        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

        // Material
        this.material = new THREE.PointsMaterial({
            size: 0.15,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0.8
        });

        // Mesh
        this.mesh = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.mesh);

        // State
        this.color = new THREE.Color('#ff0055');
        this.updateColor();
    }

    setShape(shapeName) {
        if (ShapeGenerators[shapeName]) {
            this.currentShape = shapeName;
            this.targetPositions = ShapeGenerators[shapeName](this.count);
            this.originalPositions.set(this.targetPositions); // Update base positions
        }
    }

    setColor(hex) {
        this.color.set(hex);
        this.updateColor();
    }

    updateColor() {
        const r = this.color.r;
        const g = this.color.g;
        const b = this.color.b;

        for (let i = 0; i < this.count; i++) {
            // Add slight variation
            const variation = Math.random() * 0.2;
            this.colors[i * 3] = Math.min(1, r + variation);
            this.colors[i * 3 + 1] = Math.min(1, g + variation);
            this.colors[i * 3 + 2] = Math.min(1, b + variation);
        }
        this.geometry.attributes.color.needsUpdate = true;
    }

    update(deltaTime, handState) {
        const positions = this.geometry.attributes.position.array;
        const speed = 3.0 * deltaTime;

        // Hand interaction factors
        // handState.pinch: 0 (open) to 1 (closed/pinched)
        // We want:
        // Open hands -> Spread out / Explode
        // Closed hands -> Condense / Normal

        // Or:
        // Distance between hands controls scale.
        // Let's assume handState provides a 'factor' where 0 is neutral, >0 is spread, <0 is condense.
        // Actually, let's use a simpler model: 
        // handState.scale: 1.0 (normal), >1 (spread), <1 (shrink)

        const scale = handState ? handState.scale : 1.0;

        for (let i = 0; i < this.count; i++) {
            const ix = i * 3;
            const iy = i * 3 + 1;
            const iz = i * 3 + 2;

            // Target position based on shape
            let tx = this.targetPositions[ix];
            let ty = this.targetPositions[iy];
            let tz = this.targetPositions[iz];

            // Apply hand scale
            tx *= scale;
            ty *= scale;
            tz *= scale;

            // Add some noise/movement
            tx += Math.sin(Date.now() * 0.001 + i) * 0.05;
            ty += Math.cos(Date.now() * 0.002 + i) * 0.05;

            // Interpolate
            positions[ix] += (tx - positions[ix]) * speed;
            positions[iy] += (ty - positions[iy]) * speed;
            positions[iz] += (tz - positions[iz]) * speed;
        }

        this.geometry.attributes.position.needsUpdate = true;

        // Rotate entire system slowly
        this.mesh.rotation.y += 0.1 * deltaTime;
    }
}
