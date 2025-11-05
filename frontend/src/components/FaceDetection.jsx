import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

export default function FaceDetection({ onMoodDetected }) {
  const videoRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('Initializing...');

  const MODEL_URL = '/models';

  useEffect(() => {
    const init = async () => {
      try {
        setStatus('Loading AI models...');
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        setStatus('Models loaded');

        setStatus('Starting webcam...');
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user' }, 
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setStatus('Ready to detect');
        }
      } catch (err) {
        setError(err.message || 'Failed to initialize');
        setStatus('Error');
      }
    };

    init();

    return () => {
      const tracks = videoRef.current?.srcObject?.getTracks() || [];
      tracks.forEach(t => t.stop());
    };
  }, []);

  const detectMood = async () => {
    if (!videoRef.current || !modelsLoaded || isDetecting) return;

    setIsDetecting(true);
    setStatus('Analyzing...');

    try {
      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions({ 
          inputSize: 224, 
          scoreThreshold: 0.5 
        }))
        .withFaceExpressions();

      if (!detections?.length) {
        setStatus('No face detected');
        setIsDetecting(false);
        return;
      }

      const exprs = detections[0].expressions;
      let top = { name: '', prob: 0 };
      for (const k of Object.keys(exprs)) {
        if (exprs[k] > top.prob) {
          top = { name: k, prob: exprs[k] };
        }
      }

      if (top.name && top.prob >= 0.4) {
        setStatus(`Detected: ${top.name}`);
        onMoodDetected?.(top.name);
      } else {
        setStatus('Mood unclear, try again');
      }
    } catch (err) {
      setStatus('Detection error');
    } finally {
      setIsDetecting(false);
    }
  };

  return (
    <div>
      <div style={{
        position: 'relative',
        borderRadius: '12px',
        overflow: 'hidden',
        background: '#000',
        marginBottom: '1rem'
      }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: '100%',
            height: 'auto',
            display: 'block'
          }}
        />
        {error && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.8)',
            color: '#fff',
            padding: '1rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Status */}
      <div style={{
        padding: '0.75rem',
        background: '#f7fafc',
        borderRadius: '8px',
        marginBottom: '1rem',
        textAlign: 'center',
        fontSize: '0.875rem',
        color: '#4a5568',
        fontWeight: '500'
      }}>
        {status}
      </div>

      {/* Detect Button */}
      <button
        onClick={detectMood}
        disabled={!modelsLoaded || isDetecting}
        style={{
          width: '100%',
          padding: '0.875rem 1.5rem',
          fontSize: '1rem',
          fontWeight: '600',
          color: '#fff',
          background: modelsLoaded && !isDetecting 
            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : '#cbd5e0',
          border: 'none',
          borderRadius: '8px',
          cursor: modelsLoaded && !isDetecting ? 'pointer' : 'not-allowed',
          transition: 'all 0.3s ease'
        }}
      >
        {isDetecting ? 'Detecting...' : '🎭 Detect My Mood'}
      </button>
    </div>
  );
}
