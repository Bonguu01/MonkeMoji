/* WebcamPanel.jsx */
import React from 'react';

const WebcamPanel = ({ videoRef, isCameraActive, onToggle, isDetecting, modelsReady, handDetectionReady }) => {
    // Status logic
    let statusClass = 'status-off';
    let statusText = 'Off';

    if (isCameraActive && isDetecting) {
        statusClass = 'status-on';
        statusText = 'Live';
    } else if (isCameraActive) {
        statusText = 'Camera On';
    }

    // Button logic
    const isDisabled = !modelsReady;
    let btnText = 'Start Detection';
    let btnIcon = '▶';

    if (!modelsReady) {
        btnText = 'Loading Models...';
    } else if (isDetecting) {
        btnText = 'Stop Detection';
        btnIcon = '⏹';
    }

    return (
        <div className={`card ${isDetecting ? 'detecting' : ''}`} id="webcam-panel">
            <div className="card-header">
                <span className="card-icon">📷</span>
                <h2>Live Camera</h2>
                <span className={`status-badge ${statusClass}`}>{statusText}</span>
            </div>

            <div id="video-container">
                <video
                    ref={videoRef}
                    id="webcam"
                    autoPlay
                    playsInline
                    muted
                    className={isCameraActive ? 'active' : ''}
                />

                {!isCameraActive && (
                    <div id="video-placeholder">
                        <span className="placeholder-emoji">📸</span>
                        <p>Click below to start</p>
                    </div>
                )}
            </div>

            <button
                className="btn btn-primary"
                onClick={onToggle}
                disabled={isDisabled}
            >
                <span className="btn-icon">{btnIcon}</span>
                <span className="btn-text">{btnText}</span>
            </button>

            {!handDetectionReady && modelsReady && (
                <div className="warning-text" style={{ fontSize: '0.75rem', color: 'orange', textAlign: 'center', marginTop: '4px' }}>
                    Hand detection loading...
                </div>
            )}
        </div>
    );
};

export default WebcamPanel;
