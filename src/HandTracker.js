import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export class HandTracker {
    constructor(videoElement, onResults) {
        this.videoElement = videoElement;
        this.onResults = onResults;
        this.hands = null;
        this.camera = null;
        this.isReady = false;
    }

    async init() {
        this.hands = new Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });

        this.hands.setOptions({
            maxNumHands: 2,
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.hands.onResults(this.handleResults.bind(this));

        this.camera = new Camera(this.videoElement, {
            onFrame: async () => {
                await this.hands.send({ image: this.videoElement });
            },
            width: 640,
            height: 480
        });

        try {
            await this.camera.start();
            this.isReady = true;
            console.log('Camera started');
        } catch (e) {
            console.error('Error starting camera:', e);
            alert('Error starting camera. Please ensure you have given permission.');
        }
    }

    handleResults(results) {
        if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
            this.onResults(null);
            return;
        }

        // Calculate a "scale" factor based on hand gestures.
        // Logic:
        // If 1 hand: Calculate distance between Thumb tip and Pinky tip (Open/Close hand).
        // If 2 hands: Calculate distance between the two Index finger tips (Hands apart/together).

        let scale = 1.0;

        if (results.multiHandLandmarks.length === 2) {
            // Two hands: Distance between wrist of hand 1 and wrist of hand 2
            const hand1 = results.multiHandLandmarks[0];
            const hand2 = results.multiHandLandmarks[1];

            const p1 = hand1[0]; // Wrist
            const p2 = hand2[0]; // Wrist

            const dist = Math.sqrt(
                Math.pow(p1.x - p2.x, 2) +
                Math.pow(p1.y - p2.y, 2)
            );

            // Normalize: assume normal distance is around 0.3-0.4 screen width
            // Map 0.1 -> 0.5 scale, 0.8 -> 2.0 scale
            scale = 0.5 + (dist * 2.5);

        } else {
            // One hand: Openness
            const hand = results.multiHandLandmarks[0];
            const thumbTip = hand[4];
            const pinkyTip = hand[20];
            const wrist = hand[0];

            // Distance thumb to pinky
            const dist = Math.sqrt(
                Math.pow(thumbTip.x - pinkyTip.x, 2) +
                Math.pow(thumbTip.y - pinkyTip.y, 2)
            );

            // Normalize: Closed ~0.05, Open ~0.25
            // Map 0.05 -> 0.8 scale, 0.25 -> 1.5 scale
            scale = 0.8 + (dist * 4);
        }

        // Clamp scale
        scale = Math.max(0.5, Math.min(3.0, scale));

        this.onResults({
            scale: scale,
            landmarks: results.multiHandLandmarks
        });
    }
}
