import * as THREE from 'three';
import { ParticleSystem } from './ParticleSystem.js';
import { HandTracker } from './HandTracker.js';

// --- Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 20;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById('app').appendChild(renderer.domElement);

// --- Particle System ---
const particleSystem = new ParticleSystem(scene);

// --- Hand Tracking ---
const videoElement = document.getElementById('input-video');
const statusElement = document.getElementById('status');
let currentHandState = null;

const onHandResults = (data) => {
  if (data) {
    currentHandState = data;
    statusElement.textContent = `Hands detected! Scale: ${data.scale.toFixed(2)}`;
    statusElement.style.color = '#00ff88';
  } else {
    currentHandState = null;
    statusElement.textContent = 'Looking for hands...';
    statusElement.style.color = 'rgba(255,255,255,0.7)';
  }
};

const handTracker = new HandTracker(videoElement, onHandResults);
handTracker.init();

// --- UI Interaction ---
// Shape Selectors
document.querySelectorAll('.shape-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    // Update active state
    document.querySelectorAll('.shape-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');

    // Set shape
    const shape = e.target.dataset.shape;
    particleSystem.setShape(shape);
  });
});

// Color Picker
const colorPicker = document.getElementById('color-picker');
colorPicker.addEventListener('input', (e) => {
  particleSystem.setColor(e.target.value);
});

// Fullscreen
const fullscreenBtn = document.getElementById('fullscreen-btn');
fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
});

// Window Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const deltaTime = clock.getDelta();
  particleSystem.update(deltaTime, currentHandState);

  renderer.render(scene, camera);
}

animate();
