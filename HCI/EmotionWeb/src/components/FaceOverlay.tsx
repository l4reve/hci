import React from 'react';
import * as faceapi from 'face-api.js';
import { EMOTION_META } from '../constants/emotionMeta';
import { type Emotion } from '../utils/classifyEmotion';

interface Props {
    box: faceapi.Box | null;
    emotion: Emotion | null;
    videoElement: HTMLVideoElement | null;
}

export const FaceOverlay: React.FC<Props> = ({ box, emotion, videoElement }) => {
    if (!box || !emotion) return null;
    if (!videoElement || !videoElement.videoWidth || !videoElement.videoHeight) return null;

    const meta = EMOTION_META[emotion];
    const viewWidth = videoElement.clientWidth;
    const viewHeight = videoElement.clientHeight;
    const sourceWidth = videoElement.videoWidth;
    const sourceHeight = videoElement.videoHeight;

    // Match CSS object-fit: cover so detection coordinates map to what user sees.
    const scale = Math.max(viewWidth / sourceWidth, viewHeight / sourceHeight);
    const scaledWidth = sourceWidth * scale;
    const scaledHeight = sourceHeight * scale;
    const offsetX = (viewWidth - scaledWidth) / 2;
    const offsetY = (viewHeight - scaledHeight) / 2;
    const mappedX = box.x * scale + offsetX;
    const mappedY = box.y * scale + offsetY;
    const mappedWidth = box.width * scale;
    const mappedHeight = box.height * scale;

    return (
        <svg
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
            }}
        >
            <rect
                x={mappedX}
                y={mappedY}
                width={mappedWidth}
                height={mappedHeight}
                fill="none"
                stroke={meta.color}
                strokeWidth="4"
                style={{ transition: 'stroke 0.3s ease' }} // Smooth transition for neuro-inclusive design [cite: 69]
            />
            <text
                x={mappedX}
                y={mappedY - 10}
                fill={meta.color}
                fontSize="24"
                fontWeight="bold"
            >
                {meta.label}
            </text>
        </svg>
    );
};