import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { classifyEmotion, type Emotion } from '../utils/classifyEmotion';
import { useSessionTracking } from './useSessionTracking';

export function useFaceDetection() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [emotion, setEmotion] = useState<Emotion | null>(null);
    const [faceBox, setFaceBox] = useState<faceapi.Box | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const targetEmotion = (localStorage.getItem('emotionweb.targetEmotion') as Emotion) ?? 'joy';
    const childId = localStorage.getItem('emotionweb.childId') ?? '';
    const backendEnabled = Boolean(childId);
    const { recordAttempt } = useSessionTracking({
        enabled: backendEnabled,
        startInput: {
            childId,
            targetEmotion,
            deviceInfo: navigator.userAgent,
            appVersion: 'web-1.0',
            hintsEnabled: true,
        },
        targetEmotion,
    });

    useEffect(() => {
        const loadModelsAndStart = async () => {
            try {
                // Models are loaded from CDN for the first time [cite: 6, 27]
                const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
                ]);

                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'user' }
                });

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setIsReady(true);
                }
            } catch (err) {
                setError('Camera or model loading failed');
                console.error(err);
            }
        };

        loadModelsAndStart();
    }, []);

    useEffect(() => {
        let animationId: number;

        const detect = async () => {
            if (videoRef.current && isReady && videoRef.current.readyState === 4) { // Check if video is playing
                const detection = await faceapi
                    .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
                    .withFaceExpressions();

                if (detection) {
                    setFaceBox(detection.detection.box);
                    const predictedEmotion = classifyEmotion(detection.expressions);
                    const confidence = detection.expressions.asSortedArray()[0]?.probability ?? 0;
                    setEmotion(predictedEmotion);
                    void recordAttempt({
                        predictedEmotion,
                        confidence,
                        durationMs: 1000,
                    });
                } else {
                    setFaceBox(null);
                    setEmotion(null);
                }
            }
            animationId = requestAnimationFrame(detect);
        };

        if (isReady) detect();
        return () => cancelAnimationFrame(animationId);
    }, [isReady]);

    return { videoRef, emotion, faceBox, isReady, error };
}

// import { useEffect, useRef, useState } from 'react';
// import * as faceapi from 'face-api.js';
// import * as tf from '@tensorflow/tfjs'; // Import TensorFlow.js 
// import { classifyEmotion, type Emotion } from '../utils/classifyEmotion';

// export function useFaceDetection() {
//     const videoRef = useRef<HTMLVideoElement>(null);
//     const [emotion, setEmotion] = useState<Emotion | null>(null);
//     const [faceBox, setFaceBox] = useState<faceapi.Box | null>(null);
//     const [isReady, setIsReady] = useState(false);
//     const [error, setError] = useState<string | null>(null);

//     // State to hold your custom trained model 
//     const [customModel, setCustomModel] = useState<tf.LayersModel | null>(null);

//     useEffect(() => {
//         const loadResources = async () => {
//             try {
//                 // 1. Load face-api.js models for detection only 
//                 const FACEAPI_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
//                 await faceapi.nets.tinyFaceDetector.loadFromUri(FACEAPI_URL);

//                 // 2. Load your custom TFJS model from the public folder [cite: 67, 72]
//                 const model = await tf.loadLayersModel('/models/emotion_model_tfjs/model.json');
//                 setCustomModel(model);

//                 const stream = await navigator.mediaDevices.getUserMedia({
//                     video: { facingMode: 'user' }
//                 });

//                 if (videoRef.current) {
//                     videoRef.current.srcObject = stream;
//                     setIsReady(true);
//                 }
//             } catch (err) {
//                 setError('Failed to load camera or AI models');
//                 console.error(err);
//             }
//         };

//         loadResources();
//     }, []);

//     useEffect(() => {
//         let animationId: number;

//         const detect = async () => {
//             if (videoRef.current && isReady && videoRef.current.readyState === 4 && customModel) {
//                 // STAGE 1: Detect face bounding box 
//                 const detection = await faceapi.detectSingleFace(
//                     videoRef.current,
//                     new faceapi.TinyFaceDetectorOptions()
//                 );

//                 if (detection) {
//                     const box = detection.box;
//                     setFaceBox(box);

//                     // STAGE 2: Custom Emotion Inference [cite: 67, 68]
//                     const probabilities = await runCustomInference(videoRef.current, box);
//                     if (probabilities) {
//                         setEmotion(classifyEmotion(probabilities));
//                     }
//                 } else {
//                     setFaceBox(null);
//                     setEmotion(null);
//                 }
//             }
//             animationId = requestAnimationFrame(detect);
//         };

//         // Helper to process the face and run the custom model 
//         const runCustomInference = async (video: HTMLVideoElement, box: faceapi.Box) => {
//             return tf.tidy(() => {
//                 // Convert video frame to tensor
//                 const img = tf.browser.fromPixels(video);

//                 // Crop the face based on the detection box
//                 const face = tf.image.cropAndResize(
//                     img.expandDims(0) as tf.Tensor4D,
//                     [[
//                         box.y / img.shape[0],
//                         box.x / img.shape[1],
//                         (box.y + box.height) / img.shape[0],
//                         (box.x + box.width) / img.shape[1]
//                     ]],
//                     [0],
//                     [224, 224] // Input size matching MobileNetV2 
//                 );

//                 // Pre-processing: Normalize to [0, 1] 
//                 const normalized = face.div(255.0);

//                 // Predict probabilities for the 6 classes 
//                 const prediction = customModel.predict(normalized) as tf.Tensor;
//                 return prediction.dataSync() as Float32Array;
//             });
//         };

//         if (isReady) detect();
//         return () => cancelAnimationFrame(animationId);
//     }, [isReady, customModel]);

//     return { videoRef, emotion, faceBox, isReady, error };
// }