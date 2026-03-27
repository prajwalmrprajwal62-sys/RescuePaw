import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ArrowUp, X, CheckCircle2, IndianRupee } from 'lucide-react';
import { useDonationTotal } from '../hooks/useDonationTotal';
import { toast } from 'sonner';

const DonationModal = ({ isOpen, onClose, onDonate }: { isOpen: boolean; onClose: () => void; onDonate: (name: string, amount: number) => void }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('UPI');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onDonate(name, Number(amount));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 backdrop-blur-md z-[2000] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        className="bg-[#0a0a0a] w-full max-w-md rounded-[32px] border border-white/10 p-8 relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
          <X size={24} />
        </button>
        
        <h2 className="text-3xl font-black mb-8 text-center tracking-tighter">Support PawRescue</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name" 
              required
              className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white focus:outline-none focus:border-neon-green/50 transition-colors"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Amount (INR)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500" 
                min="10" 
                required
                className="w-full bg-white/5 border border-white/10 p-4 pl-8 rounded-xl text-white focus:outline-none focus:border-neon-green/50 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Payment Method</label>
            <div className="grid grid-cols-3 gap-3">
              {['UPI', 'Card', 'PayPal'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`py-3 rounded-xl text-xs font-black transition-all border ${
                    method === m 
                      ? 'bg-neon-green/10 border-neon-green text-neon-green' 
                      : 'bg-white/5 border-white/10 text-gray-500 hover:bg-white/10'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full py-4 rounded-full bg-neon-green text-black font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all neon-glow-green"
          >
            Complete Payment
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

const Donations = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { total, addDonation } = useDonationTotal();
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

  const handleDonate = (name: string, amount: number) => {
    addDonation(amount);
    setIsModalOpen(false);
    toast.success(`Thank you, ${name}! Your donation of ₹${amount} was successful. You are a hero!`, {
      duration: 5000,
      position: 'top-center'
    });
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24">
      {/* Hero Sub-section */}
      <section className="px-6 py-20 bg-[#0a0a0a] border-b border-white/5">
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

              <a href="#transparency" className="inline-block text-neon-green font-black uppercase tracking-widest text-xs hover:underline underline-offset-8">
                View Transparency Report →
              </a>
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
                  onClick={() => setIsModalOpen(true)}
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

      {/* Transparency Section */}
      <section id="transparency" className="px-6 py-20">
        <div className="max-w-7xl mx-auto space-y-12">
          <h2 className="text-4xl font-black tracking-tighter">Transparency Report</h2>
          <div className="overflow-x-auto rounded-3xl border border-white/5 bg-white/2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="p-6 text-[10px] uppercase font-black tracking-widest text-gray-500">Date</th>
                  <th className="p-6 text-[10px] uppercase font-black tracking-widest text-gray-500">Description</th>
                  <th className="p-6 text-[10px] uppercase font-black tracking-widest text-gray-500">Category</th>
                  <th className="p-6 text-[10px] uppercase font-black tracking-widest text-gray-500 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="font-bold">
                {[
                  { date: 'Mar 20, 2026', desc: 'Emergency Vet Bill (Hit & Run Case)', cat: 'Medical', amount: '- ₹15,000' },
                  { date: 'Mar 18, 2026', desc: '500kg Dry Food Procurement', cat: 'Food', amount: '- ₹42,500' },
                  { date: 'Mar 15, 2026', desc: 'ABC Program (10 Dogs Sterilized)', cat: 'Sterilization', amount: '- ₹12,000' },
                  { date: 'Mar 12, 2026', desc: 'Rescue Van Fuel & Maintenance', cat: 'Operations', amount: '- ₹8,400' }
                ].map((row, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-6 text-sm">{row.date}</td>
                    <td className="p-6 text-sm">{row.desc}</td>
                    <td className="p-6 text-xs uppercase tracking-widest text-gray-500">{row.cat}</td>
                    <td className="p-6 text-sm text-right text-red-500">{row.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {isModalOpen && (
          <DonationModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            onDonate={handleDonate}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Donations;
