import { motion } from 'framer-motion';
import { CheckSquare, Clock, AlertCircle, Sparkles, Zap, Trash2, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const priorityStyle = {
  High: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  Medium: 'text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20',
  Low: 'text-text-secondary bg-white/5 border-white/10',
};

export default function Tasks() {
  const { tasks, completeTask, deleteTask, analytics } = useApp();

  return (
    <div className="p-8 max-w-6xl mx-auto h-full flex flex-col overflow-y-auto">
      <header className="mb-10 flex justify-between items-end">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3">
            AI Task Intelligence <Zap className="text-accent-purple" size={32} />
          </h1>
          <p className="text-text-secondary mt-2 text-lg">Autonomous task planner based on your learning objectives.</p>
        </motion.div>
        <div className="hidden md:flex items-center gap-3 glass-card px-4 py-2 rounded-xl">
          <span className="text-accent-cyan font-bold">{analytics.tasksCompleted}</span>
          <span className="text-text-secondary text-sm">/ {analytics.tasksTotal} done</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Tasks */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-white">Active Priorities</h3>
            <span className="text-xs bg-accent-purple/20 text-accent-purple px-3 py-1 rounded-full font-bold">
              {tasks.filter(t => !t.done && t.priority === 'High').length} High Priority
            </span>
          </div>

          {tasks.length === 0 && (
            <div className="glass-card p-8 rounded-2xl text-center text-text-secondary">
              <Sparkles size={32} className="mx-auto mb-3 text-accent-purple opacity-50" />
              Upload a document to auto-generate AI tasks.
            </div>
          )}

          {tasks.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -3, scale: 1.005 }}
              className={`glass-card p-5 rounded-2xl border-l-4 group relative overflow-hidden transition-opacity ${
                task.done ? 'opacity-50 border-l-green-500' : 'border-l-accent-purple'
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-accent-purple/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                  <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1 block">{task.category}</span>
                  <h4 className={`font-bold text-lg ${task.done ? 'line-through text-text-secondary' : 'text-white'}`}>{task.title}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${priorityStyle[task.priority] || priorityStyle.Medium}`}>
                    {task.priority === 'High' && <AlertCircle size={12} />}
                    {task.priority}
                  </div>
                </div>
              </div>

              <div className="mb-4 relative z-10">
                <div className="flex justify-between text-xs text-text-secondary mb-1.5">
                  <span>Progress</span>
                  <span className="text-accent-cyan font-bold">{task.progress}%</span>
                </div>
                <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full relative transition-all duration-500"
                    style={{ width: `${task.progress}%` }}
                  >
                    <div className="absolute top-0 right-0 bottom-0 w-10 bg-white/30 blur-md animate-pulse" />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-text-secondary relative z-10 pt-2 border-t border-white/5">
                <span className="flex items-center gap-1"><Clock size={14} /> {task.time}</span>
                <div className="flex gap-2">
                  {!task.done && (
                    <button
                      onClick={() => completeTask(task.id)}
                      className="flex items-center gap-1 text-green-400 hover:text-white transition-colors bg-green-400/10 hover:bg-green-400/20 px-2 py-1 rounded-lg"
                    >
                      <CheckCircle2 size={14} /> Done
                    </button>
                  )}
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="flex items-center gap-1 text-red-400 hover:text-white transition-colors bg-red-400/10 hover:bg-red-400/20 px-2 py-1 rounded-lg"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* AI Timeline */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden h-fit">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent-cyan/10 blur-3xl rounded-full" />
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <CheckSquare className="text-accent-cyan" size={20} />
            Completion Log
          </h3>
          <div className="space-y-4">
            {tasks.filter(t => t.done).length === 0 ? (
              <p className="text-xs text-text-secondary text-center py-4">Complete tasks to build your log.</p>
            ) : (
              tasks.filter(t => t.done).slice(0, 5).map(t => (
                <div key={t.id} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={12} className="text-green-400" />
                  </div>
                  <div>
                    <span className="text-white text-xs font-medium">{t.title}</span>
                    <p className="text-text-secondary text-[10px]">Completed</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
