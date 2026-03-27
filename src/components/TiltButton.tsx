import React, { useState, useRef } from 'react';
import { motion, useSpring, useMotionValue, useTransform } from 'motion/react';
import { PawPrint, ArrowRight } from 'lucide-react';
import { useRipple } from '../hooks/useRipple';

interface TiltButtonProps {
  onClick: () => void;
  text: string;
}

export default function TiltButton({ onClick, text }: TiltButtonProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const { ripples, createRipple } = useRipple();

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  // Tilt transforms
  const tiltX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const tiltY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Cast to any to avoid type issues with createRipple expecting HTMLElement
    createRipple(e as any);
    setTimeout(onClick, 100); // Slight delay for ripple to start
  };

  return (
    <div 
      className="relative"
      style={{ perspective: '1000px' }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        onClick={handleClick}
        style={{
          rotateX: tiltX,
          rotateY: tiltY,
          transformStyle: 'preserve-3d',
        }}
        className="relative w-[320px] h-[72px] cursor-pointer group overflow-hidden rounded-2xl"
      >
        {/* Ripples */}
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="ripple"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}

        {/* Glow Effect */}
        <div 
          className={`absolute inset-0 bg-neon-green/40 blur-2xl rounded-2xl transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
          style={{ transform: 'translateZ(-20px)' }}
        />

        {/* Flip Container */}
        <motion.div
          animate={{ rotateY: isHovered ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="w-full h-full relative"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front Side */}
          <div 
            className="absolute inset-0 backface-hidden flex items-center justify-center gap-3 px-10 py-5 rounded-2xl bg-neon-green text-black font-black text-lg neon-glow-green"
            style={{ transform: 'translateZ(1px)' }}
          >
            <span className="whitespace-nowrap">{text}</span>
            <ArrowRight className="group-hover:translate-x-1 transition-transform" />
          </div>

          {/* Back Side */}
          <div 
            className="absolute inset-0 backface-hidden flex items-center justify-center rounded-2xl bg-black border-2 border-neon-green text-neon-green"
            style={{ transform: 'rotateY(180deg) translateZ(1px)' }}
          >
            <PawPrint size={32} className="animate-pulse" />
          </div>
        </motion.div>
      </motion.div>

      {/* Pure CSS Fallback (Hidden by default, visible if JS fails or for SEO) */}
      <noscript>
        <button
          onClick={onClick}
          className="flex items-center gap-3 px-10 py-5 rounded-2xl bg-neon-green text-black font-black text-lg"
        >
          {text} <ArrowRight />
        </button>
      </noscript>
    </div>
  );
}
