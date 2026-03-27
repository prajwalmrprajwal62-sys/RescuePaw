import React, { useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { 
  Shield, 
  CheckCircle2, 
  Clock, 
  PlusCircle, 
  MapPin, 
  User as UserIcon, 
  Bell, 
  ChevronRight,
  AlertCircle,
  Heart
} from 'lucide-react';
import { UserProfile } from '../types';
import RescueAnalytics from './RescueAnalytics';

interface NGODashboardProps {
  user: UserProfile;
}

const MOCK_REQUESTS = [
  { id: 1, type: 'Injured Dog', city: 'Bengaluru', reporter: 'Rahul S.', date: '2026-03-26', status: 'New' },
  { id: 2, type: 'Stray Cat', city: 'Mysuru', reporter: 'Sneha K.', date: '2026-03-25', status: 'In Progress' },
  { id: 3, type: 'Bird Rescue', city: 'Bengaluru', reporter: 'Amit P.', date: '2026-03-24', status: 'New' },
  { id: 4, type: 'Puppy Litter', city: 'Hubli', reporter: 'Priya M.', date: '2026-03-23', status: 'Rescued' },
];

const MOCK_NOTIFICATIONS = [
  { id: 1, text: 'User Priya interested in Bruno', time: '2h ago' },
  { id: 2, text: 'New report in Bengaluru', time: '5h ago' },
  { id: 3, text: 'Report #12 rescued', time: '1d ago' },
];

export default function NGODashboard({ user }: NGODashboardProps) {
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    species: 'Dog',
    city: '',
    state: '',
    description: ''
  });

  const handleAccept = (id: number) => {
    setRequests(prev => prev.map(req => 
      req.id === id ? { ...req, status: 'In Progress' } : req
    ));
  };

  const handleReject = (id: number) => {
    setRequests(prev => prev.filter(req => req.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    toast.success('Adopted!', {
      description: `${formData.name} has been posted for adoption successfully.`
    });
    
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: '', species: 'Dog', city: '', state: '', description: '' });
    }, 3000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'New': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'In Progress': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Rescued': return 'bg-neon-green/10 text-neon-green border-neon-green/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-12 font-sans">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#0d9488] font-black uppercase tracking-widest text-xs">
              <Shield size={14} />
              <span>NGO Portal</span>
            </div>
            <h1 className="text-5xl font-black tracking-tighter">
              {user.name} <span className="text-neon-green">Dashboard</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-[#0d9488]/20 flex items-center justify-center text-[#0d9488]">
              <UserIcon size={20} />
            </div>
            <div className="pr-4">
              <p className="text-xs font-black uppercase tracking-widest text-gray-500">Active NGO</p>
              <p className="text-sm font-bold">{user.email}</p>
            </div>
          </div>
        </header>

        {/* 1. Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Rescue Requests', value: 12, icon: AlertCircle, color: 'text-blue-400' },
            { label: 'Accepted', value: 5, icon: Clock, color: 'text-yellow-400' },
            { label: 'Rescued', value: 3, icon: CheckCircle2, color: 'text-neon-green' },
            { label: 'Posted Animals', value: 8, icon: Heart, color: 'text-[#0d9488]' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 border-white/10 hover:border-[#0d9488]/30 transition-all"
            >
              <div className={`p-3 rounded-xl bg-white/5 w-fit mb-4 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <h3 className="text-4xl font-black">{stat.value}</h3>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Analytics Section */}
        <div className="rounded-3xl overflow-hidden border border-white/5">
          <RescueAnalytics />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* 2. Rescue Requests Table */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-3xl font-black tracking-tighter">Rescue <span className="text-blue-400">Requests</span></h2>
            <div className="glass-card overflow-hidden border-white/10">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/5">
                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-500">Animal Type</th>
                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-500">City</th>
                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-500">Reporter</th>
                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-500">Status</th>
                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req) => (
                      <tr key={req.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                        <td className="p-4">
                          <p className="font-bold text-sm">{req.type}</p>
                          <p className="text-[10px] text-gray-500">{req.date}</p>
                        </td>
                        <td className="p-4 text-sm text-gray-400 font-bold">{req.city}</td>
                        <td className="p-4 text-sm text-gray-400 font-bold">{req.reporter}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-widest ${getStatusBadge(req.status)}`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            {req.status === 'New' && (
                              <button 
                                onClick={() => handleAccept(req.id)}
                                className="px-3 py-1 rounded-lg bg-neon-green/10 text-neon-green border border-neon-green/20 text-[10px] font-black uppercase tracking-widest hover:bg-neon-green hover:text-black transition-all"
                              >
                                Accept
                              </button>
                            )}
                            <button 
                              onClick={() => handleReject(req.id)}
                              className="px-3 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 4. Recent Notifications */}
          <div className="space-y-6">
            <h2 className="text-3xl font-black tracking-tighter">Recent <span className="text-neon-green">Alerts</span></h2>
            <div className="space-y-4">
              {MOCK_NOTIFICATIONS.map((notif) => (
                <div key={notif.id} className="glass-card p-4 border-white/10 hover:border-neon-green/30 transition-all flex gap-4 items-start">
                  <div className="p-2 rounded-lg bg-neon-green/10 text-neon-green">
                    <Bell size={16} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-300">{notif.text}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-600">{notif.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* 3. Post Animal for Adoption Form */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <h2 className="text-4xl font-black tracking-tighter">Post Animal for <span className="text-[#0d9488]">Adoption</span></h2>
            <div className="h-px flex-1 bg-white/10" />
          </div>
          
          <div className="glass-card p-8 border-white/10 bg-gradient-to-br from-[#0d9488]/5 to-transparent">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Animal Name</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Bruno"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#0d9488] transition-all text-sm font-bold"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Species</label>
                <select 
                  value={formData.species}
                  onChange={e => setFormData({...formData, species: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#0d9488] transition-all text-sm font-bold appearance-none"
                >
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">City</label>
                <input 
                  required
                  type="text" 
                  value={formData.city}
                  onChange={e => setFormData({...formData, city: e.target.value})}
                  placeholder="e.g. Bengaluru"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#0d9488] transition-all text-sm font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">State</label>
                <input 
                  required
                  type="text" 
                  value={formData.state}
                  onChange={e => setFormData({...formData, state: e.target.value})}
                  placeholder="e.g. Karnataka"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#0d9488] transition-all text-sm font-bold"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Description</label>
                <textarea 
                  required
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Tell us about the animal's personality, health, and history..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#0d9488] transition-all text-sm font-bold resize-none"
                />
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button 
                  type="submit"
                  disabled={isSubmitted}
                  className={`px-12 py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2 shadow-lg ${
                    isSubmitted 
                      ? 'bg-neon-green text-black scale-95' 
                      : 'bg-[#0d9488] text-white hover:scale-105 shadow-[0_0_20px_rgba(13,148,136,0.3)]'
                  }`}
                >
                  {isSubmitted ? <CheckCircle2 size={18} /> : <PlusCircle size={18} />}
                  {isSubmitted ? 'Adopted!' : 'Post for Adoption'}
                </button>
              </div>
            </form>
          </div>
        </section>

      </div>
    </div>
  );
}
