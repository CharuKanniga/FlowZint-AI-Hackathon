import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, User, Bell, PaintBucket, Cpu, Save, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const SettingsSection = ({ title, icon: Icon, children }) => (
  <div className="glass-card p-6 rounded-2xl border border-white/5 w-full">
    <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
      <div className="p-2 bg-white/5 rounded-lg text-accent-cyan shrink-0">
        <Icon size={20} />
      </div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
    </div>
    <div className="flex flex-col gap-6">{children}</div>
  </div>
);

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h4 className="text-sm font-medium text-white">{label}</h4>
        <p className="text-xs text-text-secondary mt-1">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-cyan shadow-[0_0_10px_rgba(6,182,212,0.3)_inset] peer-checked:shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
      </label>
    </div>
  );
}

export default function Settings() {
  const { user, settings, saveSettings } = useApp();
  const [saved, setSaved] = useState(false);

  const [localName, setLocalName] = useState(user?.name || '');
  const [localEmail, setLocalEmail] = useState(user?.email || '');
  const [localSettings, setLocalSettings] = useState({ ...settings });

  const toggleSetting = (key) => setLocalSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSave = () => {
    saveSettings({ ...localSettings, name: localName, email: localEmail });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const avatar = localName?.[0]?.toUpperCase() || 'U';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full min-h-full p-8 pb-16"
    >
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <header className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3">
          System Configuration <SettingsIcon className="text-text-secondary" size={32} />
        </h1>
        <p className="text-text-secondary mt-2 text-lg">Manage your profile, AI preferences, and security.</p>
      </header>

      <SettingsSection title="AI Preferences" icon={Cpu}>
        <Toggle
          label="Autonomous Task Generation"
          description="Allow SecondBrain AI to automatically create tasks based on your uploads."
          checked={!!localSettings.autonomousTasks}
          onChange={() => toggleSetting('autonomousTasks')}
        />
        <Toggle
          label="Proactive Insights"
          description="Receive background notifications when AI discovers new graph connections."
          checked={!!localSettings.proactiveInsights}
          onChange={() => toggleSetting('proactiveInsights')}
        />
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-white">AI Creativity Level: {localSettings.aiCreativity}%</label>
          <input
            type="range" min="0" max="100"
            value={localSettings.aiCreativity}
            onChange={e => setLocalSettings(prev => ({ ...prev, aiCreativity: Number(e.target.value) }))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
          />
          <div className="flex justify-between text-xs text-text-secondary">
            <span>Analytical</span><span>Creative</span>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Profile & Account" icon={User}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-accent-purple to-accent-cyan flex items-center justify-center text-white text-2xl font-bold border-2 border-[#020617] shadow-[0_0_20px_rgba(139,92,246,0.3)] shrink-0">
            {avatar}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">Display Name</label>
            <input
              type="text" value={localName} onChange={e => setLocalName(e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-accent-cyan"
            />
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Email Address</label>
            <input
              type="email" value={localEmail} onChange={e => setLocalEmail(e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-accent-cyan"
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Appearance" icon={PaintBucket}>
        <Toggle
          label="Enable Cinematic Animations"
          description="Toggle Framer Motion page transitions and background glowing effects."
          checked={!!localSettings.cinematicAnimations}
          onChange={() => toggleSetting('cinematicAnimations')}
        />
      </SettingsSection>

        <div className="flex justify-end mt-8">
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            className={`px-8 py-3 rounded-xl font-bold text-primary-bg flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all ${
              saved ? 'bg-green-400' : 'bg-accent-cyan hover:bg-white'
            }`}
          >
            {saved ? <><CheckCircle2 size={18} /> Saved!</> : <><Save size={18} /> Save Configuration</>}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
