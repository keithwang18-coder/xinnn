import React, { useEffect, useRef, useState, useContext } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { GestureContext } from '../context/GestureContext';

export const GestureController = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { setGesture, setHandPosition, isGestureMode, setIsGestureMode } = useContext(GestureContext);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
        );
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setModelLoaded(true);
      } catch (error) {
        console.error("Error loading MediaPipe:", error);
      }
    };

    if (isGestureMode) {
      loadModel();
    }

    return () => {
      // Clean up if needed
    };
  }, [isGestureMode]);

  useEffect(() => {
    if (isGestureMode && modelLoaded) {
      const startVideo = async () => {
        try {
          const s = await navigator.mediaDevices.getUserMedia({ video: true });
          setStream(s);
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play();
            videoRef.current.onloadeddata = predictWebcam;
          }
        } catch (err) {
          console.error("Error accessing webcam:", err);
          setIsGestureMode(false);
          alert("Camera access denied. Please allow camera permission to use Gesture Mode.");
        }
      };
      startVideo();
    } else {
      // Stop video if mode disabled
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
  }, [isGestureMode, modelLoaded]);

  const predictWebcam = () => {
    if (!handLandmarkerRef.current || !videoRef.current) return;
    
    const startTimeMs = performance.now();
    const results = handLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];
      
      // 8 = Index Finger Tip, 4 = Thumb Tip, 0 = Wrist
      const indexTip = landmarks[8];
      const thumbTip = landmarks[4];
      
      // Calculate pinch distance (normalized 0-1 coords)
      const distance = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
      
      // Logic for Closed vs Open
      const IS_PINCH = distance < 0.1; 

      // Update context
      setGesture(IS_PINCH ? 'CLOSED' : 'OPEN');
      
      // Update cursor position (Mirror X)
      setHandPosition({
        x: 1 - indexTip.x, // Mirror logic
        y: indexTip.y
      });

    } else {
      setGesture('NONE');
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  if (!isGestureMode) return null;

  return (
    <>
      {/* Camera Preview */}
      <div className="fixed bottom-4 right-4 w-48 h-36 bg-black/50 rounded-lg overflow-hidden border border-pink-500/30 shadow-lg z-50">
         {!modelLoaded && <div className="absolute inset-0 flex items-center justify-center text-white text-xs">Loading AI...</div>}
         <video 
           ref={videoRef} 
           className="w-full h-full object-cover transform -scale-x-100" 
           playsInline 
           muted
         />
      </div>

      {/* Custom Cursor */}
      <CursorOverlay />
    </>
  );
};

const CursorOverlay = () => {
   const { handPosition, gesture } = useContext(GestureContext);
   
   if (gesture === 'NONE') return null;

   return (
     <div 
       className="fixed w-8 h-8 pointer-events-none z-[100] transition-transform duration-100 ease-out"
       style={{
         left: `${handPosition.x * 100}%`,
         top: `${handPosition.y * 100}%`,
         transform: 'translate(-50%, -50%)'
       }}
     >
        <div className={`w-full h-full rounded-full border-2 ${gesture === 'CLOSED' ? 'bg-pink-500 border-white scale-75' : 'bg-transparent border-pink-400 scale-100'} transition-all duration-200 shadow-[0_0_15px_rgba(255,105,180,0.8)]`}></div>
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-white/80 text-[10px] tracking-widest whitespace-nowrap">
          {gesture === 'CLOSED' ? 'ASSEMBLE' : 'EXPLODE'}
        </div>
     </div>
   );
};