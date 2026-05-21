import React from 'react';
import { useFaceDetection } from '../utils/useFaceDetection';
import { FaceOverlay } from '../components/FaceOverlay';
import { EmotionCard } from '../components/EmotionCard'; // Ensure this matches your web layout

export const FacePage: React.FC = () => {
    const { videoRef, emotion, faceBox, isReady, error } = useFaceDetection();

    if (error) return <div className="error-screen">{error}</div>;

    return (
        <div className="face-page-container" style={{
            position: 'relative',
            height: '100vh',
            backgroundColor: '#111', // Dark theme for neuro-inclusive design [cite: 26]
            display: 'flex',
            flexDirection: 'column'
        }}>
            <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {isReady && <FaceOverlay box={faceBox} emotion={emotion} videoElement={videoRef.current} />}

                {/* State for "no face detected" to avoid confusion [cite: 72] */}
                {!faceBox && isReady && (
                    <div className="status-overlay">Looking for your face... 🔍</div>
                )}
            </div>

            <div style={{ padding: '20px', backgroundColor: '#000' }}>
                {/* HCI Rule: Big, simple feedback with label + emoji [cite: 68, 71] */}
                <EmotionCard emotion={emotion} />
            </div>
        </div>
    );
};