import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, CheckCircle2, TrendingUp, Sparkles, Activity, Zap, Brain, Link as LinkIcon, Command } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';

const AnimatedStatCard = ({ title, value, trend, icon: Icon, colorClass, delay }) => {
  const [count, setCount] = useState(0);
  const target = parseInt(String(value).replace(/[^0-9]/g, '')) || 0;

  useEffect(() => {
    let start = 0;
    const duration = 1800;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.ceil(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target]);

  const displayValue = String(value).includes('%') ? `${count}%`
    : String(value).includes('/') ? `${count}/${String(value).split('/')[1]}`
    : count;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -5, scale: 1.02 }}
      className="glass-card glow-border p-6 rounded-2xl flex items-start justify-between group relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative z-10">
        <p className="text-text-secondary text-sm mb-1 font-medium tracking-wide">{title}</p>
        <h3 className="text-3xl font-bold text-white mb-2 tracking-tight">{displayValue}</h3>
        <span className={`text-xs font-semibold ${colorClass} flex items-center gap-1 bg-white/5 px-2 py-1 rounded-full w-fit`}>
          <TrendingUp size={12} /> {trend}
        </span>
      </div>
      <div className="relative z-10">
        <div className={`absolute inset-0 blur-xl opacity-50 ${colorClass.replace('text-', 'bg-')}`} />
        <div className={`p-3 rounded-xl bg-white/5 ${colorClass} border border-white/10 relative z-10`}>
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function HomeView() {
  const { user, analytics, uploads, tasks, addNotification } = useApp();
  const navigate = useNavigate();
  const displayName = user?.name || 'User';

  const [activities, setActivities] = useState([
    { id: 1, text: "AI connected 'React Flow' to 'System Design'", time: 'Just now', icon: LinkIcon, color: 'text-accent-purple' },
    { id: 2, text: 'Roadmap optimized for Interview Prep', time: '2m ago', icon: Zap, color: 'text-accent-cyan' },
    { id: 3, text: 'Focus score improved by 12%', time: '15m ago', icon: TrendingUp, color: 'text-green-400' },
  ]);

  // Inject real upload activity when uploads change
  useEffect(() => {
    if (uploads.length > 0) {
      const latest = uploads[0];
      setActivities(prev => [
        { id: Date.now(), text: `AI summarized "${latest.filename}" — ${latest.concepts?.length || 0} nodes created`, time: 'Just now', icon: Brain, color: 'text-accent-cyan' },
        ...prev.slice(0, 3)
      ]);
    }
  }, [uploads.length]);

  // Inject task completion activity
  const completedTasks = tasks.filter(t => t.done);
  useEffect(() => {
    if (completedTasks.length > 0) {
      const last = completedTasks[completedTasks.length - 1];
      setActivities(prev => [
        { id: Date.now() + 1, text: `Task "${last.title}" marked complete`, time: 'Just now', icon: CheckCircle2, color: 'text-green-400' },
        ...prev.slice(0, 3)
      ]);
    }
  }, [completedTasks.length]);

  const aiStatusMsg = analytics.uploadsCount > 0
    ? `Your AI system processed ${analytics.knowledgeNodes} knowledge nodes from ${analytics.uploadsCount} document${analytics.uploadsCount > 1 ? 's' : ''}.`
    : 'Your AI memory network is ready. Upload a document to begin.';

  return (
    <div className="p-8 pb-32 max-w-7xl mx-auto">
      {/* Dynamic Greeting */}
      <header className="mb-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-2">
          <h1 className="text-4xl md:text-5xl font-bold text-white flex items-center gap-3">
            {getGreeting()}, {displayName} <Sparkles className="text-accent-purple animate-pulse" size={36} />
          </h1>
          <div className="flex items-center gap-2 mt-2 bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan px-4 py-2 rounded-full w-fit">
            <Activity size={16} className="animate-pulse" />
            <span className="text-sm font-medium">{aiStatusMsg}</span>
          </div>
        </motion.div>
      </header>

      {/* Animated Stat Cards — Real Data */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <AnimatedStatCard title="Productivity Score" value={`${analytics.productivityScore}/100`} trend={`${analytics.tasksCompleted} tasks done`} icon={Zap} colorClass="text-accent-cyan" delay={0.1} />
        <AnimatedStatCard title="Tasks Completed" value={analytics.tasksCompleted} trend={`${analytics.tasksTotal - analytics.tasksCompleted} remaining`} icon={CheckCircle2} colorClass="text-accent-purple" delay={0.2} />
        <AnimatedStatCard title="Knowledge Nodes" value={analytics.knowledgeNodes} trend={`${analytics.uploadsCount} docs processed`} icon={Brain} colorClass="text-white" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Quick Actions */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Command size={20} className="text-accent-purple" />
            <h2 className="text-xl font-bold text-white">Command Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/dashboard/uploads')}
              className="glass-card p-8 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-accent-purple/50 transition-colors group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-accent-purple/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-16 h-16 rounded-full bg-accent-purple/10 border border-accent-purple/30 flex items-center justify-center text-accent-purple group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all relative z-10">
                <Upload size={28} />
              </div>
              <span className="text-white font-semibold relative z-10">Upload Knowledge</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/dashboard/chat')}
              className="glass-card p-8 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-accent-cyan/50 transition-colors group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-accent-cyan/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-16 h-16 rounded-full bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center text-accent-cyan group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all relative z-10">
                <Sparkles size={28} />
              </div>
              <span className="text-white font-semibold relative z-10">Ask AI Assistant</span>
            </motion.button>
          </div>
        </section>

        {/* Live AI Activity Feed */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Activity size={20} className="text-accent-cyan" />
            <h2 className="text-xl font-bold text-white">Live Intelligence Feed</h2>
          </div>
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden border-t-2 border-t-accent-cyan/50">
            <div className="absolute top-0 right-0 p-4">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-cyan opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-accent-cyan"></span>
              </span>
            </div>
            <div className="space-y-6 mt-4">
              <AnimatePresence>
                {activities.map((act) => (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, x: -20, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex gap-4 items-start"
                  >
                    <div className="relative">
                      <div className={`p-2 rounded-full bg-white/5 border border-white/10 ${act.color} relative z-10`}>
                        <act.icon size={16} />
                      </div>
                      <div className="absolute top-8 bottom-[-24px] left-1/2 -translate-x-1/2 w-[1px] bg-white/10 last:hidden" />
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="text-white font-medium text-sm mb-1">{act.text}</p>
                      <p className="text-xs text-text-secondary">{act.time}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
