import { useState } from 'react';
import { Bell, Zap, Clock, Brain, AlertTriangle, CheckCircle2, Upload, X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

const typeIconMap = {
  upload: Upload,
  task: CheckCircle2,
  ai: Brain,
  system: Zap,
};
const typeColorMap = {
  upload: 'text-accent-cyan',
  task: 'text-green-400',
  ai: 'text-accent-purple',
  system: 'text-orange-400',
};

export default function RightPanel() {
  const [notifOpen, setNotifOpen] = useState(false);
  const { notifications, markAllRead, clearNotifications, analytics, tasks } = useApp();

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <aside className="w-[340px] border-l border-white/5 bg-primary-bg/50 backdrop-blur-xl p-6 hidden xl:flex flex-col gap-8 overflow-y-auto relative z-20 shadow-[-20px_0_40px_rgba(0,0,0,0.3)]">
      
      {/* Header / Notifications */}
      <div className="flex justify-between items-center relative">
        <div className="flex items-center gap-2">
          <Brain className="text-accent-purple" size={20} />
          <h3 className="font-bold text-white tracking-wide">AI Intelligence</h3>
        </div>
        <button
          onClick={() => { setNotifOpen(o => !o); if (!notifOpen) markAllRead(); }}
          className="relative p-2 rounded-xl hover:bg-white/10 transition-colors text-text-secondary hover:text-white border border-transparent hover:border-white/10 group"
        >
          <Bell size={20} className="group-hover:animate-swing" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-accent-cyan rounded-full border-2 border-[#020617] flex items-center justify-center text-[10px] font-bold text-black">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Notification Dropdown */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-16 right-4 w-[300px] glass-card border border-white/10 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(139,92,246,0.2)] z-50"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <span className="text-sm font-bold text-white">AI Notifications</span>
              <div className="flex gap-2">
                <button onClick={clearNotifications} title="Clear all" className="text-text-secondary hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
                <button onClick={() => setNotifOpen(false)} className="text-text-secondary hover:text-white transition-colors">
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-text-secondary text-sm text-center py-8">No notifications yet.</p>
              ) : (
                notifications.map(n => {
                  const Icon = typeIconMap[n.type] || Brain;
                  const color = typeColorMap[n.type] || 'text-accent-cyan';
                  return (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors ${!n.read ? 'bg-accent-purple/5' : ''}`}
                    >
                      <div className={`mt-0.5 shrink-0 ${color}`}>
                        <Icon size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white leading-relaxed">{n.message}</p>
                        <p className="text-[10px] text-text-secondary mt-1">{n.time}</p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Analytics Card */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="relative rounded-2xl overflow-hidden glass-card glow-border p-[1px] group cursor-pointer"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-accent-purple via-transparent to-accent-cyan opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
        <div className="bg-[#020617]/90 backdrop-blur-md rounded-2xl p-5 relative z-10 h-full">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-accent-cyan/20 blur-2xl rounded-full" />
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-accent-cyan/10 rounded-lg text-accent-cyan border border-accent-cyan/20">
              <Zap size={18} className="animate-pulse" />
            </div>
            <span className="font-bold text-white text-sm tracking-wide uppercase">Live Stats</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-white/5 rounded-xl p-3">
              <div className="text-xl font-bold text-accent-cyan">{analytics.uploadsCount}</div>
              <div className="text-[10px] text-text-secondary mt-1">Documents</div>
            </div>
            <div className="bg-white/5 rounded-xl p-3">
              <div className="text-xl font-bold text-accent-purple">{analytics.knowledgeNodes}</div>
              <div className="text-[10px] text-text-secondary mt-1">Memory Nodes</div>
            </div>
            <div className="bg-white/5 rounded-xl p-3">
              <div className="text-xl font-bold text-green-400">{analytics.tasksCompleted}</div>
              <div className="text-[10px] text-text-secondary mt-1">Tasks Done</div>
            </div>
            <div className="bg-white/5 rounded-xl p-3">
              <div className="text-xl font-bold text-white">{analytics.productivityScore}%</div>
              <div className="text-[10px] text-text-secondary mt-1">Productivity</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Focus Warning — dynamic */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="glass-card rounded-2xl p-5 border-l-4 border-l-orange-500/50 bg-gradient-to-r from-orange-500/5 to-transparent"
      >
        <div className="flex items-center gap-3 mb-3">
          <AlertTriangle size={18} className="text-orange-400" />
          <span className="font-bold text-orange-100 text-sm">AI Focus Warning</span>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">
          {analytics.tasksCompleted === 0
            ? 'No tasks completed yet today. Start by reviewing your priority tasks.'
            : `You've completed ${analytics.tasksCompleted}/${analytics.tasksTotal} tasks. Keep the momentum going!`}
        </p>
      </motion.div>

      {/* Upcoming Tasks Preview */}
      <div>
        <h4 className="text-xs font-bold text-text-secondary uppercase tracking-widest mb-4 flex items-center gap-2">
          <Clock size={14} /> Upcoming Tasks
        </h4>
        <div className="space-y-3">
          {tasks.filter(t => !t.done).slice(0, 2).map(t => (
            <motion.div
              key={t.id}
              whileHover={{ x: 5 }}
              className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-accent-cyan/30 transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-white text-sm font-medium group-hover:text-accent-cyan transition-colors truncate">{t.title}</span>
                <span className="text-xs text-text-secondary flex items-center gap-1"><Clock size={10} /> {t.time}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan shrink-0 ml-2">
                <Brain size={14} />
              </div>
            </motion.div>
          ))}
          {tasks.filter(t => !t.done).length === 0 && (
            <p className="text-xs text-text-secondary text-center py-4">All tasks completed! 🎉</p>
          )}
        </div>
      </div>
    </aside>
  );
}
