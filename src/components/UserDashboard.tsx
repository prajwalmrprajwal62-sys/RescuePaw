import React from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Heart, 
  Bell, 
  MapPin, 
  Calendar, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  User as UserIcon
} from 'lucide-react';
import { UserProfile, AnimalReport, Notification } from '../types';

interface UserDashboardProps {
  user: UserProfile;
}

// Mock Data
const MOCK_REPORTS: AnimalReport[] = [
  {
    id: 'rep-1',
    reporterId: 'user-1',
    animalType: 'Injured Dog',
    description: 'Found near Kengeri Metro Station.',
    imageUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=compress&cs=tinysrgb&w=800',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Kengeri',
    status: 'pending',
    createdAt: '2026-03-25T10:00:00Z',
  },
  {
    id: 'rep-2',
    reporterId: 'user-1',
    animalType: 'Stray Cat',
    description: 'Malnourished kitten in Yeshwanthpur.',
    imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=compress&cs=tinysrgb&w=800',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Yeshwanthpur',
    status: 'rescued',
    createdAt: '2026-03-20T14:30:00Z',
  },
  {
    id: 'rep-3',
    reporterId: 'user-1',
    animalType: 'Injured Bird',
    description: 'Pigeon with broken wing.',
    imageUrl: 'https://images.unsplash.com/photo-1522720833375-9c27ffb02a5e?auto=compress&cs=tinysrgb&w=800',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Indiranagar',
    status: 'adopted', // Using 'adopted' as 'Closed' equivalent for status badge demo
    createdAt: '2026-03-15T09:15:00Z',
  }
];

const MOCK_INTERESTS = [
  { id: 'int-1', name: 'Buddy', ngo: 'Paws & Care NGO', status: 'Under Review' },
  { id: 'int-2', name: 'Luna', ngo: 'Happy Tails Rescue', status: 'Approved' }
];

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'not-1',
    userId: 'user-1',
    message: 'Your report for "Injured Dog" has been claimed by Paws & Care NGO.',
    type: 'status_update',
    createdAt: '2026-03-27T08:00:00Z',
    read: false,
  },
  {
    id: 'not-2',
    userId: 'user-1',
    message: 'New adoption update: Luna is ready for a meet and greet!',
    type: 'adoption_update',
    createdAt: '2026-03-26T15:45:00Z',
    read: true,
  },
  {
    id: 'not-3',
    userId: 'user-1',
    message: 'Welcome to RescuePaw! Thank you for joining our mission.',
    type: 'welcome',
    createdAt: '2026-03-24T12:00:00Z',
    read: true,
  }
];

export default function UserDashboard({ user }: UserDashboardProps) {
  const stats = [
    { label: 'Reports Submitted', value: MOCK_REPORTS.length, icon: FileText, color: 'text-neon-green' },
    { label: 'Adoptions Interested', value: MOCK_INTERESTS.length, icon: Heart, color: 'text-electric-blue' },
    { label: 'Notifications Unread', value: MOCK_NOTIFICATIONS.filter(n => !n.read).length, icon: Bell, color: 'text-soft-purple' },
  ];

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'rescued':
        return 'bg-neon-green/10 text-neon-green border-neon-green/20';
      case 'adopted':
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header Section */}
        <header className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 text-neon-green font-black uppercase tracking-widest text-xs"
          >
            <UserIcon size={14} />
            <span>User Dashboard</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-black tracking-tighter"
          >
            Welcome back, <span className="text-neon-green">{user.name}!</span>
          </motion.h1>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 border-white/10 hover:border-neon-green/30 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                  <stat.icon size={24} />
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-4xl font-black">{stat.value}</h3>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* My Reports Section */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black tracking-tighter">My <span className="text-neon-green">Reports</span></h2>
              <button className="text-xs font-bold text-gray-500 hover:text-neon-green transition-colors uppercase tracking-widest">View All</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {MOCK_REPORTS.map((report, i) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="glass-card overflow-hidden border-white/10 hover:border-neon-green/30 transition-all group"
                >
                  <div className="h-48 relative overflow-hidden">
                    <img 
                      src={report.imageUrl} 
                      alt={report.animalType} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className={`absolute top-4 right-4 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest backdrop-blur-md ${getStatusStyles(report.status)}`}>
                      {report.status}
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-xl font-black">{report.animalType}</h3>
                      <div className="flex items-center gap-2 text-xs text-gray-500 font-bold mt-1">
                        <MapPin size={12} className="text-neon-green" />
                        <span>{report.city}, {report.state}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex items-center gap-2 text-[10px] text-gray-500 font-black uppercase tracking-widest">
                        <Calendar size={12} />
                        <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                      </div>
                      <ChevronRight size={16} className="text-gray-700 group-hover:text-neon-green transition-colors" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Sidebar: Interests & Notifications */}
          <div className="space-y-12">
            {/* Adoption Interests */}
            <section className="space-y-6">
              <h2 className="text-2xl font-black tracking-tighter">Adoption <span className="text-electric-blue">Interests</span></h2>
              <div className="space-y-4">
                {MOCK_INTERESTS.map((interest) => (
                  <div key={interest.id} className="glass-card p-4 border-white/10 hover:border-electric-blue/30 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-black text-white">{interest.name}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-electric-blue/10 border border-electric-blue/20 text-[8px] font-black uppercase tracking-widest text-electric-blue">
                        {interest.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-bold">{interest.ngo}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Recent Notifications */}
            <section className="space-y-6">
              <h2 className="text-2xl font-black tracking-tighter">Recent <span className="text-soft-purple">Notifications</span></h2>
              <div className="space-y-4">
                {MOCK_NOTIFICATIONS.map((notif) => (
                  <div key={notif.id} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all relative">
                    {!notif.read && (
                      <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-neon-green shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                    )}
                    <div className={`p-2 rounded-xl h-fit ${notif.read ? 'bg-white/5 text-gray-600' : 'bg-soft-purple/10 text-soft-purple'}`}>
                      {notif.type === 'status_update' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                    </div>
                    <div className="space-y-1">
                      <p className={`text-xs leading-relaxed ${notif.read ? 'text-gray-500' : 'text-gray-300 font-bold'}`}>
                        {notif.message}
                      </p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-gray-600">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
