import React, { useState, useEffect } from 'react';

const MESSAGES = [
  "哈哈，希望圣诞老人能满足你每天早起左手刘亦菲，右手孔孝真的幸福烦恼。",
  "虽然生活需要童话，不过平平淡淡才是真，幸福的瞬间可能是丁丁炒面的第一口，看见面包在烤箱里慢慢膨胀的过程，或许是每个不一样夕阳下不同的风景。",
  "希望美食和美景能永远带来平淡的幸福。更希望的是善良美好独立的姜老师继续对生活充满热爱。",
  "最大的愿望是你在赚到 Fuck u money 的路上不是那么曲折和漫长。哈哈，那一天就可以抱着姜老师的大腿去看 F1 了。",
  "生活很好，姜老师也很好，希望新疆以后也会变得更好，我们永远走在希望的道路上！"
];

const TypewriterText = ({ lines }: { lines: string[] }) => {
  const [currentLine, setCurrentLine] = useState(0);
  const [currentChar, setCurrentChar] = useState(0);

  useEffect(() => {
    if (currentLine >= lines.length) return;

    const lineText = lines[currentLine];
    
    if (currentChar < lineText.length) {
      // Slight randomization for natural typing feel
      const speed = 40 + Math.random() * 30;
      const timeout = setTimeout(() => {
        setCurrentChar(prev => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setCurrentLine(prev => prev + 1);
        setCurrentChar(0);
      }, 800); // Pause between paragraphs
      return () => clearTimeout(timeout);
    }
  }, [currentLine, currentChar, lines]);

  return (
    <div className="text-base md:text-lg leading-loose font-medium tracking-wide text-justify min-h-[300px] text-[#5D4037]">
      {lines.map((line, index) => {
        if (index > currentLine) return null;
        const isTyping = index === currentLine;
        const text = isTyping ? line.slice(0, currentChar) : line;
        return (
          <p key={index} className="mb-6 transition-all duration-300">
            {text}
            {isTyping && (
              <span className="inline-block w-[2px] h-[1em] bg-[#8B5E3C] ml-1 align-middle animate-pulse opacity-80" />
            )}
          </p>
        );
      })}
    </div>
  );
};

interface UIProps {
  started: boolean;
  onEnter: () => void;
  muted: boolean;
  onToggleAudio: () => void;
  mode: 'TREE' | 'EXPLODE';
}

export const UI: React.FC<UIProps> = ({ started, onEnter, muted, onToggleAudio, mode }) => {
  if (!started) {
    return (
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 transition-all duration-1000">
        <div 
          className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto no-scrollbar rounded-lg animate-[fade-in_0.7s_ease-out] transition-all duration-500"
          style={{
            background: 'linear-gradient(135deg, #FFFAF0 0%, #F5E6D3 100%)', 
            boxShadow: '0 40px 80px -20px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255,255,255,0.4) inset',
            border: '1px solid rgba(139, 94, 60, 0.1)'
          }}
        >
          {/* Paper Texture Overlay */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.5'/%3E%3C/svg%3E")`,
              backgroundSize: '150px 150px'
            }}
          />
          
          {/* --- Decorative Elements (Santa & Tree) --- */}
          <div className="absolute top-0 right-0 p-4 opacity-20 pointer-events-none">
             {/* Stylized Santa Icon */}
             <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="5" />
                <path d="M3 20v-2a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v2" />
                <path d="M12 13a4 4 0 0 0 4-4" /> {/* Beard hint */}
                <path d="M12 3l2-2 2 2" /> {/* Hat pompom hint */}
             </svg>
          </div>

          <div className="absolute bottom-0 left-0 p-4 opacity-15 pointer-events-none">
             {/* Stylized Christmas Tree Icon */}
             <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L4 12h5l-4 8h14l-4-8h5L12 2z" />
                <path d="M12 22v-3" />
             </svg>
          </div>

          {/* Card Content */}
          <div className="relative z-10 px-8 py-12 md:px-16 md:py-16 font-playfair">
            <div className="flex flex-col items-center mb-10">
              <div className="text-xs uppercase tracking-[0.4em] text-[#C62828]/80 mb-3 font-bold">Season's Greetings</div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-wide text-center text-[#5D4037] drop-shadow-sm mb-2">
                圣诞快乐，姜老师！
              </h2>
              <div className="w-16 h-1 bg-[#2E7D32]/30 rounded-full mt-4"></div>
            </div>
            
            {/* Typewriter Text Body */}
            <TypewriterText lines={MESSAGES} />
            
            <div className="mt-12 flex flex-col items-center space-y-6 opacity-90">
               <button 
                  onClick={onEnter}
                  className="group relative px-10 py-3 bg-transparent overflow-hidden rounded-full border border-[#8B5E3C]/40 text-[#5D4037] shadow-sm transition-all hover:bg-[#8B5E3C]/5 hover:border-[#8B5E3C] hover:shadow-md cursor-pointer"
                >
                  <span className="relative tracking-[0.2em] font-medium text-sm">ENTER EXPERIENCE</span>
                </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-40">
      {/* Audio Button */}
      <button 
        onClick={(e) => { e.stopPropagation(); onToggleAudio(); }}
        className="fixed top-6 right-6 pointer-events-auto p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-all border border-white/10 shadow-lg"
      >
        {muted ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
        )}
      </button>

      {/* Mode Indicator */}
      <div className="fixed bottom-8 left-0 right-0 text-center text-white/50 text-xs tracking-widest font-light mix-blend-overlay">
        CLICK ANYWHERE TO {mode === 'TREE' ? 'EXPLODE' : 'ASSEMBLE'}
        <div className="mt-2 text-[10px] opacity-70 normal-case">
          Gesture Mode: Pinch to Assemble • Open Hand to Explode & Rotate
        </div>
      </div>
    </div>
  );
};