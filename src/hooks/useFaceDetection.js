/* useFaceDetection.js - Wraps face-api.js logic */
import { useState, useEffect, useRef } from 'react';
import * as faceapi from '@vladmandic/face-api';

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1/model/';

// Mapping from face-api expressions to our app's 4 core expressions
const FACE_EXPR_MAP = {
    neutral: 'neutral',
    happy: 'happy',
    angry: 'angry',
    surprised: 'surprised',
};

export function useFaceDetection(videoRef, isCameraActive) {
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [currentExpression, setCurrentExpression] = useState('neutral');
    const [confidence, setConfidence] = useState(0);
    // We use a ref for raw scores to avoid re-rendering layout 60fps, 
    // but expoose them via a getter or occasional state sync if needed for debug panel.
    // For this app, we'll sync full state for debug panel since it's a key feature.
    const [expressionsScore, setExpressionsScore] = useState({});
    const [faceDetected, setFaceDetected] = useState(false);

    const detectionLoopRef = useRef(null);
    const expressionBuffer = useRef([]);

    // Load Models
    useEffect(() => {
        const loadModels = async () => {
            try {
                await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
                await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
                setModelsLoaded(true);
            } catch (err) {
                console.error('Face models failed to load', err);
            }
        };
        loadModels();
    }, []);

    // Detection Loop
    useEffect(() => {
        if (!modelsLoaded || !isCameraActive || !videoRef.current) return;

        const detect = async () => {
            if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

            const result = await faceapi
                .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.3 }))
                .withFaceExpressions();

            if (result) {
                setFaceDetected(true);
                const expressions = result.expressions;
                setExpressionsScore(expressions);

                // Find dominant expression
                let bestExpr = 'neutral';
                let bestScore = 0;
                for (const [apiName, ourName] of Object.entries(FACE_EXPR_MAP)) {
                    const score = expressions[apiName] || 0;
                    if (score > bestScore) {
                        bestScore = score;
                        bestExpr = ourName;
                    }
                }

                // Return raw result + bounding box for hand correlation
                return { expression: bestExpr, confidence: bestScore, box: result.detection.box, expressions };
            } else {
                setFaceDetected(false);
                setExpressionsScore({});
                return null;
            }
        };

        // We expose a single runDetection function or loop?
        // In React, it's better if the parent component orchestrates the loop 
        // to coordinate face + hand. So we'll expose a 'detect' function 
        // rather than running a loop internally here.
        // However, to keep this hook encapsulated, let's export a runSingleDetection function.

    }, [modelsLoaded, isCameraActive]);

    const detectSingleFrame = async () => {
        if (!modelsLoaded || !videoRef.current || videoRef.current.paused) return null;

        const result = await faceapi
            .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.3 }))
            .withFaceExpressions();

        if (result) {
            const expressions = result.expressions;
            // Map to our expressions
            let bestExpr = 'neutral';
            let bestScore = 0;
            for (const [apiName, ourName] of Object.entries(FACE_EXPR_MAP)) {
                const score = expressions[apiName] || 0;
                if (score > bestScore) {
                    bestScore = score;
                    bestExpr = ourName;
                }
            }
            return {
                expression: bestExpr,
                confidence: bestScore,
                box: result.detection.box,
                rawExpressions: expressions
            };
        }
        return null;
    };

    return { modelsLoaded, detectSingleFrame };
}
