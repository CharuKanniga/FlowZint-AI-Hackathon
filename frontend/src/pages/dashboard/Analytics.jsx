import { motion } from 'framer-motion';
import { BarChart2, Activity, Target, BrainCircuit } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Analytics() {
  const { analytics } = useApp();
  const lineChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        fill: true,
        label: 'Focus Score',
        data: [65, 78, 90, 81, 86, 95, 100],
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#06b6d4',
      },
      {
        fill: true,
        label: 'Tasks Completed',
        data: [40, 55, 60, 45, 70, 80, 85],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#8b5cf6',
      }
    ],
  };

  const barChartData = {
    labels: ['React', 'System Design', 'Algorithms', 'Python', 'DevOps'],
    datasets: [
      {
        label: 'Hours Spent',
        data: [12, 19, 15, 8, 5],
        backgroundColor: [
          'rgba(6, 182, 212, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(16, 185, 129, 0.8)'
        ],
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: 'rgba(255,255,255,0.7)' }
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: 'rgba(255,255,255,0.5)' }
      },
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: 'rgba(255,255,255,0.5)' }
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 max-w-7xl mx-auto h-full flex flex-col overflow-y-auto"
    >
      <header className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3">
          Performance Intelligence <BarChart2 className="text-accent-cyan" size={32} />
        </h1>
        <p className="text-text-secondary mt-2 text-lg">AI-driven analytics on your productivity and learning metrics.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { title: 'Productivity Score', value: `${analytics.productivityScore}%`, icon: BrainCircuit, color: 'text-accent-purple' },
          { title: 'Knowledge Nodes', value: String(analytics.knowledgeNodes), icon: Target, color: 'text-accent-cyan' },
          { title: 'Tasks Completed', value: `${analytics.tasksCompleted}/${analytics.tasksTotal}`, icon: Activity, color: 'text-green-400' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            whileHover={{ y: -5 }}
            className="glass-card p-6 rounded-2xl relative overflow-hidden group"
          >
            <div className={`absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity ${stat.color}`}>
              <stat.icon size={48} className="blur-xl absolute" />
              <stat.icon size={24} className="relative z-10" />
            </div>
            <p className="text-sm text-text-secondary font-medium tracking-wide mb-2 relative z-10">{stat.title}</p>
            <h3 className="text-3xl font-bold text-white relative z-10">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-6 rounded-2xl border-t-4 border-t-accent-cyan h-96">
          <h3 className="text-lg font-bold text-white mb-6">Productivity Timeline</h3>
          <div className="h-72">
            <Line options={chartOptions} data={lineChartData} />
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border-t-4 border-t-accent-purple h-96">
          <h3 className="text-lg font-bold text-white mb-6">Knowledge Distribution</h3>
          <div className="h-72">
            <Bar options={chartOptions} data={barChartData} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
