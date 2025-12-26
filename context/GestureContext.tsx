import React, { useState } from 'react';

export const GestureContext = React.createContext({
  isGestureMode: false,
  setIsGestureMode: (v: boolean) => {},
  gesture: 'NONE', // 'OPEN', 'CLOSED', 'NONE'
  setGesture: (v: string) => {},
  handPosition: { x: 0, y: 0 },
  setHandPosition: (v: { x: number; y: number }) => {},
});

export const GestureProvider = ({ children }: { children: React.ReactNode }) => {
  const [isGestureMode, setIsGestureMode] = useState(false);
  const [gesture, setGesture] = useState('NONE');
  const [handPosition, setHandPosition] = useState({ x: 0, y: 0 });

  return (
    <GestureContext.Provider value={{
      isGestureMode, setIsGestureMode,
      gesture, setGesture,
      handPosition, setHandPosition
    }}>
      {children}
    </GestureContext.Provider>
  );
};