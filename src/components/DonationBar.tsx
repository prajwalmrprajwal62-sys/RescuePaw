import React from 'react';
import { motion } from 'motion/react';
import { Heart, Target, PawPrint, IndianRupee } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDonationTotal } from '../hooks/useDonationTotal';

const DonationBar = () => {
  const navigate = useNavigate();
  const { total } = useDonationTotal();
  const goal = 1000000;
  const animalsFunded = Math.floor(total / 6000); // Simple calculation for demo

  return (
    <motion.div 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-[#0d1f0d] backdrop-blur-md border-b border-neon-green/10 px-6 py-3 flex items-center justify-between z-40 sticky top-[73px]"
    >
      <div className="flex items-center gap-8 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            <div className="absolute inset-0 bg-neon-green/40 blur-sm rounded-full animate-pulse" />
          </div>
          <span className="text-xs font-black text-white/90 flex items-center gap-1.5">
            <span className="text-neon-green">💰</span> ₹{total.toLocaleString('en-IN')} Raised
          </span>
        </div>

        <div className="w-px h-4 bg-white/10 shrink-0" />

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-black text-white/90 flex items-center gap-1.5">
            <span className="text-neon-green">🎯</span> ₹{goal.toLocaleString('en-IN')} Goal
          </span>
        </div>

        <div className="w-px h-4 bg-white/10 shrink-0" />

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-black text-white/90 flex items-center gap-1.5">
            <span className="text-neon-green">🐾</span> {animalsFunded} Animals Funded
          </span>
        </div>
      </div>

      <button 
        onClick={() => navigate('/donations')}
        className="shrink-0 px-6 py-2 rounded-full bg-neon-green text-black font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all neon-glow-green"
      >
        Donate Now
      </button>
    </motion.div>
  );
};

export default DonationBar;
