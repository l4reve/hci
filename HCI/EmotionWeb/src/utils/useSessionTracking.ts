import { useEffect, useRef } from 'react';
import { endSession, startSession, submitAttempt, type StartSessionInput } from '../api/client';
import type { Emotion } from './classifyEmotion';

type AttemptEvent = {
    predictedEmotion: Emotion;
    confidence: number;
    durationMs: number;
};

export function useSessionTracking(config: {
    enabled: boolean;
    startInput: StartSessionInput;
    targetEmotion: Emotion;
}) {
    const sessionIdRef = useRef<string | null>(null);
    const lastSentAtRef = useRef<number>(0);

    useEffect(() => {
        if (!config.enabled) return;
        let mounted = true;
        (async () => {
            try {
                const session = await startSession(config.startInput);
                if (mounted) {
                    sessionIdRef.current = session.id;
                }
            } catch {
                // Keep webcam flow uninterrupted if backend is unavailable.
                sessionIdRef.current = null;
            }
        })();

        return () => {
            mounted = false;
            const sessionId = sessionIdRef.current;
            sessionIdRef.current = null;
            if (sessionId) {
                void endSession(sessionId).catch(() => undefined);
            }
        };
    }, [config.enabled, config.startInput]);

    const recordAttempt = async (event: AttemptEvent) => {
        const now = Date.now();
        if (now - lastSentAtRef.current < 1000) return;
        lastSentAtRef.current = now;
        const sessionId = sessionIdRef.current;
        if (!sessionId) return;

        await submitAttempt(sessionId, {
            targetEmotion: config.targetEmotion,
            predictedEmotion: event.predictedEmotion,
            confidence: event.confidence,
            durationMs: event.durationMs,
            hintUsed: false,
        }).catch(() => undefined);
    };

    return { recordAttempt };
}
