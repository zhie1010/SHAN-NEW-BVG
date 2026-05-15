/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useCallback, useRef, memo, useMemo } from "react";
import { Crown, Flame, User, Headphones, Gamepad2 } from "lucide-react";

type Particle = {
  id: number;
  x: number;
  y: number;
  team: "G" | "B";
};

type BurstParticle = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
};

// Procedural organic crowd silhouette using CSS shapes to simulate cheering fans
const ProceduralCrowd = memo(() => {
  const crowd = useMemo(() => {
    return Array.from({ length: 60 }).map((_, i) => {
      const hasLeftArm = Math.random() > 0.3;
      const hasRightArm = Math.random() > 0.3;
      const isJumping = Math.random() > 0.6;
      
      const jumpDuration = 0.4 + Math.random() * 0.8;
      const jumpDelay = Math.random() * -2; // negative delay to start immediately out of sync
      const jumpHeight = isJumping ? -(15 + Math.random() * 20) : -(2 + Math.random() * 8); 
      
      const leftArmDur = 0.3 + Math.random() * 0.6;
      const rightArmDur = 0.3 + Math.random() * 0.6;
      const leftArmDelay = Math.random() * -2;
      const rightArmDelay = Math.random() * -2;

      return {
        id: i,
        left: `${(i / 59) * 100}%`,
        width: 30 + Math.random() * 30, // 30-60px
        height: 50 + Math.random() * 60, // 50-110px
        headSize: 20 + Math.random() * 15,
        armHeight: 30 + Math.random() * 30,
        hasLeftArm,
        hasRightArm,
        jumpDuration,
        jumpDelay,
        jumpHeight,
        leftArmDur,
        rightArmDur,
        leftArmDelay,
        rightArmDelay
      };
    });
  }, []);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none z-20 flex items-end overflow-hidden mix-blend-normal opacity-90">
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050505] to-transparent z-10" />
      {crowd.map((p) => (
        <div key={p.id} className="absolute bottom-0 z-0" style={{
          left: p.left,
          width: p.width,
          height: p.height,
          marginLeft: -(p.width / 2),
        }}>
           <div className="absolute bottom-0 w-full bg-[#050505]" style={{
             height: '100%',
             borderTopLeftRadius: '100px',
             borderTopRightRadius: '100px',
             animation: `crowd-jump ${p.jumpDuration}s ease-in-out ${p.jumpDelay}s infinite alternate`,
             '--jump-height': `${p.jumpHeight}px`
           } as any}>
             <div className="absolute bg-[#050505] rounded-full" style={{
               width: p.headSize,
               height: p.headSize,
               top: -p.headSize + 4,
               left: '50%',
               transform: 'translateX(-50%)'
             }} />
             {p.hasLeftArm && <div className="absolute bg-[#050505] rounded-full origin-bottom" style={{ 
               width: p.headSize*0.4, 
               height: p.armHeight, 
               top: -(p.armHeight*0.8), 
               left: -2, 
               animation: `arm-wave-left ${p.leftArmDur}s ease-in-out ${p.leftArmDelay}s infinite alternate` 
             }} />}
             {p.hasRightArm && <div className="absolute bg-[#050505] rounded-full origin-bottom" style={{ 
               width: p.headSize*0.4, 
               height: p.armHeight, 
               top: -(p.armHeight*0.8), 
               right: -2, 
               animation: `arm-wave-right ${p.rightArmDur}s ease-in-out ${p.rightArmDelay}s infinite alternate` 
             }} />}
           </div>
        </div>
      ))}
    </div>
  );
});
ProceduralCrowd.displayName = "ProceduralCrowd";

