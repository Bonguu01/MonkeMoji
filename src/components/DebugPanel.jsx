/* DebugPanel.jsx */
import React, { useState } from 'react';

const DebugPanel = ({ stats, fps }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { rawExpressions, handDetected, activeExpression } = stats;

    const allExprs = ['neutral', 'happy', 'angry', 'surprised', 'sad', 'disgusted', 'fearful', 'thinking'];

    return (
        <section className="section" id="debug-section">
            <button className="debug-toggle-btn" onClick={() => setIsOpen(!isOpen)}>
                <span>🔧 Debug Panel</span>
                <span className={`arrow ${isOpen ? 'open' : ''}`}>▼</span>
            </button>

            <div className={`debug-content ${isOpen ? '' : 'collapsed'}`}>
                <div className="debug-stats-row">
                    <div className="debug-stat">
                        <span className="debug-stat-label">FPS</span>
                        <span className="debug-stat-value">{fps}</span>
                    </div>
                    <div className="debug-stat">
                        <span className="debug-stat-label">Hand Detected</span>
                        <span className="debug-stat-value">{handDetected ? 'Yes ✋' : 'No'}</span>
                    </div>
                    <div className="debug-stat">
                        <span className="debug-stat-label">Active Expression</span>
                        <span className="debug-stat-value">{activeExpression}</span>
                    </div>
                </div>

                <h3 className="debug-subtitle">Expression Confidence</h3>
                <div id="expression-bars">
                    {allExprs.map(expr => {
                        let score = 0;
                        if (expr === 'thinking') {
                            score = (activeExpression === 'thinking') ? 0.95 : 0;
                        } else {
                            score = rawExpressions ? (rawExpressions[expr] || 0) : 0;
                        }
                        const pct = Math.round(score * 100);

                        return (
                            <div key={expr} className="expression-bar">
                                <span className="bar-label">{expr}</span>
                                <div className="bar-track">
                                    <div
                                        className={`bar-fill ${expr}`}
                                        style={{ width: `${pct}%` }}
                                    ></div>
                                </div>
                                <span className="bar-value">{pct}%</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default DebugPanel;
