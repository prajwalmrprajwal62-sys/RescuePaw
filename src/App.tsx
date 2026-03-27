/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserProfile, AnimalReport, Clinic, Notification, UserRole } from './types';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ReportForm from './components/ReportForm';
import ReportsGrid from './components/ReportsGrid';
import ClinicFinder from './components/ClinicFinder';
import AuthModal from './components/AuthModal';
import Dashboard from './components/Dashboard';
import UserDashboard from './components/UserDashboard';
import NGODashboard from './components/NGODashboard';
import Chatbot from './components/Chatbot';
import SplashScreen from './components/SplashScreen';
import Donations from './components/Donations';
import DonationBar from './components/DonationBar';
import DonationSection from './components/DonationSection';
import { AnimatePresence, motion } from 'motion/react';
import { PawPrint, Heart, Shield, MapPin, CheckCircle2, ArrowRight, Bell } from 'lucide-react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster, toast } from 'sonner';

// Login Page Component to handle side effects correctly
const LoginPage = ({ setOpen }: { setOpen: (open: boolean) => void }) => {
  useEffect(() => {
    setOpen(true);
  }, [setOpen]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500 font-bold">Please login using the button in the navbar.</p>
    </div>
  );
};

export default function App() {
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isReportFormOpen, setIsReportFormOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      try {
        return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
      } catch {
        return 'dark';
      }
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      console.warn("Could not save theme to localStorage", e);
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  useEffect(() => {
    // Normal Login: Check Local Storage for session
    const savedUser = localStorage.getItem('rescue_paw_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    // Load local notifications
    const savedNotifs = localStorage.getItem('rescue_paw_notifications');
    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs));
    }

    setLoading(false);
  }, []);

  const handleLogin = async (email: string, pass: string) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      // Normal Login: Check local users
      const localUsers = JSON.parse(localStorage.getItem('rescue_paw_users') || '[]');
      const foundUser = localUsers.find((u: any) => u.email === email && u.password === pass);

      if (foundUser) {
        const { password, ...profile } = foundUser;
        setUser(profile);
        localStorage.setItem('rescue_paw_user', JSON.stringify(profile));
        
        // --- Added redirect logic ---
        const role = profile.role;
        localStorage.setItem("role", role);
        if(role === "ngo") navigate("/dashboard");
        else navigate("/dashboard");
        // ----------------------------

        setIsAuthModalOpen(false);
      } else {
        setAuthError('Invalid email or password. Try signing up!');
      }
    } catch (error: any) {
      setAuthError('Login failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (email: string, pass: string, name: string, role: UserRole) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const localUsers = JSON.parse(localStorage.getItem('rescue_paw_users') || '[]');
      
      if (localUsers.some((u: any) => u.email === email)) {
        setAuthError('This email is already registered.');
        return;
      }

      const newUser = {
        uid: 'user_' + Math.random().toString(36).substr(2, 9),
        email,
        password: pass,
        role,
        name,
        city: 'Bengaluru',
        state: 'Karnataka',
      };

      localUsers.push(newUser);
      localStorage.setItem('rescue_paw_users', JSON.stringify(localUsers));

      const { password, ...profile } = newUser;
      setUser(profile);
      localStorage.setItem('rescue_paw_user', JSON.stringify(profile));
      
      // --- Added redirect logic ---
      localStorage.setItem("role", profile.role);
      if(profile.role === "ngo") navigate("/dashboard");
      else navigate("/dashboard");
      // ----------------------------

      setIsAuthModalOpen(false);
    } catch (error: any) {
      setAuthError('Signup failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async (role: UserRole) => {
    // Mock Google Login for "Normal" experience
    handleSignup('google_user@gmail.com', 'google123', 'Google Hero', role);
  };

  const handleLogout = async () => {
    localStorage.removeItem('rescue_paw_user');
    localStorage.removeItem('role');
    setUser(null);
    navigate('/');
  };

  const handleMarkAsRead = (id: string) => {
    const localNotifs = JSON.parse(localStorage.getItem('rescue_paw_notifications') || '[]');
    const updatedNotifs = localNotifs.map((n: any) => n.id === id ? { ...n, read: true } : n);
    localStorage.setItem('rescue_paw_notifications', JSON.stringify(updatedNotifs));
    setNotifications(updatedNotifs);
  };

  const handleStatusUpdate = (reportId: string, status: string) => {
    const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
    const updatedReports = localReports.map((r: any) => r.id === reportId ? { ...r, status } : r);
    localStorage.setItem('rescue_paw_reports', JSON.stringify(updatedReports));
    
    // Add notification for the reporter
    const report = updatedReports.find((r: any) => r.id === reportId);
    if (report && report.reporterId) {
      const localNotifs = JSON.parse(localStorage.getItem('rescue_paw_notifications') || '[]');
      const newNotif = {
        id: 'notif_' + Date.now(),
        userId: report.reporterId,
        message: `The status of your ${report.animalType} report has been updated to ${status}!`,
        type: 'status_update',
        createdAt: new Date().toISOString(),
        read: false,
        reportId: report.id
      };
      localNotifs.push(newNotif);
      localStorage.setItem('rescue_paw_notifications', JSON.stringify(localNotifs));
      if (user?.uid === report.reporterId) {
        setNotifications(prev => [newNotif, ...prev]);
      }
    }

    toast.success('Status Updated!', {
      description: `Report status changed to ${status}.`
    });
  };

  const handleClaim = (reportId: string) => {
    if (!user || user.role !== 'ngo') return;
    const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
    const updatedReports = localReports.map((r: any) => 
      r.id === reportId ? { ...r, status: 'claimed', ngoId: user.uid } : r
    );
    localStorage.setItem('rescue_paw_reports', JSON.stringify(updatedReports));

    // Notify reporter
    const report = updatedReports.find((r: any) => r.id === reportId);
    if (report && report.reporterId) {
      const localNotifs = JSON.parse(localStorage.getItem('rescue_paw_notifications') || '[]');
      const newNotif = {
        id: 'notif_' + Date.now(),
        userId: report.reporterId,
        message: `Your ${report.animalType} report has been claimed by ${user.name}!`,
        type: 'rescue_claimed',
        createdAt: new Date().toISOString(),
        read: false,
        reportId: report.id
      };
      localNotifs.push(newNotif);
      localStorage.setItem('rescue_paw_notifications', JSON.stringify(localNotifs));
    }
    
    toast.success('Rescue Claimed!', {
      description: 'You are now responsible for this case.'
    });
  };

  const handleUpdateNGOProfile = (profileData: any) => {
    if (!user || user.role !== 'ngo') return;
    const updatedUser = { ...user, ngoProfile: { ...user.ngoProfile, ...profileData } };
    setUser(updatedUser);
    localStorage.setItem('rescue_paw_user', JSON.stringify(updatedUser));
    
    // Update in users list too
    const localUsers = JSON.parse(localStorage.getItem('rescue_paw_users') || '[]');
    const updatedUsers = localUsers.map((u: any) => u.uid === user.uid ? { ...u, ngoProfile: updatedUser.ngoProfile } : u);
    localStorage.setItem('rescue_paw_users', JSON.stringify(updatedUsers));
    
    toast.success('Profile Updated!', {
      description: 'Your NGO details have been saved.'
    });
  };

  const handleReportSubmit = async (data: any) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setIsSubmitting(true);
    try {
      const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
      const newReport = {
        ...data,
        id: 'report_' + Date.now(),
        reporterId: user.uid,
        status: 'pending',
        createdAt: new Date().toISOString(),
        supportCount: 0,
        interests: []
      };
      
      localReports.push(newReport);
      localStorage.setItem('rescue_paw_reports', JSON.stringify(localReports));

      // Add notification locally
      const localNotifs = JSON.parse(localStorage.getItem('rescue_paw_notifications') || '[]');
      const newNotif = {
        id: 'notif_' + Date.now(),
        userId: user.uid,
        message: `Your report for ${data.animalType} has been submitted!`,
        type: 'new_report',
        createdAt: new Date().toISOString(),
        read: false,
        reportId: newReport.id
      };
      localNotifs.push(newNotif);
      localStorage.setItem('rescue_paw_notifications', JSON.stringify(localNotifs));
      setNotifications(prev => [newNotif, ...prev]);

      setIsReportFormOpen(false);
      toast.success('Report Submitted!', {
        description: 'Local NGOs have been notified (Demo Mode).'
      });
    } catch (error) {
      console.error('Report error:', error);
      alert('Failed to submit report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    const localNotifs = JSON.parse(localStorage.getItem('rescue_paw_notifications') || '[]');
    const updatedNotifs = localNotifs.map((n: any) => ({ ...n, read: true }));
    localStorage.setItem('rescue_paw_notifications', JSON.stringify(updatedNotifs));
    setNotifications(updatedNotifs);
  };

  if (showSplash) {
    return <SplashScreen onAnimationComplete={() => setShowSplash(false)} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-true-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="text-neon-green"
        >
          <PawPrint size={48} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] selection:bg-neon-green selection:text-black transition-colors duration-300">
      <Navbar 
        onAuthClick={() => setIsAuthModalOpen(true)}
        user={user}
        onLogout={handleLogout}
        onNavigate={(page) => {
          if (page === 'home') navigate('/');
          else navigate(`/${page}`);
        }}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        theme={theme}
        onThemeToggle={toggleTheme}
      />

      <DonationBar />

      <main>
        <Routes>
          <Route path="/" element={
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Hero 
                onReportClick={() => setIsReportFormOpen(true)}
                onBrowseClick={() => navigate('/browse')}
                onClinicClick={() => navigate('/clinics')}
              />

              <DonationSection />
              
              {/* Feature Highlights */}
              <section className="px-6 py-20 bg-white/5 border-y border-white/10 overflow-hidden">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
                  <motion.div 
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, margin: "-100px" }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4 group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-neon-green/10 flex items-center justify-center text-neon-green border border-neon-green/30 group-hover:scale-110 transition-transform">
                      <MapPin size={24} />
                    </div>
                    <h3 className="text-xl font-black">Location Based</h3>
                    <p className="text-sm text-gray-500 font-bold">Real-time reports filtered by your city and state for immediate action.</p>
                  </motion.div>
                  
                  <motion.div 
                    initial={{ opacity: 0, x: -50, scale: 0.9 }}
                    whileInView={{ opacity: 1, x: 0, scale: 1 }}
                    viewport={{ once: false, margin: "-100px" }}
                    transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4 group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-electric-blue/10 flex items-center justify-center text-electric-blue border border-electric-blue/30 group-hover:scale-110 transition-transform">
                      <Shield size={24} />
                    </div>
                    <h3 className="text-xl font-black">NGO Verified</h3>
                    <p className="text-sm text-gray-500 font-bold">Dedicated dashboard for NGOs to claim and manage rescue missions.</p>
                  </motion.div>
                  
                  <motion.div 
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, margin: "-100px" }}
                    transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4 group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-soft-purple/10 flex items-center justify-center text-soft-purple border border-soft-purple/30 group-hover:scale-110 transition-transform">
                      <Heart size={24} />
                    </div>
                    <h3 className="text-xl font-black">Adoption Ready</h3>
                    <p className="text-sm text-gray-500 font-bold">Express interest in adoption and give these animals a forever home.</p>
                  </motion.div>
                </div>
              </section>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-50px" }}
                transition={{ duration: 0.8 }}
              >
                <ReportsGrid 
                  userRole={user?.role}
                  userId={user?.uid}
                  onClaim={handleClaim}
                />
              </motion.div>

              <section className="px-6 py-20 bg-gradient-to-b from-true-black to-neon-green/5 overflow-hidden">
                <div className="max-w-7xl mx-auto glass-card p-12 flex flex-col md:flex-row items-center justify-between gap-12">
                  <motion.div 
                    initial={{ opacity: 0, x: -100 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, margin: "-100px" }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="space-y-6"
                  >
                    <h2 className="text-5xl font-black tracking-tighter leading-none">
                      Ready to Make <br />
                      <span className="text-neon-green">a Difference?</span>
                    </h2>
                    <ul className="space-y-3 text-gray-400 font-bold">
                      <li className="flex items-center gap-3">
                        <CheckCircle2 size={18} className="text-neon-green" />
                        <span>Express interest in adoption</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle2 size={18} className="text-neon-green" />
                        <span>Donate to support rescue missions</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle2 size={18} className="text-neon-green" />
                        <span>Volunteer with local NGOs</span>
                      </li>
                    </ul>
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => navigate('/browse')}
                        className="px-8 py-4 rounded-full bg-neon-green text-black font-black hover:scale-105 transition-all neon-glow-green"
                      >
                        Adopt Now
                      </button>
                      <button 
                        onClick={() => setIsAuthModalOpen(true)}
                        className="px-8 py-4 rounded-full border border-electric-blue text-electric-blue font-black hover:bg-electric-blue hover:text-black transition-all"
                      >
                        Join as NGO
                      </button>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    initial={{ opacity: 0, x: 100, scale: 0.8 }}
                    whileInView={{ opacity: 1, x: 0, scale: 1 }}
                    viewport={{ once: false, margin: "-100px" }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="relative w-full max-w-md aspect-square rounded-[40px] overflow-hidden border border-white/10 neon-glow-green"
                  >
                    <img 
                      src="https://picsum.photos/seed/rescue/800/800" 
                      alt="Rescue" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-8 left-8 right-8">
                      <p className="text-2xl font-black mb-2 italic">"Every life matters."</p>
                      <p className="text-xs font-bold uppercase tracking-widest text-neon-green">Join the 5,000+ Heroes</p>
                    </div>
                  </motion.div>
                </div>
              </section>
            </motion.div>
          } />

          <Route path="/browse" element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ReportsGrid 
                userRole={user?.role}
                userId={user?.uid}
                onClaim={handleClaim}
              />
            </motion.div>
          } />

          <Route path="/clinics" element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ClinicFinder />
            </motion.div>
          } />

          <Route path="/donations" element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Donations />
            </motion.div>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {user?.role === 'user' ? (
                  <UserDashboard user={user} />
                ) : user?.role === 'ngo' ? (
                  <NGODashboard user={user} />
                ) : (
                  <Navigate to="/" />
                )}
              </motion.div>
            </ProtectedRoute>
          } />

          <Route path="/login" element={<LoginPage setOpen={setIsAuthModalOpen} />} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <footer className="px-6 py-12 border-t border-[var(--border-color)] bg-[var(--bg-primary)] transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <PawPrint size={24} className="text-neon-green" />
            <span className="text-xl font-bold tracking-tighter">
              Rescue<span className="text-neon-green neon-text-green">Paw</span>
            </span>
          </div>
          <div className="flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Terms</a>
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Contact</a>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">
            &copy; 2026 RescuePaw. Powered by Hackathon Tech.
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {isAuthModalOpen && (
          <AuthModal 
            onClose={() => {
              setIsAuthModalOpen(false);
              setAuthError(null);
            }}
            onLogin={handleLogin}
            onSignup={handleSignup}
            onGoogleLogin={handleGoogleLogin}
            isSubmitting={isSubmitting}
            error={authError}
          />
        )}
        {isReportFormOpen && (
          <ReportForm 
            onClose={() => setIsReportFormOpen(false)}
            onSubmit={handleReportSubmit}
            isSubmitting={isSubmitting}
          />
        )}
      </AnimatePresence>
      <Chatbot />
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          className: 'glass-card border-[var(--border-color)] text-[var(--text-primary)]',
          descriptionClassName: 'text-gray-500'
        }}
      />
    </div>
  );
}
