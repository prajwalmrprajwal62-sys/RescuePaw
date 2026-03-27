import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight, Heart, Shield, Activity, Users, PawPrint } from 'lucide-react';
import NeonPawParticles from './NeonPawParticles';
import TiltButton from './TiltButton';
import RippleButton from './RippleButton';

interface HeroProps {
  onReportClick: () => void;
  onBrowseClick: () => void;
  onClinicClick: () => void;
}

function StatBadge({ label, value, suffix, colorClass, borderClass, delay, icon: Icon }: { 
  label: string, 
  value: number, 
  suffix: string, 
  colorClass: string, 
  borderClass: string, 
  delay: number,
  icon: any
}) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      // Randomize slightly for replay
      const targetValue = value + Math.floor(Math.random() * 10);
      const duration = 2000;
      const startTime = performance.now();

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (easeOutExpo)
        const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        
        setCount(Math.floor(easeProgress * targetValue));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }
  }, [isInView, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.8, type: "spring", stiffness: 100 }}
      whileHover={{ scale: 1.05, x: 10 }}
      className={`relative glass-card p-4 min-w-[200px] border-r-4 ${borderClass} cursor-pointer group overflow-hidden`}
    >
      <div className={`absolute inset-0 bg-gradient-to-l ${colorClass} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
      
      <div className="flex items-center gap-3 relative z-10">
        <div className={`p-2 rounded-lg bg-white/5 ${borderClass.replace('border-', 'text-')}`}>
          <Icon size={18} />
        </div>
        <div>
          <div className="text-[10px] font-black tracking-[0.2em] uppercase text-gray-500 mb-0.5">{label}</div>
          <div className="text-2xl font-black text-white flex items-baseline gap-1">
            <span className="tabular-nums">{count}</span>
            <span className="text-sm text-gray-400 font-bold">{suffix}</span>
          </div>
        </div>
      </div>

      {/* Pulse Glow Effect */}
      <div className={`absolute -left-4 -top-4 w-12 h-12 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity ${borderClass.replace('border-', 'bg-')} animate-pulse-glow`} />
    </motion.div>
  );
}

export default function Hero({ onReportClick, onBrowseClick, onClinicClick }: HeroProps) {
  const navigate = useNavigate();
  const headline = "Save Street Lives Today.";
  const subheadline = "Report, Rescue, Adopt.";

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20 overflow-hidden bg-true-black">
      {/* Background Overlays */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-true-black">
        {/* Video Background */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover opacity-40 scale-105"
        >
          <source src="https://player.vimeo.com/external/459389137.hd.mp4?s=894a36928e086105a3964f69903901469e383182&profile_id=174&oauth2_token_id=57447761" type="video/mp4" />
          {/* Fallback Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-true-black via-true-black/80 to-true-black" />
        </video>

        {/* Subtle Neon Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-green/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-electric-blue/10 blur-[120px] rounded-full" />
        
        {/* Dark Overlay & Neon Blend */}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-neon-green/5 neon-blend" />
      </div>

      <NeonPawParticles />

      {/* Interactive Badges - Left Side */}
      <div className="absolute top-1/2 -translate-y-1/2 left-10 z-30 hidden xl:flex flex-col gap-4">
        <StatBadge 
          label="Reports Claimed" 
          value={50} 
          suffix="+" 
          colorClass="from-neon-green" 
          borderClass="border-neon-green" 
          delay={2.2}
          icon={Shield}
        />
        <StatBadge 
          label="Successful Rescues" 
          value={120} 
          suffix="+" 
          colorClass="from-electric-blue" 
          borderClass="border-electric-blue" 
          delay={2.4}
          icon={Activity}
        />
        <StatBadge 
          label="Happy Adopters" 
          value={35} 
          suffix="+" 
          colorClass="from-soft-purple" 
          borderClass="border-soft-purple" 
          delay={2.6}
          icon={Users}
        />
      </div>

      <div className="absolute inset-0 grid-pattern opacity-10 z-1" />
      
      <div className="relative z-10 max-w-5xl text-center">
        {/* Main Paw Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-12 flex flex-col items-center justify-center gap-2"
        >
          <div className="flex items-center justify-center gap-4">
            <div className="relative flex items-center justify-center text-neon-green">
              <div className="p-4 rounded-full bg-neon-green/10 animate-pulse-logo">
                <PawPrint size={48} fill="currentColor" className="relative z-10" />
              </div>
            </div>
          </div>
          
          {/* Subtle Live Indicator */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex items-center gap-2"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
            <span className="text-[10px] font-black tracking-[0.3em] uppercase text-gray-500">Live Rescue Network Active</span>
          </motion.div>
        </motion.div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-8 text-white">
          <div className="block overflow-hidden">
            {headline.split('').map((char, i) => (
              <span
                key={i}
                className="inline-block animate-reveal"
                style={{ animationDelay: `${0.1 + i * 0.03}s`, transform: 'translateY(110%)' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </div>
          <div className="block overflow-hidden text-neon-green/90 neon-text-green">
            {subheadline.split('').map((char, i) => (
              <span
                key={i}
                className="inline-block animate-reveal"
                style={{ animationDelay: `${0.8 + i * 0.03}s`, transform: 'translateY(110%)' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </div>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5 }}
          className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-12 font-medium leading-relaxed"
        >
          AI-powered platform connecting users, NGOs, and clinics. Filter by city/state, get notifications instantly, and save lives in real-time.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.8 }}
          className="flex flex-col md:flex-row items-center justify-center gap-6"
        >
          <TiltButton 
            onClick={onReportClick} 
            text="Report Distressed Animal" 
          />
          <button
            onClick={() => navigate('/donations')}
            className="group flex items-center gap-3 px-10 py-5 rounded-2xl bg-neon-green text-black font-black text-lg hover:scale-105 transition-all neon-glow-green"
          >
            <Heart size={20} fill="currentColor" />
            <span>Donate Now</span>
          </button>
          <RippleButton
            onClick={onBrowseClick}
            className="group flex items-center gap-3 px-10 py-5 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-lg hover:bg-white/10 transition-all"
          >
            <MapPin className="text-electric-blue" />
            <span>Browse Near Me</span>
          </RippleButton>
          <button
            onClick={onClinicClick}
            className="group flex items-center gap-3 px-10 py-5 rounded-2xl bg-electric-blue/10 border border-electric-blue/30 text-electric-blue font-black text-lg hover:bg-electric-blue/20 transition-all neon-glow-blue-sm"
          >
            <Activity className="text-electric-blue" />
            <span>Clinic Finder</span>
          </button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-12 text-[10px] font-black tracking-[0.2em] uppercase text-gray-500 z-10"
      >
        <div className="flex items-center gap-3">
          <Heart size={14} className="text-soft-purple" />
          <span>500+ Rescues</span>
        </div>
        <div className="flex items-center gap-3">
          <MapPin size={14} className="text-electric-blue" />
          <span>20+ Cities</span>
        </div>
        <div className="flex items-center gap-3">
          <PawPrint size={14} className="text-neon-green" />
          <span>100+ NGOs</span>
        </div>
      </motion.div>
    </section>
  );
}
