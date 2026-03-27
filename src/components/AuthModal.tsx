import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, Shield, ArrowRight, Loader2 } from 'lucide-react';
import { UserRole } from '../types';
import RippleButton from './RippleButton';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (email: string, pass: string) => void;
  onSignup: (email: string, pass: string, name: string, role: UserRole) => void;
  onGoogleLogin: (role: UserRole) => void;
  isSubmitting: boolean;
  error?: string | null;
}

export default function AuthModal({ onClose, onLogin, onSignup, onGoogleLogin, isSubmitting, error }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('user');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      onLogin(formData.email, formData.password);
    } else {
      onSignup(formData.email, formData.password, formData.name, role);
    }
  };

  const shakeAnimation = {
    x: [0, -10, 10, -10, 10, 0],
    transition: { duration: 0.4 }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={error ? { ...shakeAnimation, scale: 1, y: 0 } : { scale: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-green to-electric-blue" />
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <h2 className="text-4xl font-black tracking-tighter mb-2">
            {isLogin ? 'Welcome Back' : 'Join the Mission'}
          </h2>
          <p className="text-gray-400 text-sm">
            {isLogin ? 'Login to manage your reports and rescues.' : 'Create an account to start saving street lives.'}
          </p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Role Selector */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 text-center block">
              Select Your Role
            </label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setRole('user')}
                className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                  role === 'user' ? 'bg-neon-green/10 border-neon-green text-neon-green' : 'bg-white/5 border-white/10 text-gray-500'
                }`}
              >
                <User size={24} />
                <span className="text-xs font-black uppercase tracking-widest">User</span>
              </button>
              <button
                onClick={() => setRole('ngo')}
                className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                  role === 'ngo' ? 'bg-electric-blue/10 border-electric-blue text-electric-blue' : 'bg-white/5 border-white/10 text-gray-500'
                }`}
              >
                <Shield size={24} />
                <span className="text-xs font-black uppercase tracking-widest">NGO</span>
              </button>
            </div>
          </div>

          {/* Google Login */}
          <RippleButton
            onClick={() => onGoogleLogin(role)}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-white text-black font-black text-sm hover:bg-gray-100 transition-all disabled:opacity-50"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            <span>Continue with Google</span>
          </RippleButton>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink mx-4 text-[10px] font-black uppercase tracking-widest text-gray-600">OR</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-500 text-xs font-bold text-center">
                {error}
              </div>
            )}
            
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-6 py-3 focus:outline-none focus:border-neon-green transition-all"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="email"
                placeholder="Email Address"
                required
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-6 py-3 focus:outline-none focus:border-neon-green transition-all"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-6 py-3 focus:outline-none focus:border-neon-green transition-all"
              />
            </div>

            <RippleButton
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-neon-green text-black font-black text-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100 neon-glow-green mt-4"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? 'Login' : 'Sign Up'}</span>
                  <ArrowRight size={20} />
                </>
              )}
            </RippleButton>
          </form>

          <div className="text-center text-sm text-gray-500">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-neon-green font-bold hover:underline"
            >
              {isLogin ? 'Sign up now' : 'Login here'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
