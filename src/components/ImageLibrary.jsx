/* ImageLibrary.jsx */
import React from 'react';
import { EXPRESSIONS } from '../hooks/useImageStore';

const ImageLibrary = ({ images, onSave, onRemove, activeExpression }) => {
    return (
        <section className="section" id="image-library">
            <div className="section-header">
                <h2>🖼️ Your Expression Library</h2>
                <p className="section-description">Drag & drop images for each expression, or click to browse</p>
            </div>

            <div className="slots-grid">
                {EXPRESSIONS.map((expr) => (
                    <ExpressionSlot
                        key={expr.id}
                        expr={expr}
                        image={images[expr.id]}
                        onSave={(file) => onSave(expr.id, file)}
                        onRemove={() => onRemove(expr.id)}
                        isActive={activeExpression === expr.id}
                    />
                ))}
            </div>
        </section>
    );
};

const ExpressionSlot = ({ expr, image, onSave, onRemove, isActive }) => {
    const fileInputRef = React.useRef(null);
    const [isDragOver, setIsDragOver] = React.useState(false);

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            onSave(file);
        }
    };

    const handleClick = (e) => {
        // If clicking remove button, don't open file dialog
        if (e.target.closest('.slot-remove-btn')) return;
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            onSave(e.target.files[0]);
            e.target.value = ''; // reset
        }
    };

    const styleVarName = `--${expr.id}-bg`;

    return (
        <div
            className={`expression-slot ${isActive ? 'active-expression' : ''}`}
            data-expression={expr.id}
        >
            <div className="slot-header">
                <span className="slot-emoji">{expr.emoji}</span>
                <span>{expr.label}</span>
            </div>

            <div
                className={`slot-dropzone ${image ? '' : 'empty'} ${isDragOver ? 'drag-over' : ''}`}
                onClick={handleClick}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
                onDrop={handleDrop}
            >
                {image ? (
                    <>
                        <img className="slot-image" src={image} alt={expr.label} />
                        <button
                            className="slot-remove-btn"
                            title="Remove image"
                            onClick={(e) => { e.stopPropagation(); onRemove(); }}
                        >✕</button>
                    </>
                ) : (
                    <div className="slot-placeholder">
                        <div className="upload-icon">📁</div>
                        <p>Drop image<br />or click</p>
                    </div>
                )}
            </div>

            <input
                type="file"
                className="slot-file-input"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />
        </div>
    );
};

export default ImageLibrary;
