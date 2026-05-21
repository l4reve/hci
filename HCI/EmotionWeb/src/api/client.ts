import type { Emotion } from '../utils/classifyEmotion';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

type Tokens = { accessToken: string; refreshToken: string };

function getTokens(): Tokens | null {
    const raw = localStorage.getItem('emotionweb.tokens');
    if (!raw) return null;
    try {
        return JSON.parse(raw) as Tokens;
    } catch {
        return null;
    }
}

function setTokens(tokens: Tokens) {
    localStorage.setItem('emotionweb.tokens', JSON.stringify(tokens));
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const tokens = getTokens();
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...(tokens?.accessToken ? { Authorization: `Bearer ${tokens.accessToken}` } : {}),
            ...(init?.headers ?? {}),
        },
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed: ${response.status}`);
    }
    return response.json() as Promise<T>;
}

export async function login(email: string, password: string) {
    const tokens = await request<Tokens>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    setTokens(tokens);
    return tokens;
}

export type StartSessionInput = {
    childId: string;
    targetEmotion: Emotion;
    deviceInfo?: string;
    appVersion?: string;
    hintsEnabled?: boolean;
};

export async function startSession(input: StartSessionInput) {
    return request<{ id: string }>('/sessions/start', {
        method: 'POST',
        body: JSON.stringify(input),
    });
}

export type AttemptInput = {
    targetEmotion: Emotion;
    predictedEmotion: Emotion;
    confidence: number;
    durationMs: number;
    hintUsed?: boolean;
};

export async function submitAttempt(sessionId: string, input: AttemptInput) {
    return request(`/sessions/${sessionId}/attempt`, {
        method: 'POST',
        body: JSON.stringify(input),
    });
}

export async function endSession(sessionId: string) {
    return request(`/sessions/${sessionId}/end`, {
        method: 'POST',
    });
}
