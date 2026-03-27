import React, { useState, useRef, useEffect } from 'react';
import { PawPrint, Bell, LogIn, User, LogOut, Sun, Moon, Check, Trash2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import RippleButton from './RippleButton';
import { Notification } from '../types';

interface NavbarProps {
  onAuthClick: () => void;
  user: any;
  onLogout: () => void;
  onNavigate: (page: string) => void;
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
}

export default function Navbar({ 
  onAuthClick, 
  user, 
  onLogout, 
  onNavigate, 
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  theme,
  onThemeToggle
}: NavbarProps) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0a0a0a] backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between transition-colors duration-300">
      <div className="flex items-center gap-4 cursor-pointer" onClick={() => onNavigate('home')}>
        <div className="relative flex items-center justify-center text-neon-green drop-shadow-[0_0_8px_rgba(0,230,118,0.5)]">
          <PawPrint size={28} fill="currentColor" />
        </div>
        <span className="text-2xl font-black tracking-tighter text-white">
          Rescue<span className="text-neon-green">Paw</span>
        </span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-sm font-bold text-gray-400">
        <button onClick={() => onNavigate('home')} className="hover:text-neon-green transition-colors">Home</button>
        <button onClick={() => onNavigate('browse')} className="hover:text-neon-green transition-colors">Browse Reports</button>
        <button onClick={() => onNavigate('clinics')} className="hover:text-neon-green transition-colors">Clinic Finder</button>
        <button onClick={() => onNavigate('donations')} className="hover:text-neon-green transition-colors">Donations</button>
        <button onClick={() => onNavigate('about')} className="hover:text-neon-green transition-colors">About</button>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={onThemeToggle}
          className="p-2 rounded-full hover:bg-white/10 transition-colors text-[var(--text-primary)]"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className={`p-2 rounded-full transition-all ${isNotifOpen ? 'bg-soft-purple/20 text-soft-purple' : 'hover:bg-white/10 text-[var(--text-primary)]'}`}
          >
            <Bell size={24} className={unreadCount > 0 ? 'animate-bounce' : ''} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-soft-purple text-[10px] font-black px-1.5 py-0.5 rounded-full text-white border-2 border-[var(--bg-primary)]">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {isNotifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-4 w-80 glass-card border-[var(--border-color)] overflow-hidden shadow-2xl z-50"
              >
                <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between bg-white/5">
                  <h3 className="font-black text-sm uppercase tracking-widest">Notifications</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={onMarkAllAsRead}
                      className="text-[10px] font-black text-soft-purple hover:underline uppercase"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <Bell size={32} className="mx-auto mb-2 opacity-20" />
                      <p className="text-xs font-bold">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id}
                        onClick={() => {
                          onMarkAsRead(notif.id);
                          if (notif.reportId) {
                            onNavigate('dashboard');
                          }
                        }}
                        className={`p-4 border-b border-[var(--border-color)] last:border-0 cursor-pointer transition-colors ${notif.read ? 'opacity-60 grayscale-[0.5]' : 'bg-soft-purple/5 hover:bg-soft-purple/10'}`}
                      >
                        <div className="flex gap-3">
                          <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${notif.read ? 'bg-gray-600' : 'bg-soft-purple animate-pulse'}`} />
                          <div className="space-y-1">
                            <p className={`text-xs leading-relaxed ${notif.read ? 'text-gray-400' : 'text-[var(--text-primary)] font-bold'}`}>
                              {notif.message}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold">
                              <Clock size={10} />
                              <span>{formatTime(notif.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {user ? (
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2 text-sm font-medium hover:text-neon-green transition-colors text-[var(--text-primary)]"
            >
              <User size={20} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button 
              onClick={onLogout}
              className="text-[var(--text-secondary)] hover:text-red-500 transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        ) : (
          <RippleButton
            onClick={onAuthClick}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-neon-green text-neon-green hover:bg-neon-green hover:text-black transition-all font-bold text-sm neon-glow-green"
          >
            <LogIn size={18} />
            <span>Sign Up / Login</span>
          </RippleButton>
        )}
      </div>
    </nav>
  );
}
