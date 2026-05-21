import React from 'react';
import { EMOTION_META } from '../constants/emotionMeta';
import type { Emotion } from '../utils/classifyEmotion';

interface Props {
    emotion: Emotion | null;
}

export const EmotionCard: React.FC<Props> = ({ emotion }) => {
    // HCI Rule: No confusion on miss. Show a calm waiting state.
    if (!emotion) {
        return (
            <div style={{
                padding: '2rem',
                borderRadius: '16px',
                backgroundColor: '#222',
                color: '#888',
                textAlign: 'center',
                transition: 'all 0.3s ease',
            }}>
                <h2 style={{ margin: 0, fontWeight: 'normal' }}>Waiting for face...</h2>
            </div>
        );
    }

    const meta = EMOTION_META[emotion];

    return (
        <div style={{
            padding: '2rem',
            borderRadius: '16px',
            // Using the emotion color with low opacity for a soft background
            backgroundColor: `${meta.color}22`,
            border: `2px solid ${meta.color}`,
            color: '#FFF',
            textAlign: 'center',
            transition: 'all 0.3s ease', // HCI Rule: Smooth color transitions, no sudden flashes
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem'
        }}>
            {/* HCI Rule: Big, simple feedback with label + emoji together */}
            <h1 style={{ fontSize: '3rem', margin: 0 }}>{meta.label}</h1>
            <p style={{ fontSize: '1.25rem', margin: 0, opacity: 0.9 }}>{meta.description}</p>
        </div>
    );
};