/* ExpressionDisplay.jsx */
import React from 'react';
import { EXPRESSIONS } from '../hooks/useImageStore';

const ExpressionDisplay = ({ currentExpression, confidence, customImage }) => {
    const exprConfig = EXPRESSIONS.find(e => e.id === currentExpression) || EXPRESSIONS[0];
    const pct = Math.round(confidence * 100);

    return (
        <div className="card" id="expression-panel">
            <div className="card-header">
                <span className="card-icon">✨</span>
                <h2>Detected Expression</h2>
            </div>
            <div id="expression-display">
                <div id="expression-image-container" className={customImage ? 'has-image' : ''}>
                    {customImage ? (
                        <img
                            id="expression-image"
                            src={customImage}
                            alt={exprConfig.label}
                            className="visible"
                        />
                    ) : (
                        <span id="expression-emoji-fallback">{exprConfig.emoji}</span>
                    )}
                </div>

                <div id="expression-info">
                    <span
                        id="expression-label"
                        className={currentExpression}
                        style={{
                            color: `var(--${currentExpression}-color, var(--text))`
                        }}
                    >
                        {exprConfig.label} {exprConfig.emoji}
                    </span>
                    <span id="expression-confidence">
                        {confidence > 0 ? `${pct}% confidence` : '—'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ExpressionDisplay;
