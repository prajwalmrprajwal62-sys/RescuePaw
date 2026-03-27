import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'motion/react';
import { MapPin, Heart, Share2, Filter, Search, CheckCircle2, Clock, Loader2, ChevronDown, Shield, Activity, Users, PawPrint, X } from 'lucide-react';
import { AnimalReport, ReportStatus } from '../types';
import { db } from '../firebase';
import { collection, query, where, orderBy, limit, getDocs, startAfter, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import RippleButton from './RippleButton';
import NeonPawParticles from './NeonPawParticles';

interface ReportsGridProps {
  userRole?: string;
  userId?: string;
  onClaim?: (reportId: string) => void;
}

const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad'];

const MOCK_REPORTS: AnimalReport[] = [
  {
    id: 'mock-1',
    reporterId: 'system',
    animalType: 'Injured Pup',
    description: 'Found a small puppy with a leg injury near Kengeri Metro Station. Needs immediate medical attention.',
    imageUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=compress&cs=tinysrgb&w=800',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Kengeri',
    status: 'pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2h ago
    supportCount: 12,
    interests: []
  },
  {
    id: 'mock-2',
    reporterId: 'system',
    animalType: 'Malnourished Kitten',
    description: 'Very weak kitten found near Yeshwanthpur market. Currently being fostered but needs a permanent home.',
    imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=compress&cs=tinysrgb&w=800',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Yeshwanthpur',
    status: 'rescued',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1d ago
    supportCount: 45,
    interests: ['user123']
  },
  {
    id: 'mock-3',
    reporterId: 'system',
    animalType: 'Stray Dog',
    description: 'Brown stray dog limping heavily near Whitefield. Seems to have been hit by a vehicle.',
    imageUrl: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=compress&cs=tinysrgb&w=800',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Whitefield',
    status: 'pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30m ago
    supportCount: 8,
    interests: []
  },
  {
    id: 'mock-4',
    reporterId: 'system',
    animalType: 'Cat Trapped',
    description: 'Cat trapped in a narrow drain pipe near Powai Lake. Rescue team is on the way.',
    imageUrl: 'https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=compress&cs=tinysrgb&w=800',
    city: 'Mumbai',
    state: 'Maharashtra',
    address: 'Powai',
    status: 'rescued',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5h ago
    supportCount: 28,
    interests: []
  },
  {
    id: 'mock-5',
    reporterId: 'system',
    animalType: 'Injured Cow',
    description: 'Cow with a deep cut on its neck found on the main road in Rohini. Traffic is being managed.',
    imageUrl: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=compress&cs=tinysrgb&w=800',
    city: 'Delhi',
    state: 'Delhi',
    address: 'Rohini',
    status: 'pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(), // 12h ago
    supportCount: 56,
    interests: []
  },
  {
    id: 'mock-6',
    reporterId: 'system',
    animalType: 'Abandoned Puppy',
    description: 'Golden retriever puppy abandoned in a box near Indiranagar. Very friendly and healthy.',
    imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=compress&cs=tinysrgb&w=800',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Indiranagar',
    status: 'adopted',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2d ago
    supportCount: 89,
    interests: ['user1', 'user2']
  }
];

function StatCard({ label, value, icon: Icon, colorClass, delay }: { 
  label: string, 
  value: number, 
  icon: any, 
  colorClass: string,
  delay: number 
}) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      const duration = 2000;
      const startTime = performance.now();
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        setCount(Math.floor(easeProgress * value));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
  }, [isInView, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="glass-card p-6 flex items-center gap-4 border-white/10 hover:border-neon-green/30 transition-all group"
    >
      <div className={`p-3 rounded-xl bg-white/5 ${colorClass}`}>
        <Icon size={24} />
      </div>
      <div>
        <div className="text-[10px] font-black tracking-widest uppercase text-gray-500 mb-1">{label}</div>
        <div className="text-3xl font-black text-white tabular-nums">{count}</div>
      </div>
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity ${colorClass.replace('text-', 'bg-')}`} />
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="glass-card overflow-hidden border-white/10 animate-pulse">
      <div className="h-64 bg-white/5" />
      <div className="p-6 space-y-4">
        <div className="flex justify-between">
          <div className="h-6 w-2/3 bg-white/5 rounded" />
          <div className="h-6 w-6 bg-white/5 rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full bg-white/5 rounded" />
          <div className="h-4 w-5/6 bg-white/5 rounded" />
        </div>
        <div className="flex justify-between pt-4">
          <div className="h-4 w-1/3 bg-white/5 rounded" />
          <div className="h-4 w-1/3 bg-white/5 rounded" />
        </div>
        <div className="flex gap-3 pt-4">
          <div className="h-12 flex-1 bg-white/5 rounded-xl" />
          <div className="h-12 w-12 bg-white/5 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function ReportsGrid({ userRole, userId, onClaim }: ReportsGridProps) {
  const [reports, setReports] = useState<AnimalReport[]>([]);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    city: '',
    status: '' as ReportStatus | '',
  });

  const PAGE_SIZE = 6;

  useEffect(() => {
    setLoading(true);
    // Simulate skeleton loader for 1s
    const timer = setTimeout(() => {
      try {
        // Normal Login: Prioritize Local Storage
        const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
        
        // Combine with mock data if local is empty
        let allReports = localReports.length > 0 ? localReports : MOCK_REPORTS;

        // Apply filters
        let filtered = [...allReports];
        if (filters.city) filtered = filtered.filter(r => r.city === filters.city);
        if (filters.status) filtered = filtered.filter(r => r.status === filters.status);
        if (search) {
          const s = search.toLowerCase();
          filtered = filtered.filter(r => 
            r.description.toLowerCase().includes(s) || 
            r.animalType.toLowerCase().includes(s)
          );
        }
        
        // Sort by date desc
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        
        setReports(filtered);
        setHasMore(false); // Local storage is usually small enough to load all at once
        setLoading(false);
      } catch (error) {
        console.error('Error fetching reports:', error);
        setReports(MOCK_REPORTS);
        setLoading(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [filters.city, filters.status, search]);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);

    // If we are showing mock data, just add more mock data
    if (reports.some(r => r.id.startsWith('mock-'))) {
      setTimeout(() => {
        const moreMock = MOCK_REPORTS.map(r => ({ ...r, id: `mock-${Date.now()}-${r.id}` }));
        setReports(prev => [...prev, ...moreMock.slice(0, 3)]);
        setLoadingMore(false);
        if (reports.length > 15) setHasMore(false);
      }, 800);
      return;
    }

    if (!lastDoc) return;

    let q = query(
      collection(db, 'reports'),
      orderBy('createdAt', 'desc'),
      startAfter(lastDoc),
      limit(PAGE_SIZE)
    );

    if (filters.city) {
      q = query(q, where('city', '==', filters.city));
    }
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }

    try {
      const snapshot = await getDocs(q);
      const moreReports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AnimalReport[];

      setReports(prev => [...prev, ...moreReports]);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Error loading more reports:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSupport = async (reportId: string) => {
    if (reportId.startsWith('mock-')) {
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, supportCount: (r.supportCount || 0) + 1 } : r));
      return;
    }
    try {
      const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
      const updatedReports = localReports.map((r: any) => 
        r.id === reportId ? { ...r, supportCount: (r.supportCount || 0) + 1 } : r
      );
      localStorage.setItem('rescue_paw_reports', JSON.stringify(updatedReports));
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, supportCount: (r.supportCount || 0) + 1 } : r));
    } catch (error) {
      console.error("Error supporting report:", error);
    }
  };

  const handleAdopt = async (reportId: string) => {
    if (!userId) {
      alert("Please sign in to express interest in adoption.");
      return;
    }
    if (reportId.startsWith('mock-')) {
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, interests: [...(r.interests || []), userId] } : r));
      alert("Interest registered! The NGO will contact you soon.");
      return;
    }
    try {
      const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
      const updatedReports = localReports.map((r: any) => 
        r.id === reportId ? { ...r, interests: [...(r.interests || []), userId] } : r
      );
      localStorage.setItem('rescue_paw_reports', JSON.stringify(updatedReports));
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, interests: [...(r.interests || []), userId] } : r));
      alert("Interest registered! The NGO will contact you soon.");
    } catch (error) {
      console.error("Error expressing interest:", error);
    }
  };

  const handleClaim = async (reportId: string) => {
    if (userRole !== 'ngo') return;
    
    // Call external handler if provided (for notifications etc)
    if (onClaim) {
      onClaim(reportId);
    }

    if (reportId.startsWith('mock-')) {
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'claimed', ngoId: userId } : r));
      return;
    }
    try {
      const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
      const updatedReports = localReports.map((r: any) => 
        r.id === reportId ? { ...r, status: 'claimed', ngoId: userId } : r
      );
      localStorage.setItem('rescue_paw_reports', JSON.stringify(updatedReports));
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'claimed', ngoId: userId } : r));
    } catch (error) {
      console.error("Error claiming rescue:", error);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFilters({ city: '', status: '' });
  };

  const filteredReports = reports.filter(report => 
    (!search || 
    report.animalType.toLowerCase().includes(search.toLowerCase()) ||
    report.description.toLowerCase().includes(search.toLowerCase())) &&
    (!filters.city || report.city === filters.city) &&
    (!filters.status || report.status === filters.status)
  );

  return (
    <section className="relative px-6 py-20 min-h-screen overflow-hidden bg-true-black" id="reports-section">
      <NeonPawParticles />
      
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Hero Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <StatCard 
            label="Total Reports" 
            value={47} 
            icon={Activity} 
            colorClass="text-electric-blue" 
            delay={0.1} 
          />
          <StatCard 
            label="Pending Cases" 
            value={12} 
            icon={Clock} 
            colorClass="text-soft-purple" 
            delay={0.2} 
          />
          <StatCard 
            label="Successful Rescues" 
            value={35} 
            icon={CheckCircle2} 
            colorClass="text-neon-green" 
            delay={0.3} 
          />
        </div>

        <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-12">
          <div className="space-y-4">
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-white">
              Browse <span className="text-neon-green neon-text-green">Reports</span>
            </h2>
            <p className="text-gray-400 max-w-md font-medium">Real-time distress signals from your community. Filter by city or status to help.</p>
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                placeholder="Search animals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-full pl-12 pr-6 py-3 focus:outline-none focus:border-neon-green transition-all text-sm text-white"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <select
                  value={filters.city}
                  onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
                  className="appearance-none bg-white/5 border border-white/10 rounded-full pl-6 pr-10 py-3 focus:outline-none focus:border-neon-green transition-all text-sm font-bold text-white cursor-pointer"
                >
                  <option value="" className="bg-true-black">All Cities</option>
                  {CITIES.map(city => (
                    <option key={city} value={city} className="bg-true-black">{city}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={14} />
              </div>

              <div className="relative">
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as ReportStatus }))}
                  className="appearance-none bg-white/5 border border-white/10 rounded-full pl-6 pr-10 py-3 focus:outline-none focus:border-neon-green transition-all text-sm font-bold text-white cursor-pointer"
                >
                  <option value="" className="bg-true-black">All Status</option>
                  <option value="pending" className="bg-true-black">Pending</option>
                  <option value="claimed" className="bg-true-black">Claimed</option>
                  <option value="rescued" className="bg-true-black">Rescued</option>
                  <option value="adopted" className="bg-true-black">Adopted</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={14} />
              </div>

              {(search || filters.city || filters.status) && (
                <button
                  onClick={clearFilters}
                  className="p-3 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                  title="Clear Filters"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredReports.map((report) => (
                  <motion.div
                    key={report.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -10 }}
                    className="glass-card overflow-hidden group border-white/10 hover:border-neon-green/50 transition-all"
                  >
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={report.imageUrl}
                        alt={report.animalType}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-black uppercase tracking-widest">
                        {report.status === 'pending' ? (
                          <Clock size={12} className="text-soft-purple" />
                        ) : (
                          <CheckCircle2 size={12} className="text-neon-green" />
                        )}
                        <span className={report.status === 'pending' ? 'text-soft-purple' : 'text-neon-green'}>
                          {report.status}
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-neon-green text-black text-[10px] font-black uppercase tracking-widest">
                        <MapPin size={12} />
                        <span>{report.city}, {report.state}</span>
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-black text-white">{report.animalType} in Distress</h3>
                        <button className="text-gray-500 hover:text-white transition-colors">
                          <Share2 size={18} />
                        </button>
                      </div>
                      <p className="text-gray-400 text-sm line-clamp-2 leading-relaxed">
                        {report.description}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
                        <div className="flex items-center gap-2">
                          <Clock size={14} />
                          <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-neon-green">
                          <Heart size={14} fill="currentColor" className="opacity-50" />
                          <span>{report.supportCount || 0} Supporters</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-4">
                        {userRole === 'ngo' ? (
                          <RippleButton
                            onClick={() => handleClaim(report.id)}
                            disabled={report.status !== 'pending'}
                            className="flex-1 px-4 py-3 rounded-xl bg-neon-green text-black font-black text-sm hover:scale-105 transition-all neon-glow-green disabled:opacity-50 disabled:scale-100"
                          >
                            {report.status === 'pending' ? 'Claim Rescue' : 'Claimed'}
                          </RippleButton>
                        ) : (
                          <>
                            <RippleButton
                              onClick={() => handleAdopt(report.id)}
                              disabled={report.status === 'adopted' || report.interests?.includes(userId || '')}
                              className="flex-1 px-4 py-3 rounded-xl bg-electric-blue text-black font-black text-sm hover:scale-105 transition-all neon-glow-blue disabled:opacity-50 disabled:scale-100"
                            >
                              {report.interests?.includes(userId || '') ? 'Interest Sent' : 'Adopt Interest'}
                            </RippleButton>
                            <RippleButton
                              onClick={() => handleSupport(report.id)}
                              className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all"
                            >
                              <Heart size={18} className={report.supportCount ? 'text-neon-green fill-neon-green' : ''} />
                            </RippleButton>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {hasMore && (
              <div className="mt-16 flex justify-center">
                <RippleButton
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-12 py-4 rounded-full bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      <span>Loading...</span>
                    </>
                  ) : (
                    <span>Load More Reports</span>
                  )}
                </RippleButton>
              </div>
            )}

            {filteredReports.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20 flex flex-col items-center gap-6"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-soft-purple/20 blur-3xl rounded-full" />
                  <PawPrint size={120} className="text-gray-800 relative z-10 animate-bounce" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-white">No signals found.</h3>
                  <p className="text-gray-500 font-bold">Be the first to report an animal in distress!</p>
                </div>
                <RippleButton
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="px-10 py-4 rounded-full bg-neon-green text-black font-black uppercase tracking-widest hover:scale-105 transition-all neon-glow-green"
                >
                  Report Now
                </RippleButton>
              </motion.div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
