import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, Command, Bot, X, FileText, CheckSquare } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import RightPanel from '../components/RightPanel';
import HomeView from './dashboard/HomeView';
import ChatView from './dashboard/ChatView';
import MemoryGraphView from './dashboard/MemoryGraphView';
import Uploads from './dashboard/Uploads';
import Tasks from './dashboard/Tasks';
import Analytics from './dashboard/Analytics';
import Settings from './dashboard/Settings';
import { useApp } from '../context/AppContext';

export default function Dashboard() {
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isAssistantHovered, setIsAssistantHovered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { uploads, tasks } = useApp();
  const navigate = useNavigate();

  // Handle keyboard shortcut for Command Center (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden animated-bg text-text-primary relative">
      <div className="scanline"></div>
      
      <Sidebar />
      
      <main className="flex-1 flex flex-col relative z-10 h-full overflow-hidden">
        
        {/* AI Command Center */}
        <header className="h-20 w-full flex items-center justify-center px-8 border-b border-white/5 bg-primary-bg/30 backdrop-blur-md">
          <div 
            onClick={() => setIsCommandOpen(true)}
            className="w-full max-w-2xl h-12 glass-card rounded-full flex items-center px-4 cursor-pointer hover:bg-white/10 transition-colors border border-accent-purple/30 shadow-[0_0_15px_rgba(139,92,246,0.15)] hover:shadow-[0_0_25px_rgba(139,92,246,0.3)] group"
          >
            <Sparkles className="text-accent-cyan mr-3 group-hover:animate-pulse" size={20} />
            <span className="flex-1 text-text-secondary text-sm group-hover:text-white transition-colors">
              Ask SecondBrain anything...
            </span>
            <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded text-xs text-text-secondary">
              <Command size={12} /> K
            </div>
          </div>
        </header>

        {/* Command Center Overlay */}
        <AnimatePresence>
          {isCommandOpen && (() => {
            // Build search results from real data
            const q = searchQuery.toLowerCase();
            const uploadResults = uploads
              .filter(u => u.filename?.toLowerCase().includes(q) || u.summary?.toLowerCase().includes(q) || u.concepts?.some(c => c.toLowerCase().includes(q)))
              .slice(0, 3)
              .map(u => ({ type: 'upload', label: u.filename, sub: u.summary?.slice(0, 60) + '…', path: '/dashboard/uploads' }));
            const taskResults = tasks
              .filter(t => t.title?.toLowerCase().includes(q) || t.category?.toLowerCase().includes(q))
              .slice(0, 3)
              .map(t => ({ type: 'task', label: t.title, sub: `${t.category} · ${t.priority}`, path: '/dashboard/tasks' }));
            const conceptResults = [...new Set(uploads.flatMap(u => u.concepts || []))]
              .filter(c => c.toLowerCase().includes(q))
              .slice(0, 4)
              .map(c => ({ type: 'concept', label: c, sub: 'Memory Node', path: '/dashboard/graph' }));
            const allResults = [...uploadResults, ...taskResults, ...conceptResults];

            const defaultActions = [
              { label: 'Summarize recent uploads', sub: 'AI Assistant', path: '/dashboard/chat' },
              { label: 'View Memory Graph', sub: 'Neural Network', path: '/dashboard/graph' },
              { label: 'Analyze productivity', sub: 'Analytics', path: '/dashboard/analytics' },
              { label: 'Generate new tasks', sub: 'Task Planner', path: '/dashboard/tasks' },
            ];

            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex pt-[10vh] justify-center"
                onClick={() => { setIsCommandOpen(false); setSearchQuery(''); }}
              >
                <motion.div
                  initial={{ y: -50, opacity: 0, scale: 0.95 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -20, opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  className="w-full max-w-3xl glass-card border border-accent-cyan/40 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.2)] h-fit max-h-[70vh] flex flex-col"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex items-center px-4 py-4 border-b border-white/10 shrink-0">
                    <Search className="text-accent-cyan mr-3" size={24} />
                    <input
                      autoFocus
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search documents, tasks, concepts..."
                      className="flex-1 bg-transparent border-none outline-none text-white text-lg placeholder:text-text-secondary/50"
                    />
                    <button onClick={() => { setIsCommandOpen(false); setSearchQuery(''); }} className="p-1 hover:bg-white/10 rounded-lg text-text-secondary hover:text-white">
                      <X size={20} />
                    </button>
                  </div>
                  <div className="p-2 overflow-y-auto">
                    {searchQuery && allResults.length > 0 ? (
                      <>
                        <div className="px-3 py-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">Search Results</div>
                        {allResults.map((r, i) => {
                          const Icon = r.type === 'upload' ? FileText : r.type === 'task' ? CheckSquare : Sparkles;
                          const color = r.type === 'upload' ? 'text-accent-cyan' : r.type === 'task' ? 'text-accent-purple' : 'text-green-400';
                          return (
                            <div key={i} onClick={() => { navigate(r.path); setIsCommandOpen(false); setSearchQuery(''); }}
                              className="px-4 py-3 hover:bg-accent-purple/20 rounded-xl cursor-pointer flex items-center gap-3 text-sm transition-colors group"
                            >
                              <Icon size={16} className={color} />
                              <div>
                                <div className="text-white font-medium group-hover:text-accent-cyan transition-colors">{r.label}</div>
                                <div className="text-xs text-text-secondary">{r.sub}</div>
                              </div>
                            </div>
                          );
                        })}
                      </>
                    ) : (
                      <>
                        <div className="px-3 py-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">Quick Actions</div>
                        {defaultActions.map((action, i) => (
                          <div key={i} onClick={() => { navigate(action.path); setIsCommandOpen(false); }}
                            className="px-4 py-3 hover:bg-accent-purple/20 rounded-xl cursor-pointer flex items-center gap-3 text-sm text-text-secondary hover:text-white transition-colors"
                          >
                            <Sparkles size={16} className="text-accent-purple" />
                            <div>
                              <div className="text-white font-medium">{action.label}</div>
                              <div className="text-xs text-text-secondary">{action.sub}</div>
                            </div>
                          </div>
                        ))}
                        {searchQuery && allResults.length === 0 && (
                          <div className="px-4 py-6 text-center text-text-secondary text-sm">
                            No results for "<span className="text-white">{searchQuery}</span>"
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        <div className="flex-1 overflow-y-auto relative min-h-0">
          <Routes>
            <Route path="/" element={<Navigate to="home" replace />} />
            <Route path="home" element={<HomeView />} />
            <Route path="chat" element={<ChatView />} />
            <Route path="graph" element={<MemoryGraphView />} />
            <Route path="uploads" element={<Uploads />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Routes>
        </div>
      </main>
      
      <RightPanel />

      {/* Floating AI Assistant Orb */}
      <motion.div 
        className="fixed bottom-8 right-8 z-50 cursor-pointer"
        onHoverStart={() => setIsAssistantHovered(true)}
        onHoverEnd={() => setIsAssistantHovered(false)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className="relative">
          {/* Breathing Aura */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full blur-xl"
          />
          
          <div className="w-16 h-16 rounded-full bg-[#020617] border border-accent-cyan/50 flex items-center justify-center relative z-10 orb-glow">
            <Bot size={28} className="text-white" style={{ animation: 'pulse-glow 3s infinite' }} />
          </div>

          <AnimatePresence>
            {isAssistantHovered && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: -10 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute right-full top-1/2 -translate-y-1/2 mr-4 glass-card px-4 py-2 rounded-xl whitespace-nowrap border-accent-cyan/30 flex items-center gap-2"
              >
                <Sparkles size={16} className="text-accent-cyan" />
                <span className="text-sm font-medium text-white">How can I help?</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

    </div>
  );
}
