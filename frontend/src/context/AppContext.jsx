import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // --- USER ---
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sb_user')) || null; }
    catch { return null; }
  });

  // --- NOTIFICATIONS ---
  const [notifications, setNotifications] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sb_notifications')) || []; }
    catch { return []; }
  });

  // --- TASKS ---
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sb_tasks')) || [
      { id: 1, title: 'Review React Hooks Optimization', category: 'Frontend', priority: 'Medium', progress: 30, time: 'Tomorrow', done: false },
      { id: 2, title: 'Study Microservices Architecture', category: 'System Design', priority: 'High', progress: 65, time: 'Today', done: false },
      { id: 3, title: 'Practice Algorithm Patterns', category: 'Data Structures', priority: 'Low', progress: 0, time: 'This Week', done: false },
    ]; }
    catch { return []; }
  });

  // --- UPLOADS ---
  const [uploads, setUploads] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sb_uploads')) || []; }
    catch { return []; }
  });

  // --- SETTINGS ---
  const [settings, setSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sb_settings')) || {
      autonomousTasks: true,
      proactiveInsights: true,
      cinematicAnimations: true,
      aiCreativity: 70,
    }; }
    catch { return {}; }
  });

  // Persist to localStorage whenever state changes
  useEffect(() => { if (user) localStorage.setItem('sb_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('sb_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('sb_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('sb_uploads', JSON.stringify(uploads)); }, [uploads]);
  useEffect(() => { localStorage.setItem('sb_settings', JSON.stringify(settings)); }, [settings]);

  // --- DERIVED ANALYTICS ---
  const analytics = {
    uploadsCount: uploads.length,
    tasksCompleted: tasks.filter(t => t.done).length,
    tasksTotal: tasks.length,
    knowledgeNodes: uploads.reduce((sum, u) => sum + (u.concepts?.length || 0), 0),
    productivityScore: Math.min(100, 60 + uploads.length * 5 + tasks.filter(t => t.done).length * 3),
    aiInteractions: notifications.length,
  };

  // --- ACTIONS ---
  const login = (userData) => {
    const u = { ...userData, avatar: userData.name?.[0]?.toUpperCase() || 'U', plan: 'Pro Plan' };
    setUser(u);
    localStorage.setItem('sb_user', JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sb_user');
  };

  const addNotification = (msg, type = 'ai') => {
    const n = { id: Date.now(), message: msg, type, time: 'Just now', read: false };
    setNotifications(prev => [n, ...prev.slice(0, 19)]);
  };

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const clearNotifications = () => setNotifications([]);

  const addTask = (task) => {
    const t = { id: Date.now(), progress: 0, done: false, priority: 'Medium', time: 'This Week', ...task };
    setTasks(prev => [t, ...prev]);
  };

  const updateTask = (id, updates) => setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  const deleteTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));
  const completeTask = (id) => updateTask(id, { done: true, progress: 100 });

  const addUpload = (doc) => {
    setUploads(prev => [doc, ...prev]);
    addNotification(`AI summarized "${doc.filename}" — ${doc.concepts?.length || 0} nodes added`, 'upload');
    // Auto-generate tasks from concepts
    if (settings.autonomousTasks && doc.concepts?.length > 0) {
      doc.concepts.slice(0, 2).forEach(concept => {
        addTask({ title: `Review ${concept}`, category: 'AI Generated', priority: 'Medium', time: 'This Week' });
      });
      addNotification(`${doc.concepts.slice(0, 2).length} new tasks auto-generated from upload`, 'task');
    }
  };

  const saveSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    if (newSettings.name && user) setUser(prev => ({ ...prev, name: newSettings.name, avatar: newSettings.name[0].toUpperCase() }));
    if (newSettings.email && user) setUser(prev => ({ ...prev, email: newSettings.email }));
    addNotification('System configuration saved successfully', 'system');
  };

  return (
    <AppContext.Provider value={{
      user, login, logout,
      notifications, addNotification, markAllRead, clearNotifications,
      tasks, addTask, updateTask, deleteTask, completeTask,
      uploads, addUpload,
      analytics,
      settings, saveSettings,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
