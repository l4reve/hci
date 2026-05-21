import * as faceapi from 'face-api.js';

export type Emotion = 'joy' | 'sadness' | 'anger' | 'surprise' | 'fear' | 'natural';
// Define the 6 classes from your datasets [cite: 137, 147]
//const CLASS_LABELS: Emotion[] = ['anger', 'fear', 'joy', 'natural', 'sadness', 'surprise'];

// export function classifyEmotion(probabilities: Float32Array): Emotion {
//     let maxIdx = 0;
//     for (let i = 1; i < probabilities.length; i++) {
//         if (probabilities[i] > probabilities[maxIdx]) maxIdx = i;
//     }
//     return CLASS_LABELS[maxIdx];
// }
export function classifyEmotion(expressions: faceapi.FaceExpressions): Emotion {
    const dominant = expressions.asSortedArray()[0].expression;
    const map: Record<string, Emotion> = {
        happy: 'joy',
        sad: 'sadness',
        angry: 'anger',
        surprised: 'surprise',
        fearful: 'fear',
        disgust: 'natural',
        neutral: 'natural',
    };
    return map[dominant] ?? 'natural';
}