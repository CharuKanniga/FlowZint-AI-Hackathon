import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, MessageSquare, Upload, Network, CheckSquare, BarChart2, Settings, Brain, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

const navItems = [
  { icon: Home, label: 'Home', path: '/dashboard/home' },
  { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/chat' },
  { icon: Upload, label: 'Uploads', path: '/dashboard/uploads' },
  { icon: Network, label: 'Memory Graph', path: '/dashboard/graph' },
  { icon: CheckSquare, label: 'Tasks', path: '/dashboard/tasks' },
  { icon: BarChart2, label: 'Analytics', path: '/dashboard/analytics' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useApp();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Derive avatar and name from user context, fallback gracefully
  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '';
  const avatar = user?.avatar || displayName[0]?.toUpperCase() || 'U';
  const plan = user?.plan || 'Free Plan';

  return (
    <aside className="w-64 glass-card border-r-0 border-r-white/5 flex flex-col hidden md:flex">
      <div className="p-6 flex items-center gap-3 border-b border-white/5">
        <Brain className="text-accent-cyan" size={28} />
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-text-secondary">
          SecondBrain
        </span>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${
                isActive
                  ? 'bg-accent-purple/20 text-white shadow-lg shadow-accent-purple/10 border border-accent-purple/30'
                  : 'text-text-secondary hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} className={isActive ? 'text-accent-cyan' : ''} />
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 w-1 h-8 bg-accent-cyan rounded-r-full"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-4 py-2 group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-accent-purple to-accent-cyan flex items-center justify-center text-white font-bold text-sm shrink-0">
            {avatar}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-semibold text-white truncate">{displayName}</span>
            <span className="text-xs text-text-secondary truncate">{plan}</span>
          </div>
          <button onClick={handleLogout} title="Logout" className="text-text-secondary hover:text-red-400 transition-colors shrink-0">
            <LogOut size={16} />
          </button>
        </div>
        {displayEmail && (
          <p className="text-xs text-text-secondary/60 px-4 mt-1 truncate">{displayEmail}</p>
        )}
      </div>
    </aside>
  );
}