export default function App() {
  const [scoreG, setScoreG] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [burstParticles, setBurstParticles] = useState<BurstParticle[]>([]);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const prevScoreDiffRef = useRef(0);

  // Timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `00:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleInteraction = useCallback((e: React.MouseEvent | React.TouchEvent, team: "G" | "B") => {
    e.preventDefault(); // Prevent double firing on touch devices

    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    if (team === "G") {
      setScoreG((s) => s + 1);
      setRecoil(5); // pronounced recoil
    } else {
      setScoreB((s) => s + 1);
      setRecoil(-5); // pronounced recoil
    }

    const newParticle: Particle = {
      id: Date.now() + Math.random(),
      x: clientX,
      y: clientY,
      team,
    };

    setParticles((prev) => [...prev, newParticle]);

    // Clean up particle after animation
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== newParticle.id));
    }, 800);
  }, []);

  // Calculate divider position based on score difference.
  // 1 click = 0.2% movement to make it last longer.
  const scoreDiff = scoreG - scoreB;
  const rawPosition = 50 + scoreDiff * 0.2;
  // Clamp between 5% and 95% so neither side completely disappears during play
  const dividerPosition = Math.max(5, Math.min(95, rawPosition));
  const [recoil, setRecoil] = useState(0);

  useEffect(() => {
    if (recoil !== 0) {
      const timer = setTimeout(() => setRecoil(0), 100);
      return () => clearTimeout(timer);
    }
  }, [recoil]);

  useEffect(() => {
    const prevDiff = prevScoreDiffRef.current;
    
    // Check if we crossed a 10-point difference threshold
    if (Math.abs(scoreDiff) >= 10 && Math.floor(Math.abs(scoreDiff) / 10) > Math.floor(Math.abs(prevDiff) / 10)) {
      const team = scoreDiff > 0 ? "G" : "B";
      const burstCount = 60;
      const newBurst: BurstParticle[] = [];
      const color = team === "G" ? "rgb(236,72,153)" : "rgb(6,182,212)";
      
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const startX = vw * (dividerPosition / 100);
      
      for (let i = 0; i < burstCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 20 + 15;
        newBurst.push({
          id: Date.now() + Math.random(),
          x: startX,
          y: vh / 2 + (Math.random() * 400 - 200), // Randomize along the divider
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
        });
      }
      
      setBurstParticles((prev) => [...prev, ...newBurst]);
      
      setTimeout(() => {
        const idsToRemove = new Set(newBurst.map(p => p.id));
        setBurstParticles((prev) => prev.filter(p => !idsToRemove.has(p.id)));
      }, 1500);
    }
    
    prevScoreDiffRef.current = scoreDiff;
  }, [scoreDiff, dividerPosition]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black font-sans select-none touch-none">
      <style>{`
        @keyframes custom-float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-15px) scale(1.02); }
        }
        .animate-float {
          animation: custom-float 4s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: custom-float 4s ease-in-out 2s infinite;
        }
        @keyframes crowd-jump {
          from { transform: translateY(0px); }
          to { transform: translateY(var(--jump-height, -15px)); }
        }
        @keyframes arm-wave-left {
          from { transform: rotate(-10deg); }
          to { transform: rotate(-80deg); }
        }
        @keyframes arm-wave-right {
          from { transform: rotate(10deg); }
          to { transform: rotate(80deg); }
        }
      `}</style>
      
      {/* Background grids / noise (HD effect) */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, transparent 0%, black 100%), linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent)', backgroundSize: '50px 50px' }} />

      {/* Main Splits */}
      <div className="absolute inset-0 flex">
        {/* TEAM GIRL SIDE */}
        <motion.div
          className="relative h-full flex flex-col justify-center items-center cursor-pointer overflow-hidden z-10"
          animate={{ width: `calc(${dividerPosition}% + ${recoil}px)` }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          onMouseDown={(e) => handleInteraction(e, "G")}
          onTouchStart={(e) => handleInteraction(e, "G")}
        >
          {/* Animated Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-900 via-pink-700 to-purple-900 opacity-80" />
          <motion.div 
            className="absolute inset-0 bg-pink-500 opacity-0 mix-blend-overlay"
            animate={{ opacity: scoreDiff > 10 ? 0.3 : 0 }}
            transition={{ duration: 0.5 }}
          />

          {/* Background Stadium Banner Silhouette */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-15 overflow-hidden">
            <h1 className="text-[15rem] sm:text-[25rem] font-black text-transparent whitespace-nowrap"
                style={{ WebkitTextStroke: '6px #fbcfe8', transform: 'rotate(-10deg) scale(1.2)' }}>
              TEAM G
            </h1>
          </div>

          {/* Character Avatar Composite Silhouette */}
          <motion.div 
            className="relative z-20 flex flex-col items-center justify-center pointer-events-none animate-float"
            animate={{ 
              scale: recoil > 0 ? 1.15 : (scoreDiff > 0 ? 1.05 : 1),
            }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            <div className="absolute inset-0 bg-pink-500 blur-[80px] rounded-full opacity-30" />
            <div className="relative flex justify-center items-center w-56 h-56 sm:w-80 sm:h-80">
               {/* 
                 Ensure you upload the provided girl image to 'public/girl.png' 
                 in your project file explorer for this to display correctly.
               */}
               <img 
                 src="/girl.png" 
                 alt="Girl Team" 
                 className="w-full h-full object-contain filter drop-shadow-[0_0_25px_rgba(236,72,153,0.8)]" 
                 onError={(e) => {
                   e.currentTarget.style.display = 'none';
                   e.currentTarget.parentElement?.querySelector('.fallback-icon')?.classList.remove('hidden');
                 }}
               />
               <div className="fallback-icon hidden flex flex-col justify-center items-center w-full h-full text-pink-300/50 border-2 border-dashed border-pink-500/50 rounded-2xl">
                 <span className="text-sm text-center font-bold px-4">Upload girl.png to /public folder</span>
               </div>
            </div>
            <h2 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-t from-pink-400 to-white tracking-widest mt-4 opacity-90 uppercase drop-shadow-[0_0_15px_rgba(236,72,153,0.8)]">TEAM G</h2>
          </motion.div>
          
          <div className="absolute bottom-8 left-8 text-pink-300/60 font-mono tracking-[0.2em] text-sm z-30 font-bold bg-black/40 px-4 py-2 rounded-full border border-pink-500/30 backdrop-blur-sm">
            TAP TO BOOST <span className="text-white ml-2">{scoreG}</span>
          </div>
        </motion.div>

        {/* TEAM BOY SIDE */}
        <motion.div
          className="relative h-full flex flex-col justify-center items-center cursor-pointer overflow-hidden z-10"
          animate={{ width: `calc(${100 - dividerPosition}% - ${recoil}px)` }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          onMouseDown={(e) => handleInteraction(e, "B")}
          onTouchStart={(e) => handleInteraction(e, "B")}
        >
          {/* Animated Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-bl from-cyan-900 via-blue-700 to-indigo-900 opacity-80" />
          <motion.div 
            className="absolute inset-0 bg-cyan-500 opacity-0 mix-blend-overlay"
            animate={{ opacity: scoreDiff < -10 ? 0.3 : 0 }}
            transition={{ duration: 0.5 }}
          />

          {/* Background Stadium Banner Silhouette */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-15 overflow-hidden">
            <h1 className="text-[15rem] sm:text-[25rem] font-black text-transparent whitespace-nowrap"
                style={{ WebkitTextStroke: '6px #cffafe', transform: 'rotate(10deg) scale(1.2)' }}>
              TEAM B
            </h1>
          </div>

          {/* Character Avatar Composite Silhouette */}
          <motion.div 
            className="relative z-20 flex flex-col items-center justify-center pointer-events-none animate-float-delayed"
            animate={{ 
              scale: recoil < 0 ? 1.15 : (scoreDiff < 0 ? 1.05 : 1),
            }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            <div className="absolute inset-0 bg-cyan-500 blur-[80px] rounded-full opacity-30" />
            <div className="relative flex justify-center items-center w-56 h-56 sm:w-80 sm:h-80">
               {/* 
                 Ensure you upload the provided boy image to 'public/boy.png' 
                 in your project file explorer for this to display correctly.
               */}
               <img 
                 src="/boy.png" 
                 alt="Boy Team" 
                 className="w-full h-full object-contain filter drop-shadow-[0_0_25px_rgba(6,182,212,0.8)]" 
                 onError={(e) => {
                   e.currentTarget.style.display = 'none';
                   e.currentTarget.parentElement?.querySelector('.fallback-icon')?.classList.remove('hidden');
                 }}
               />
               <div className="fallback-icon hidden flex flex-col justify-center items-center w-full h-full text-cyan-300/50 border-2 border-dashed border-cyan-500/50 rounded-2xl">
                   <span className="text-sm text-center font-bold px-4">Upload boy.png to /public folder</span>
               </div>
            </div>
            <h2 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-t from-cyan-400 to-white tracking-widest mt-4 opacity-90 uppercase drop-shadow-[0_0_15px_rgba(6,182,212,0.8)]">TEAM B</h2>
          </motion.div>

          <div className="absolute bottom-8 right-8 text-cyan-300/60 font-mono tracking-[0.2em] text-sm z-30 font-bold bg-black/40 px-4 py-2 rounded-full border border-cyan-500/30 backdrop-blur-sm">
            TAP TO BOOST <span className="text-white ml-2">{scoreB}</span>
          </div>
        </motion.div>
      </div>

      {/* Global Crowd Silhouette */}
      <ProceduralCrowd />

      {/* The Central Glowing Divider */}
      <motion.div
        className="absolute top-0 bottom-0 z-30 w-1 sm:w-2 rounded-full pointer-events-none"
        animate={{ 
          left: `calc(${dividerPosition}% + ${recoil}px)`,
          scaleX: recoil !== 0 ? 2 : 1,
          backgroundColor: scoreDiff > 0 ? "rgb(253, 164, 175)" : scoreDiff < 0 ? "rgb(103, 232, 249)" : "rgb(255, 255, 255)"
        }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
        style={{
          transform: "translateX(-50%)",
          boxShadow: `0 0 ${20 + Math.abs(recoil) * 5}px ${5 + Math.abs(recoil)}px ${scoreDiff > 0 ? 'rgba(236,72,153,0.8)' : scoreDiff < 0 ? 'rgba(6,182,212,0.8)' : 'rgba(255,255,255,0.8)'}`,
        }}
      >
        {/* Sparkles on the line depending on who is winning */}
        <div className="absolute inset-0 h-full w-full bg-white blur-[2px]" />
      </motion.div>

      {/* UI Overlay (Scores & Timer) */}
      <div className="absolute top-0 left-0 right-0 p-4 sm:p-8 flex justify-between items-start z-40 pointer-events-none">
        
        {/* Team G Score Plate */}
        <motion.div 
          animate={{
            boxShadow: recoil > 0 ? "0 0 60px 15px rgba(236,72,153,0.8)" : "0 0 30px 5px rgba(236,72,153,0.3)"
          }}
          className="flex flex-col items-center glass-panel p-2 sm:p-4 rounded-2xl sm:rounded-3xl border-2 border-pink-400/50 bg-gradient-to-b from-black/60 to-pink-900/30 backdrop-blur-xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-pink-500/10 mix-blend-overlay"></div>
          <motion.div 
            className="absolute -inset-x-full inset-y-0 bg-gradient-to-r from-transparent via-pink-400/30 to-transparent"
            animate={{
              x: recoil > 0 ? ["-100%", "200%"] : "-100%"
            }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
          <span className="text-pink-300 font-black tracking-[0.3em] text-xs sm:text-sm mb-2 uppercase drop-shadow-[0_0_8px_rgba(236,72,153,1)] z-10">TEAM G</span>
          <motion.div 
            key={scoreG}
            initial={{ scale: 1.4, y: -10 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-pink-200 to-pink-600 px-6 sm:px-8 py-2 rounded-xl min-w-[140px] text-center z-10"
               style={{ filter: "drop-shadow(0 4px 10px rgba(236,72,153,0.8))" }}>
            {scoreG}
          </motion.div>
        </motion.div>

        {/* Center Live TimerPlate */}
        <div className="flex flex-col items-center mt-2">
          <div className="flex items-center gap-2 bg-red-600 px-4 py-1.5 rounded-full animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.7)]">
            <div className="w-2 h-2 rounded-full bg-white" />
            <span className="text-white font-bold text-xs tracking-wider">LIVE</span>
          </div>
          <div className="mt-3 bg-black/80 backdrop-blur-md px-4 py-2 rounded-lg border border-white/20 text-white font-mono text-xl sm:text-2xl font-bold tracking-widest shadow-[0_0_20px_rgba(255,255,255,0.1),inset_0_0_10px_rgba(255,255,255,0.05)]">
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Team B Score Plate */}
        <motion.div 
          animate={{
            boxShadow: recoil < 0 ? "0 0 60px 15px rgba(6,182,212,0.8)" : "0 0 30px 5px rgba(6,182,212,0.3)"
          }}
          className="flex flex-col items-center glass-panel p-2 sm:p-4 rounded-2xl sm:rounded-3xl border-2 border-cyan-400/50 bg-gradient-to-b from-black/60 to-cyan-900/30 backdrop-blur-xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-cyan-500/10 mix-blend-overlay"></div>
          <motion.div 
            className="absolute -inset-x-full inset-y-0 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent"
            animate={{
              x: recoil < 0 ? ["-100%", "200%"] : "-100%"
            }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
          <span className="text-cyan-300 font-black tracking-[0.3em] text-xs sm:text-sm mb-2 uppercase drop-shadow-[0_0_8px_rgba(34,211,238,1)] z-10">TEAM B</span>
          <motion.div 
            key={scoreB}
            initial={{ scale: 1.4, y: -10 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-200 to-cyan-600 px-6 sm:px-8 py-2 rounded-xl min-w-[140px] text-center z-10"
               style={{ filter: "drop-shadow(0 4px 10px rgba(6,182,212,0.8))" }}>
            {scoreB}
          </motion.div>
        </motion.div>
      </div>

      {/* Particle Overlay System */}
      <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
        <AnimatePresence>
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, scale: 0.5, y: p.y, x: p.x }}
              animate={{ 
                opacity: 0, 
                scale: 2, 
                y: p.y - 150 + (Math.random() * 40 - 20),
                x: p.x + (Math.random() * 60 - 30) // slight sideways drift
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={`absolute font-black text-4xl sm:text-6xl drop-shadow-[0_0_15px_currentColor] ${
                p.team === "G" ? "text-pink-400" : "text-cyan-400"
              }`}
              style={{
                marginLeft: "-1rem", // center horizontally relative to click
                marginTop: "-1rem", // center vertically
              }}
            >
              +1
            </motion.div>
          ))}
          {burstParticles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, scale: Math.random() * 0.5 + 0.5, x: p.x, y: p.y }}
              animate={{ 
                opacity: 0, 
                scale: 0, 
                x: p.x + p.vx * 15, 
                y: p.y + p.vy * 15 + 100 // gravity effect
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 + Math.random() * 0.5, ease: "easeOut" }}
              className="absolute w-2 h-2 sm:w-3 sm:h-3 rounded-full"
              style={{
                backgroundColor: p.color,
                boxShadow: `0 0 15px 2px ${p.color}`,
                marginLeft: "-0.25rem",
                marginTop: "-0.25rem",
              }}
            />
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}

