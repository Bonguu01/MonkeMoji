/* App.jsx - Main Application */
import React, { useState, useEffect, useRef } from 'react';
import WebcamPanel from './components/WebcamPanel';
import ExpressionDisplay from './components/ExpressionDisplay';
import ImageLibrary from './components/ImageLibrary';
import DebugPanel from './components/DebugPanel';
import { useCamera } from './hooks/useCamera';
import { useFaceDetection } from './hooks/useFaceDetection';
import { useHandGesture } from './hooks/useHandGesture';
import { useImageStore } from './hooks/useImageStore';
import './index.css';

function App() {
    const { videoRef, isCameraActive, startCamera, stopCamera, error: camError } = useCamera();
    const { modelsLoaded, detectSingleFrame } = useFaceDetection(videoRef, isCameraActive);
    const { handModelLoaded, detectHand, isThinkingGesture } = useHandGesture(videoRef);
    const { images, saveImage, removeImage, resetAll } = useImageStore();

    // Application State
    const [isDetecting, setIsDetecting] = useState(false);
    const [currentExpr, setCurrentExpr] = useState('neutral');
    const [confidence, setConfidence] = useState(0);
    const [debugStats, setDebugStats] = useState({ rawExpressions: {}, handDetected: false, activeExpression: 'neutral' });
    const [fps, setFps] = useState(0);

    // Loop Refs
    const loopRef = useRef(null);
    const exprBufferRef = useRef([]);
    const lastTimeRef = useRef(0);

    // Toggle Handler
    const toggleDetection = () => {
        if (isDetecting) {
            setIsDetecting(false);
            stopCamera();
            if (loopRef.current) cancelAnimationFrame(loopRef.current);
        } else {
            startCamera().then(() => {
                setIsDetecting(true);
            });
        }
    };

    // Detection Loop
    useEffect(() => {
        if (!isDetecting || !modelsLoaded) return;

        // reset buffer
        exprBufferRef.current = [];

        const loop = async () => {
            const now = performance.now();

            // Calculate FPS
            if (lastTimeRef.current > 0) {
                const delta = now - lastTimeRef.current;
                setFps(Math.round(1000 / delta));
            }
            lastTimeRef.current = now;

            // 1. Detect Face
            const faceData = await detectSingleFrame();

            // 2. Detect Hand
            let isThinking = false;
            let handDetected = false;

            if (handModelLoaded) {
                const handResult = detectHand(now);
                if (handResult && handResult.landmarks.length > 0) {
                    handDetected = true;
                    if (faceData) {
                        isThinking = isThinkingGesture(handResult, faceData.box);
                    }
                }
            }

            // 3. Determine Final Expression
            let detectedExpr = 'neutral';
            let detectedConf = 0;

            if (faceData) {
                detectedExpr = faceData.expression;
                detectedConf = faceData.confidence;
            }

            if (isThinking) {
                detectedExpr = 'thinking';
                detectedConf = 0.95;
            }

            // 4. Debounce
            debounceExpression(detectedExpr, detectedConf);

            // 5. Update Debug Stats
            setDebugStats({
                rawExpressions: faceData ? faceData.rawExpressions : {},
                handDetected,
                activeExpression: detectedExpr
            });

            loopRef.current = requestAnimationFrame(loop);
        };

        loopRef.current = requestAnimationFrame(loop);

        return () => {
            if (loopRef.current) cancelAnimationFrame(loopRef.current);
        };
    }, [isDetecting, modelsLoaded, handModelLoaded]); // Dependencies for restarting loop

    const debounceExpression = (expr, conf) => {
        const BUFFER_SIZE = 2;
        const buffer = exprBufferRef.current;

        buffer.push(expr);
        if (buffer.length > BUFFER_SIZE) buffer.shift();

        const allSame = buffer.length >= BUFFER_SIZE && buffer.every(e => e === expr);

        if (allSame) {
            setCurrentExpr(expr);
            setConfidence(conf);
        } else if (expr === currentExpr) {
            setConfidence(conf); // update confidence even if stable
        }
    };

    // Initial Loading State
    if (!modelsLoaded) {
        return (
            <div id="loading-overlay" className="active">
                <div className="loading-content">
                    <div className="loading-monkey">🐵</div>
                    <div className="loading-spinner"></div>
                    <p id="loading-text">Loading MonkeMoji...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="app-container">
            <header id="app-header">
                <div className="header-content">
                    <h1 id="app-title"><span className="title-emoji">🐵</span> MonkeMoji</h1>
                    <p className="tagline">Your face, your emojis! Make expressions & see your custom reactions ✨</p>
                </div>
            </header>

            <main id="app-main">
                <section id="detection-area" className="section">
                    <div className="detection-grid">
                        <div className="control-side">
                            <WebcamPanel
                                videoRef={videoRef}
                                isCameraActive={isCameraActive}
                                onToggle={toggleDetection}
                                isDetecting={isDetecting}
                                modelsReady={modelsLoaded}
                                handDetectionReady={handModelLoaded}
                            />

                            <DebugPanel stats={debugStats} fps={fps} />
                        </div>

                        <ExpressionDisplay
                            currentExpression={currentExpr}
                            confidence={confidence}
                            customImage={images[currentExpr]}
                        />
                    </div>
                </section>

                <ImageLibrary
                    images={images}
                    onSave={saveImage}
                    onRemove={removeImage}
                    activeExpression={currentExpr}
                />

            </main>

            <footer id="app-footer">
                <button id="reset-all" className="btn btn-danger" onClick={() => {
                    if (confirm('Clear all images?')) resetAll();
                }}>
                    🗑️ Reset All Images
                </button>
                <p className="footer-text">MonkeMoji 🐵 — React Edition</p>
            </footer>
        </div>
    );
}

export default App;
