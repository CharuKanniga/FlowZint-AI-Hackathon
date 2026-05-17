import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bot, Zap, Brain, Sparkles, ChevronRight } from 'lucide-react';

const FloatingElement = ({ children, delay = 0, y = 20 }) => (
  <motion.div
    initial={{ y: 0 }}
    animate={{ y: [-y, y, -y] }}
    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay }}
    className="absolute hidden md:block"
  >
    {children}
  </motion.div>
);

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="glass-card p-6 rounded-2xl flex flex-col items-start gap-4 hover:bg-white/10 transition-colors"
  >
    <div className="p-3 bg-accent-purple/20 rounded-xl text-accent-cyan">
      <Icon size={24} />
    </div>
    <h3 className="text-xl font-semibold text-white">{title}</h3>
    <p className="text-text-secondary leading-relaxed">{description}</p>
  </motion.div>
);

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden relative">
      {/* Floating Background Elements */}
      <FloatingElement delay={0} y={15}>
        <div className="w-64 h-64 bg-accent-purple/10 rounded-full blur-3xl absolute top-20 left-20" />
      </FloatingElement>
      <FloatingElement delay={2} y={25}>
        <div className="w-72 h-72 bg-accent-cyan/10 rounded-full blur-3xl absolute bottom-20 right-20" />
      </FloatingElement>

      <nav className="container mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2">
          <Brain className="text-accent-cyan" size={32} />
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-text-secondary">
            SecondBrain
          </span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-6 py-2 rounded-full font-medium text-white hover:text-accent-cyan transition-colors">
            Login
          </Link>
          <Link to="/signup" className="px-6 py-2 rounded-full font-medium glass-button text-white flex items-center gap-2">
            Start Free <ChevronRight size={16} />
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-6 pt-24 pb-32 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 text-accent-cyan text-sm font-medium"
          >
            <Sparkles size={16} /> Welcome to the future of productivity
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-bold tracking-tight mb-8"
          >
            Your Intelligent <br/>
            <span className="text-gradient">Memory OS</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-text-secondary mb-12 max-w-2xl mx-auto leading-relaxed"
          >
            An AI-powered productivity and memory operating system that helps humans think, organize, automate, and achieve more.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col md:flex-row justify-center gap-6"
          >
            <Link to="/signup" className="px-8 py-4 rounded-full font-semibold text-lg bg-gradient-to-r from-accent-purple to-accent-cyan text-white shadow-lg shadow-accent-purple/25 hover:shadow-accent-purple/40 transition-all hover:-translate-y-1">
              Start Free Trial
            </Link>
            <button className="px-8 py-4 rounded-full font-semibold text-lg glass-button flex items-center justify-center gap-2">
              Watch Demo <Zap size={20} className="text-accent-cyan" />
            </button>
          </motion.div>
        </div>

        {/* Features Preview */}
        <div className="mt-32 grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <FeatureCard 
            icon={Brain}
            title="Memory Graph"
            description="Visually connect concepts, notes, and goals in an interactive AI-powered knowledge map."
            delay={0.2}
          />
          <FeatureCard 
            icon={Bot}
            title="AI Executive Assistant"
            description="Proactive intelligent agent that automates planning, summarizes documents, and generates workflows."
            delay={0.4}
          />
          <FeatureCard 
            icon={Zap}
            title="Predictive Analytics"
            description="Track productivity scores, focus time, and get real-time optimization insights."
            delay={0.6}
          />
        </div>
      </main>
    </div>
  );
}
