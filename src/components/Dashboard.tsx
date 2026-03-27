import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  Plus, 
  Settings, 
  MapPin, 
  Heart, 
  Shield, 
  User as UserIcon,
  ChevronRight,
  TrendingUp,
  Activity,
  Bell,
  MessageSquare,
  ExternalLink,
  Loader2,
  PieChart as PieChartIcon,
  X,
  Camera
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { UserProfile, AnimalReport, Notification } from '../types';

interface DashboardProps {
  user: UserProfile;
  onReportClick: () => void;
  onClaim?: (reportId: string) => void;
  onStatusUpdate?: (reportId: string, status: string) => void;
  onUpdateNGOProfile?: (profileData: any) => void;
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
}

export default function Dashboard({ 
  user, 
  onReportClick, 
  onClaim, 
  onStatusUpdate,
  onUpdateNGOProfile,
  notifications,
  onMarkAsRead
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'reports' | 'interests' | 'notifications' | 'pending' | 'analytics' | 'profile'>('reports');
  const [myReports, setMyReports] = useState<AnimalReport[]>([]);
  const [interests, setInterests] = useState<AnimalReport[]>([]);
  const [claimedRescues, setClaimedRescues] = useState<AnimalReport[]>([]);
  const [allPendingReports, setAllPendingReports] = useState<AnimalReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<AnimalReport | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  useEffect(() => {
    if (!user.uid) return;

    setLoading(true);
    
    const fetchLocalData = () => {
      try {
        const localReports = JSON.parse(localStorage.getItem('rescue_paw_reports') || '[]');
        
        // 1. My Reports (Created by user)
        setMyReports(localReports.filter((r: any) => r.reporterId === user.uid));

        // 2. Adoption Interests (For regular users)
        setInterests(localReports.filter((r: any) => r.interests?.includes(user.uid)));

        // 3. Claimed Rescues (For NGOs)
        setClaimedRescues(localReports.filter((r: any) => r.ngoId === user.uid));

        // 4. All Pending Reports (For NGOs to claim)
        setAllPendingReports(localReports.filter((r: any) => r.status === 'pending'));

        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    };

    fetchLocalData();
    
    // Set up a simple interval to "refresh" data (simulating real-time)
    const interval = setInterval(fetchLocalData, 3000);
    return () => clearInterval(interval);
  }, [user.uid]);

  const handleUpdateStatus = (report: AnimalReport) => {
    setSelectedReport(report);
    setIsUpdateModalOpen(true);
  };

  const submitStatusUpdate = async (status: string) => {
    if (!selectedReport) return;
    onStatusUpdate?.(selectedReport.id, status);
    setIsUpdateModalOpen(false);
    setSelectedReport(null);
  };

  const stats = [
    { 
      label: 'Your Reports', 
      value: myReports.length, 
      sub: `${myReports.filter(r => r.status === 'pending').length} pending`,
      icon: BarChart3, 
      color: 'text-neon-green' 
    },
    { 
      label: user.role === 'ngo' ? 'Rescues' : 'Rescued', 
      value: user.role === 'ngo' ? claimedRescues.length : myReports.filter(r => r.status === 'rescued').length, 
      sub: user.role === 'ngo' ? 'Active missions' : 'Lives saved',
      icon: CheckCircle2, 
      color: 'text-electric-blue' 
    },
    { 
      label: user.role === 'ngo' ? 'Impact' : 'Interests', 
      value: user.role === 'ngo' ? claimedRescues.filter(r => r.status === 'rescued').length : interests.length, 
      sub: user.role === 'ngo' ? 'Successful rescues' : 'Adoption requests',
      icon: Heart, 
      color: 'text-soft-purple' 
    },
    { 
      label: 'Notifications', 
      value: notifications.filter(n => !n.read).length, 
      sub: 'New alerts',
      icon: Bell, 
      color: 'text-white' 
    },
  ];

  // Mock Analytics Data
  const chartData = [
    { name: 'Mon', rescues: 4 },
    { name: 'Tue', rescues: 7 },
    { name: 'Wed', rescues: 5 },
    { name: 'Thu', rescues: 9 },
    { name: 'Fri', rescues: 12 },
    { name: 'Sat', rescues: 8 },
    { name: 'Sun', rescues: 6 },
  ];

  const pieData = [
    { name: 'Dogs', value: 45 },
    { name: 'Cats', value: 30 },
    { name: 'Birds', value: 15 },
    { name: 'Others', value: 10 },
  ];

  const COLORS = ['#00FF00', '#007FFF', '#BF00FF', '#FFFFFF'];

  if (loading) {
    return (
      <div className="min-h-screen bg-true-black flex items-center justify-center">
        <Loader2 className="animate-spin text-neon-green" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] p-6 md:p-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter text-[var(--text-primary)]">
              {user.role === 'ngo' ? 'NGO' : 'User'} <span className="text-neon-green">Dashboard</span>
            </h1>
            <p className="text-[var(--text-secondary)] font-bold flex items-center gap-2">
              <UserIcon size={16} />
              <span>Welcome back, {user.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--glass-bg)] border border-[var(--border-color)] text-[8px] uppercase tracking-widest text-neon-green">
                {user.role}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onReportClick}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-neon-green text-black font-black text-sm hover:scale-105 transition-all neon-glow-green"
            >
              <Plus size={18} />
              <span>New Report</span>
            </button>
            <button className="p-3 rounded-xl bg-[var(--glass-bg)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 border-[var(--border-color)] group hover:border-neon-green/30 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-[var(--glass-bg)] border border-[var(--border-color)] ${stat.color}`}>
                  <stat.icon size={24} />
                </div>
                <TrendingUp size={16} className="text-gray-600 group-hover:text-neon-green transition-colors" />
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-black text-[var(--text-primary)]">{stat.value}</h3>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">{stat.label}</p>
                <p className="text-[10px] font-black text-neon-green/70 uppercase tracking-widest">{stat.sub}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center gap-8 border-b border-[var(--border-color)] overflow-x-auto no-scrollbar">
              {[
                user.role === 'ngo' && { id: 'pending', label: 'Pending', icon: Clock },
                user.role === 'ngo' && { id: 'interests', label: 'My Rescues', icon: Shield },
                { id: 'reports', label: 'My Reports', icon: BarChart3 },
                user.role !== 'ngo' && { id: 'interests', label: 'Adoption Interests', icon: Heart },
                { id: 'notifications', label: 'Notifications', icon: Bell },
                user.role === 'ngo' && { id: 'analytics', label: 'Analytics', icon: PieChartIcon },
                user.role === 'ngo' && { id: 'profile', label: 'NGO Profile', icon: Settings }
              ].filter(Boolean).map((tab: any) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-4 text-sm font-black uppercase tracking-widest transition-all relative flex items-center gap-2 whitespace-nowrap ${
                    activeTab === tab.id ? 'text-neon-green' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-1 bg-neon-green" />
                  )}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <AnimatePresence mode="wait">
                {activeTab === 'pending' && user.role === 'ngo' && (
                  <motion.div
                    key="pending-list"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {allPendingReports.map((report) => (
                      <div key={report.id} className="glass-card p-4 flex items-center gap-6 border-[var(--border-color)] hover:border-white/20 transition-all group">
                        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                          <img src={report.imageUrl} alt={report.animalType} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-lg font-black truncate text-[var(--text-primary)]">{report.animalType} in {report.city}</h4>
                          <p className="text-[10px] text-[var(--text-secondary)] font-bold truncate">{report.address}</p>
                        </div>
                        <button 
                          onClick={() => onClaim?.(report.id)}
                          className="px-6 py-2 rounded-xl bg-neon-green text-black font-black text-xs hover:scale-105 transition-all neon-glow-green"
                        >
                          Claim Rescue
                        </button>
                      </div>
                    ))}
                    {allPendingReports.length === 0 && (
                      <div className="text-center py-12 glass-card border-dashed border-[var(--border-color)]">
                        <p className="text-[var(--text-secondary)] font-bold">No pending reports at the moment.</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'reports' && (
                  <motion.div
                    key="reports-list"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {myReports.map((report) => (
                      <div key={report.id} className="glass-card p-4 flex items-center gap-6 border-[var(--border-color)] hover:border-white/20 transition-all group">
                        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                          <img src={report.imageUrl} alt={report.animalType} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-lg font-black truncate text-[var(--text-primary)]">{report.animalType} in {report.city}</h4>
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                              report.status === 'pending' ? 'bg-soft-purple/10 border-soft-purple text-soft-purple' : 'bg-neon-green/10 border-neon-green text-neon-green'
                            }`}>
                              {report.status}
                            </span>
                          </div>
                          <p className="text-[10px] text-[var(--text-secondary)] font-bold truncate">{report.address}</p>
                        </div>
                        <button className="p-2 rounded-lg bg-[var(--glass-bg)] border border-[var(--border-color)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                          <ChevronRight size={20} />
                        </button>
                      </div>
                    ))}
                    {myReports.length === 0 && (
                      <div className="text-center py-12 glass-card border-dashed border-[var(--border-color)]">
                        <p className="text-[var(--text-secondary)] font-bold">You haven't reported any animals yet.</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'interests' && (
                  <motion.div
                    key="interests-list"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {user.role === 'ngo' ? (
                      claimedRescues.map((report) => (
                        <div key={report.id} className="glass-card p-4 flex items-center gap-6 border-[var(--border-color)] hover:border-white/20 transition-all group">
                          <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                            <img src={report.imageUrl} alt={report.animalType} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg font-black truncate text-[var(--text-primary)]">Rescuing {report.animalType}</h4>
                            <p className="text-[10px] text-neon-green font-black uppercase tracking-widest">Status: {report.status}</p>
                            <p className="text-[10px] text-[var(--text-secondary)] font-bold truncate">Location: {report.city}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleUpdateStatus(report)}
                              className="px-4 py-2 rounded-xl bg-electric-blue text-white font-black text-[8px] uppercase tracking-widest hover:scale-105 transition-all"
                            >
                              Update Status
                            </button>
                            <button className="p-2 rounded-lg bg-[var(--glass-bg)] border border-[var(--border-color)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                              <ChevronRight size={16} />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      interests.map((report) => (
                        <div key={report.id} className="glass-card p-4 flex items-center gap-6 border-[var(--border-color)] hover:border-white/20 transition-all group">
                          <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                            <img src={report.imageUrl} alt={report.animalType} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg font-black truncate text-[var(--text-primary)]">Adopting {report.animalType}</h4>
                            <p className="text-[10px] text-neon-green font-black uppercase tracking-widest">Status: {report.status}</p>
                            <p className="text-[10px] text-[var(--text-secondary)] font-bold truncate">Location: {report.city}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-electric-blue/10 border border-electric-blue text-electric-blue text-[8px] font-black uppercase tracking-widest">
                              Interest Sent
                            </span>
                            <button className="p-2 rounded-lg bg-[var(--glass-bg)] border border-[var(--border-color)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                              <ExternalLink size={16} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                    {user.role === 'ngo' && claimedRescues.length === 0 && (
                      <div className="text-center py-12 glass-card border-dashed border-[var(--border-color)]">
                        <p className="text-[var(--text-secondary)] font-bold">You haven't claimed any rescues yet.</p>
                      </div>
                    )}
                    {user.role !== 'ngo' && interests.length === 0 && (
                      <div className="text-center py-12 glass-card border-dashed border-[var(--border-color)]">
                        <p className="text-[var(--text-secondary)] font-bold">No adoption interests yet.</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'notifications' && (
                  <motion.div
                    key="notifications-list"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        onClick={() => onMarkAsRead(notif.id)}
                        className={`glass-card p-4 flex items-start gap-4 border-[var(--border-color)] hover:border-white/20 transition-all cursor-pointer relative overflow-hidden ${!notif.read ? 'border-l-4 border-l-neon-green' : ''}`}
                      >
                        <div className={`p-2 rounded-lg ${notif.read ? 'bg-white/5 text-gray-500' : 'bg-neon-green/10 text-neon-green'}`}>
                          {notif.type === 'new_report' ? <MessageSquare size={18} /> : <Bell size={18} />}
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className={`text-sm font-bold ${notif.read ? 'text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'}`}>
                            {notif.message}
                          </p>
                          <p className="text-[8px] font-black uppercase tracking-widest text-gray-500">
                            {new Date(notif.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!notif.read && (
                          <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
                        )}
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="text-center py-12 glass-card border-dashed border-[var(--border-color)]">
                        <p className="text-[var(--text-secondary)] font-bold">Your notification feed is empty.</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'analytics' && user.role === 'ngo' && (
                  <motion.div
                    key="analytics-view"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-8"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="glass-card p-6 border-[var(--border-color)]">
                        <h4 className="text-sm font-black uppercase tracking-widest text-[var(--text-secondary)] mb-6">Weekly Rescues</h4>
                        <div className="h-[250px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                              <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                              <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                                itemStyle={{ color: '#00FF00', fontWeight: 'bold' }}
                              />
                              <Bar dataKey="rescues" fill="#00FF00" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="glass-card p-6 border-[var(--border-color)]">
                        <h4 className="text-sm font-black uppercase tracking-widest text-[var(--text-secondary)] mb-6">Animal Distribution</h4>
                        <div className="h-[250px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-4 mt-4">
                          {pieData.map((entry, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                              <span className="text-[8px] font-black uppercase tracking-widest text-gray-400">{entry.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
                {activeTab === 'profile' && user.role === 'ngo' && (
                  <motion.div
                    key="profile-edit"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="glass-card p-8 border-[var(--border-color)]"
                  >
                    <div className="space-y-8">
                      <div className="flex items-center gap-6">
                        <div className="w-24 h-24 rounded-2xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center relative overflow-hidden group">
                          {user.ngoProfile?.logo ? (
                            <img src={user.ngoProfile.logo} alt="Logo" className="w-full h-full object-cover" />
                          ) : (
                            <Camera size={32} className="text-gray-600 group-hover:text-neon-green transition-colors" />
                          )}
                          <input 
                            type="file" 
                            className="absolute inset-0 opacity-0 cursor-pointer" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                // In a real app, upload to storage. Here we use a placeholder.
                                onUpdateNGOProfile?.({ logo: URL.createObjectURL(file) });
                              }
                            }}
                          />
                        </div>
                        <div>
                          <h4 className="text-xl font-black text-[var(--text-primary)]">{user.name}</h4>
                          <p className="text-sm text-[var(--text-secondary)] font-bold">Manage your NGO's public identity</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">NGO Name</label>
                          <input 
                            type="text" 
                            defaultValue={user.name}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Contact Phone</label>
                          <input 
                            type="text" 
                            defaultValue={user.ngoProfile?.phone || ''}
                            placeholder="+91 98765 43210"
                            onBlur={(e) => onUpdateNGOProfile?.({ phone: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Website URL</label>
                          <input 
                            type="text" 
                            defaultValue={user.ngoProfile?.website || ''}
                            placeholder="https://rescue-ngo.org"
                            onBlur={(e) => onUpdateNGOProfile?.({ website: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">NGO Description</label>
                          <textarea 
                            rows={4}
                            defaultValue={user.ngoProfile?.description || ''}
                            placeholder="Tell the community about your mission..."
                            onBlur={(e) => onUpdateNGOProfile?.({ description: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all resize-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button className="px-8 py-3 rounded-xl bg-neon-green text-black font-black text-sm hover:scale-105 transition-all neon-glow-green">
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-8">
            <div className="glass-card p-8 border-[var(--border-color)] space-y-6">
              <h3 className="text-xl font-black flex items-center gap-3 text-[var(--text-primary)]">
                <Activity size={20} className="text-electric-blue" />
                <span>Recent Activity</span>
              </h3>
              <div className="space-y-6">
                {notifications.slice(0, 3).map((notif) => (
                  <div key={notif.id} className="flex gap-4">
                    <div className="w-1 h-12 rounded-full bg-gradient-to-b from-electric-blue to-transparent" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[var(--text-primary)] line-clamp-2">{notif.message}</p>
                      <p className="text-[10px] text-[var(--text-secondary)] font-black uppercase tracking-widest">
                        {new Date(notif.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
                {notifications.length === 0 && (
                  <p className="text-xs text-gray-500 italic">No recent activity logged.</p>
                )}
              </div>
            </div>

            <div className="glass-card p-8 border-[var(--border-color)] bg-gradient-to-br from-neon-green/5 to-transparent">
              <h3 className="text-xl font-black mb-4 text-[var(--text-primary)]">Rescue Impact</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
                Your reports have helped save {myReports.filter(r => r.status === 'rescued').length} animals. Every signal counts.
              </p>
              <div className="w-full h-2 bg-[var(--glass-bg)] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (myReports.length * 10))}%` }}
                  className="h-full bg-neon-green neon-glow-green"
                />
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Level {Math.floor(myReports.length / 5) + 1} Rescuer</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-neon-green">{100 - (myReports.length % 5 * 20)}% to next level</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Update Status Modal */}
      <AnimatePresence>
        {isUpdateModalOpen && selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsUpdateModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md glass-card p-8 border-[var(--border-color)]"
            >
              <button 
                onClick={() => setIsUpdateModalOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-3xl font-black tracking-tighter text-[var(--text-primary)]">Update <span className="text-neon-green">Status</span></h2>
                  <p className="text-sm text-[var(--text-secondary)] font-bold">Rescuing {selectedReport.animalType} in {selectedReport.city}</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {[
                    { id: 'claimed', label: 'Claimed', desc: 'Rescue mission started', icon: Shield },
                    { id: 'rescued', label: 'Rescued', desc: 'Animal is safe with NGO', icon: CheckCircle2 },
                    { id: 'adopted', label: 'Adopted', desc: 'Found a forever home', icon: Heart }
                  ].map((status) => (
                    <button
                      key={status.id}
                      onClick={() => submitStatusUpdate(status.id)}
                      className={`p-4 rounded-xl border flex items-center gap-4 transition-all text-left ${
                        selectedReport.status === status.id 
                          ? 'bg-neon-green/10 border-neon-green text-neon-green' 
                          : 'bg-[var(--glass-bg)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-white/30'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${selectedReport.status === status.id ? 'bg-neon-green text-black' : 'bg-white/5'}`}>
                        <status.icon size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black uppercase tracking-widest">{status.label}</p>
                        <p className="text-[10px] font-bold opacity-70">{status.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--glass-bg)] flex flex-col items-center justify-center gap-2 text-[var(--text-secondary)]">
                  <Camera size={24} />
                  <p className="text-[10px] font-black uppercase tracking-widest">Upload Progress Photo</p>
                  <p className="text-[8px] font-bold opacity-50">(Optional)</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
