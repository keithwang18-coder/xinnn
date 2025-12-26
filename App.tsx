import React, { useState, useEffect, useRef, useContext } from 'react';
import { Canvas } from '@react-three/fiber';
import { Experience } from './components/Experience';
import { UI } from './components/UI';
import { GestureController } from './components/GestureController';
import { GestureProvider, GestureContext } from './context/GestureContext';
import { CONFIG } from './constants';

function AppContent() {
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState<'TREE' | 'EXPLODE'>('TREE');
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playlistIndex = useRef(0);
  const { gesture, isGestureMode, setIsGestureMode } = useContext(GestureContext);

  // Handle Gesture Mode Logic Switching
  useEffect(() => {
    if (!isGestureMode) return;
    
    if (gesture === 'CLOSED') {
      setMode('TREE');
    } else if (gesture === 'OPEN') {
      setMode('EXPLODE');
    }
  }, [gesture, isGestureMode]);

  useEffect(() => {
    const initialTrack = CONFIG.playlist && CONFIG.playlist.length > 0 ? CONFIG.playlist[0] : CONFIG.musicUrl;
    audioRef.current = new Audio(initialTrack);
    audioRef.current.loop = false;
    audioRef.current.volume = 0.4;
    
    const playNext = () => {
      if (CONFIG.playlist && CONFIG.playlist.length > 0) {
        playlistIndex.current = (playlistIndex.current + 1) % CONFIG.playlist.length;
        if (audioRef.current) {
            audioRef.current.src = CONFIG.playlist[playlistIndex.current];
            audioRef.current.play().catch(e => console.log("Audio autoplay failed", e));
        }
      } else {
         if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(e => console.log(e));
         }
      }
    };

    audioRef.current.addEventListener('ended', playNext);
    
    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', playNext);
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleEnter = () => {
    setStarted(true);
    // Optionally enable gesture mode by default or via a specific UI interaction if needed
    // setIsGestureMode(true); 
    if (audioRef.current && !muted) {
      audioRef.current.play().catch(e => console.log("Audio autoplay failed", e));
    }
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    
    if (muted) {
      audioRef.current.play();
      setMuted(false);
    } else {
      audioRef.current.pause();
      setMuted(true);
    }
  };

  const handleSceneClick = () => {
    if (!started) return;
    setMode(prev => prev === 'TREE' ? 'EXPLODE' : 'TREE');
  };

  return (
    <div className="relative w-full h-full bg-[#050103]" onClick={handleSceneClick}>
      <UI 
        started={started} 
        onEnter={handleEnter} 
        muted={muted} 
        onToggleAudio={toggleAudio}
        mode={mode}
      />
      
      <GestureController />

      <Canvas
        dpr={[1, 2]}
        gl={{ 
          antialias: false, 
          toneMapping: 3, 
          toneMappingExposure: 1.8 
        }}
      >
        <Experience mode={mode} />
      </Canvas>
    </div>
  );
}

export default function App() {
  return (
    <GestureProvider>
      <AppContent />
    </GestureProvider>
  );
}