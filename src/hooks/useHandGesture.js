/* useHandGesture.js - Wraps MediaPipe HandLandmarker */
import { useState, useEffect, useRef } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const MEDIAPIPE_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task';

export function useHandGesture(videoRef) {
    const [handModelLoaded, setHandModelLoaded] = useState(false);
    const handLandmarkerRef = useRef(null);

    useEffect(() => {
        const loadHandModel = async () => {
            try {
                const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
                handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: HAND_MODEL,
                        delegate: 'GPU',
                    },
                    runningMode: 'VIDEO',
                    numHands: 1,
                });
                setHandModelLoaded(true);
            } catch (err) {
                console.error('Hand model load error:', err);
            }
        };
        loadHandModel();
    }, []);

    const detectHand = (timestamp) => {
        if (!handModelLoaded || !handLandmarkerRef.current || !videoRef.current) return null;

        try {
            const result = handLandmarkerRef.current.detectForVideo(videoRef.current, timestamp);
            return result;
        } catch (err) {
            return null;
        }
    };

    const isThinkingGesture = (handResult, faceBox) => {
        if (!handResult || !handResult.landmarks || handResult.landmarks.length === 0 || !faceBox) return false;

        const video = videoRef.current;
        if (!video) return false;

        const vw = video.videoWidth;
        const vh = video.videoHeight;

        // Normalize face box
        const faceCenterX = (faceBox.x + faceBox.width / 2) / vw;
        const mouthY = (faceBox.y + faceBox.height * 0.78) / vh;
        const threshold = (faceBox.width * 0.55) / vw;

        // Index finger tip is landmark 8
        const fingerTip = handResult.landmarks[0][8];
        if (!fingerTip) return false;

        const dx = fingerTip.x - faceCenterX;
        const dy = fingerTip.y - mouthY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance < threshold;
    };

    return { handModelLoaded, detectHand, isThinkingGesture };
}
