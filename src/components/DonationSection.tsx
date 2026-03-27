import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDonationTotal } from '../hooks/useDonationTotal';

const DonationSection = () => {
  const navigate = useNavigate();
  const { total } = useDonationTotal();
  const [raised, setRaised] = useState(0);
  const goal = 1000000;
  const progress = (total / goal) * 100;

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = total / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= total) {
        setRaised(total);
        clearInterval(timer);
      } else {
        setRaised(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [total]);

  return (
    <section className="px-6 py-20 bg-[#0a0a0a] border-y border-white/5 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-4 text-neon-green">
                <ArrowUp size={32} />
                <h2 className="text-6xl font-black tracking-tighter">
                  ₹{raised.toLocaleString('en-IN')}
                </h2>
              </div>
              <p className="text-gray-500 font-black uppercase tracking-widest text-sm">
                Raised Till Now (Goal: ₹{goal.toLocaleString('en-IN')})
              </p>
            </div>

            <div className="relative h-4 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: `${progress}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="absolute inset-y-0 left-0 bg-neon-green neon-glow-green rounded-full"
              />
            </div>

            <div className="space-y-6">
              {[
                { label: 'Medical Treatments', percent: 45, amount: '₹2,44,035' },
                { label: 'Food & Shelter', percent: 30, amount: '₹1,62,690' },
                { label: 'Rescue Operations', percent: 15, amount: '₹81,345' },
                { label: 'Sterilization Drives', percent: 10, amount: '₹54,230' }
              ].map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest">
                    <span>{item.label} ({item.percent}%)</span>
                    <span className="text-gray-500">{item.amount}</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.percent}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.5 + (idx * 0.1) }}
                      className="h-full bg-neon-green/50 rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => navigate('/donations')}
              className="text-neon-green font-black uppercase tracking-widest text-xs hover:underline underline-offset-8"
            >
              View Transparency Report →
            </button>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-[#111] to-[#050505] p-12 rounded-[40px] border border-white/5 text-center space-y-8 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-neon-green/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 space-y-6">
              <h3 className="text-4xl font-black tracking-tighter">Fuel the Mission</h3>
              <p className="text-gray-500 font-bold">Your contribution directly funds surgeries, vaccines, and emergency rescues for Bengaluru's street animals.</p>
              <button 
                onClick={() => navigate('/donations')}
                className="px-12 py-5 rounded-full bg-neon-green text-black font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all neon-glow-green flex items-center gap-3 mx-auto"
              >
                <Heart size={20} fill="currentColor" />
                Donate Now
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default DonationSection;
