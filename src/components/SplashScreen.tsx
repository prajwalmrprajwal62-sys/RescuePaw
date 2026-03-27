import React from 'react';
import { motion } from 'motion/react';
import { PawPrint } from 'lucide-react';

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onAnimationComplete }) => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.8, delay: 2.5 }}
      onAnimationComplete={onAnimationComplete}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-b from-true-black to-glow-gray overflow-hidden"
    >
      {/* Background Glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 0.3, scale: 1.5 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute w-[500px] h-[500px] bg-neon-green rounded-full blur-[120px] pointer-events-none"
      />

      {/* Logo Container */}
      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ 
            scale: [0.5, 1.2, 1],
            opacity: 1,
            filter: ["blur(10px)", "blur(0px)"]
          }}
          transition={{ 
            duration: 1.2, 
            times: [0, 0.7, 1],
            ease: "easeOut"
          }}
          className="relative"
        >
          {/* Main Logo */}
          <div className="relative z-10 p-6 rounded-full bg-true-black/50 border border-neon-green/30 neon-glow-green backdrop-blur-sm">
            <PawPrint size={80} className="text-neon-green" />
          </div>

          {/* Pulse Effect */}
          <motion.div
            animate={{ 
              scale: [1, 1.4, 1],
              opacity: [0.3, 0, 0.3]
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 rounded-full border-2 border-neon-green/50"
          />
        </motion.div>

        {/* Text Animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-8 text-center"
        >
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2">
            Rescue<span className="text-neon-green">Paw</span>
          </h1>
          <div className="flex items-center gap-3">
            {["Rescue", "Care", "Protect"].map((word, i) => (
              <React.Fragment key={word}>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 + (i * 0.2) }}
                  className="text-xs font-bold uppercase tracking-[0.3em] text-gray-400"
                >
                  {word}
                </motion.span>
                {i < 2 && <span className="w-1 h-1 rounded-full bg-neon-green/50" />}
              </React.Fragment>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Loading Bar */}
      <div className="absolute bottom-20 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "0%" }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="h-full bg-neon-green"
        />
      </div>
    </motion.div>
  );
};

export default SplashScreen;
