import { useState, useEffect } from 'react';
import neutralDefault from '../assets/sad monkey_resized_resized.png';
import thinkingDefault from '../assets/thinking monkey_resized_resized.png';
import happyDefault from '../assets/smiling monkey_resized_resized.jpeg';
import angryDefault from '../assets/angry monkey_resized_resized.png';
import surprisedDefault from '../assets/surprised monkey_resized.jpeg';

const STORAGE_KEY = 'monkemoji_images';
const MAX_IMAGE_SIZE = 3 * 1024 * 1024; // 3MB

const DEFAULTS = {
    neutral: neutralDefault,
    thinking: thinkingDefault,
    happy: happyDefault,
    angry: angryDefault,
    surprised: surprisedDefault
};

export const EXPRESSIONS = [
    { id: 'neutral', label: 'Neutral', emoji: '😐' },
    { id: 'thinking', label: 'Thinking', emoji: '🤔' },
    { id: 'happy', label: 'Happy', emoji: '😊' },
    { id: 'angry', label: 'Angry', emoji: '😠' },
    { id: 'surprised', label: 'Surprised', emoji: '😲' },
];

export function useImageStore() {
    const [overrides, setOverrides] = useState({});

    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                setOverrides(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Failed to load images', e);
        }
    }, []);

    const images = { ...DEFAULTS, ...overrides };

    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                setImages(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Failed to load images', e);
        }
    }, []);

    const saveImage = (expressionId, file) => {
        return new Promise((resolve, reject) => {
            if (file.size > MAX_IMAGE_SIZE) {
                reject(new Error(`Image too large (max ${MAX_IMAGE_SIZE / 1024 / 1024}MB)`));
                return;
            }

            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result;
                setOverrides(prev => {
                    const next = { ...prev, [expressionId]: dataUrl };
                    try {
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                    } catch (err) {
                        reject(new Error('Storage full! Try smaller images.'));
                        return prev;
                    }
                    return next;
                });
                resolve();
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (expressionId) => {
        setOverrides(prev => {
            const next = { ...prev };
            delete next[expressionId];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            return next;
        });
    };

    const resetAll = () => {
        setOverrides({});
        localStorage.removeItem(STORAGE_KEY);
    };

    return { images, saveImage, removeImage, resetAll };
}
