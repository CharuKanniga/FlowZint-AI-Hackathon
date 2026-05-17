import { useCallback, useMemo, useState, useEffect } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Network, Sparkles, Brain, Cpu, Code, BookOpen, Loader2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useApp } from '../../context/AppContext';

// --- Icon Map by group ---
const groupIcons = {
  frontend: Code,
  backend: Cpu,
  theory: BookOpen,
  tool: Network,
  default: Brain,
};

// --- Custom Cinematic Node ---
const CustomNode = ({ data }) => {
  const Icon = groupIcons[data.group] || groupIcons.default;
  const isHighlight = data.highlight;

  return (
    <motion.div
      whileHover={{ scale: 1.06 }}
      className={`relative rounded-2xl glass-card border p-4 min-w-[150px] flex items-center gap-3 cursor-pointer ${
        isHighlight
          ? 'border-accent-cyan/60 shadow-[0_0_30px_rgba(6,182,212,0.35)]'
          : 'border-white/10 hover:border-accent-purple/40'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-accent-purple !border-none" />

      {isHighlight && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-accent-cyan/15 to-accent-purple/15 blur-xl -z-10" />
      )}

      <div className={`p-2 rounded-xl shrink-0 ${isHighlight ? 'bg-accent-cyan/20 text-accent-cyan' : 'bg-white/5 text-text-secondary'}`}>
        <Icon size={18} />
      </div>
      <div>
        <div className="text-sm font-bold text-white leading-tight">{data.label}</div>
        {data.group && <div className="text-[10px] text-text-secondary uppercase tracking-wider mt-0.5">{data.group}</div>}
      </div>

      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-accent-cyan !border-none" />
    </motion.div>
  );
};

// --- Fallback static nodes shown when no uploads exist ---
const fallbackNodes = [
  { id: 'sb', position: { x: 350, y: 50 }, type: 'custom', data: { label: 'SecondBrain AI', group: 'default', highlight: true } },
  { id: 'up', position: { x: 150, y: 200 }, type: 'custom', data: { label: 'Upload Docs', group: 'tool', highlight: false } },
  { id: 'ai', position: { x: 550, y: 200 }, type: 'custom', data: { label: 'AI Analysis', group: 'theory', highlight: true } },
  { id: 'mem', position: { x: 350, y: 360 }, type: 'custom', data: { label: 'Memory Network', group: 'backend', highlight: false } },
];
const fallbackEdges = [
  { id: 'e1', source: 'sb', target: 'up', animated: true, style: { stroke: '#06b6d4', strokeWidth: 2 } },
  { id: 'e2', source: 'sb', target: 'ai', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e3', source: 'up', target: 'mem', style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1.5 } },
  { id: 'e4', source: 'ai', target: 'mem', animated: true, style: { stroke: '#06b6d4', strokeWidth: 2 } },
];

function buildFlowFromAI(aiNodes, aiEdges) {
  // Auto-layout: arrange nodes in a radial pattern
  const centerX = 400, centerY = 300;
  const radius = 200;

  const flowNodes = aiNodes.map((n, i) => {
    const angle = (2 * Math.PI * i) / aiNodes.length;
    const x = n.highlight ? centerX - 80 : centerX + Math.cos(angle) * radius;
    const y = n.highlight ? centerY - 40 : centerY + Math.sin(angle) * radius * 0.8;
    return {
      id: n.id,
      position: { x, y },
      type: 'custom',
      data: { label: n.label, group: n.group, highlight: !!n.highlight }
    };
  });

  // Find highlight nodes and push them toward center more
  let highlightCount = 0;
  const positioned = flowNodes.map(n => {
    if (n.data.highlight) {
      const offsets = [{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 100, y: -120 }];
      const pos = offsets[highlightCount % offsets.length];
      highlightCount++;
      return { ...n, position: { x: centerX - 80 + pos.x, y: centerY - 60 + pos.y } };
    }
    return n;
  });

  const edgeStyle = {
    animated: { stroke: '#06b6d4', strokeWidth: 2, filter: 'drop-shadow(0 0 4px #06b6d4)' },
    static: { stroke: 'rgba(255,255,255,0.18)', strokeWidth: 1.5 },
  };

  const flowEdges = aiEdges.map((e, i) => ({
    id: `e${i}`,
    source: e.source,
    target: e.target,
    animated: !!e.animated,
    label: e.label || '',
    labelStyle: { fill: 'rgba(255,255,255,0.5)', fontSize: 10 },
    style: e.animated ? edgeStyle.animated : edgeStyle.static,
  }));

  return { nodes: positioned, edges: flowEdges };
}

export default function MemoryGraphView() {
  const { uploads } = useApp();
  const [nodes, setNodes, onNodesChange] = useNodesState(fallbackNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(fallbackEdges);
  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);
  const [graphStatus, setGraphStatus] = useState('idle'); // idle | loading | ready | error
  const [statusMsg, setStatusMsg] = useState('');

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } }, eds)),
    [setEdges]
  );

  const buildGraph = async () => {
    if (uploads.length === 0) {
      setGraphStatus('idle');
      setNodes(fallbackNodes);
      setEdges(fallbackEdges);
      return;
    }

    // Gather all concepts and summaries from uploads
    const allConcepts = [...new Set(uploads.flatMap(u => u.concepts || []))];
    const allSummaries = uploads.map(u => u.summary).filter(Boolean);

    if (allConcepts.length === 0) return;

    setGraphStatus('loading');
    setStatusMsg('Analyzing neural pathways...');

    try {
      const msgs = [
        'Analyzing neural pathways...',
        'Inferring semantic relationships...',
        'Optimizing knowledge graph...',
        'Generating memory nodes...'
      ];
      let mi = 0;
      const interval = setInterval(() => { mi = (mi + 1) % msgs.length; setStatusMsg(msgs[mi]); }, 2000);

      const response = await axios.post('http://localhost:5000/graph', {
        concepts: allConcepts,
        summaries: allSummaries,
      });

      clearInterval(interval);

      const { nodes: aiNodes, edges: aiEdges } = response.data;
      const { nodes: flowNodes, edges: flowEdges } = buildFlowFromAI(aiNodes, aiEdges);
      setNodes(flowNodes);
      setEdges(flowEdges);
      setGraphStatus('ready');
    } catch (err) {
      console.error('[Graph] Error:', err);
      setGraphStatus('error');
      setStatusMsg('Failed to generate graph. Using cached view.');
    }
  };

  // Auto-build whenever uploads change
  useEffect(() => {
    buildGraph();
  }, [uploads.length]);

  return (
    <div className="h-full w-full flex flex-col relative overflow-hidden bg-[#020617]">
      {/* Dot grid background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #8b5cf6 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#020617]/50 to-[#020617] pointer-events-none z-10" />

      {/* Header Overlay */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="absolute top-6 left-6 z-20 glass-card p-4 rounded-xl flex items-center gap-4 border-l-4 border-l-accent-cyan"
      >
        <div className="relative">
          <div className="absolute inset-0 bg-accent-cyan rounded-lg blur-md opacity-50 animate-pulse" />
          <div className="p-2 bg-black/50 rounded-lg text-accent-cyan relative z-10">
            <Network size={24} />
          </div>
        </div>
        <div>
          <h2 className="text-white font-bold tracking-wide">Neural Memory Network</h2>
          <p className="text-xs text-accent-cyan font-medium flex items-center gap-1">
            <Sparkles size={12} />
            {uploads.length > 0 ? `${uploads.length} document${uploads.length > 1 ? 's' : ''} in memory` : 'Upload docs to evolve the graph'}
          </p>
        </div>

        <button
          onClick={buildGraph}
          disabled={graphStatus === 'loading'}
          className="ml-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-text-secondary hover:text-white transition-colors disabled:opacity-50"
          title="Regenerate graph"
        >
          <RefreshCw size={16} className={graphStatus === 'loading' ? 'animate-spin' : ''} />
        </button>
      </motion.div>

      {/* AI Loading Overlay */}
      <AnimatePresence>
        {graphStatus === 'loading' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-20 glass-card px-6 py-3 rounded-full flex items-center gap-3 border border-accent-purple/30 shadow-[0_0_20px_rgba(139,92,246,0.2)]"
          >
            <Loader2 size={16} className="text-accent-cyan animate-spin" />
            <span className="text-sm text-white font-medium animate-pulse">{statusMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* React Flow Canvas */}
      <div className="flex-1 w-full h-full relative z-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          minZoom={0.2}
          maxZoom={2}
          className="dark"
        >
          <Controls className="bg-white/5 border border-white/10 text-white fill-white rounded-lg overflow-hidden shadow-2xl" showInteractive={false} />
          <MiniMap
            nodeColor={(node) => node.data.highlight ? '#06b6d4' : 'rgba(255,255,255,0.2)'}
            maskColor="rgba(2, 6, 23, 0.8)"
            className="glass-card !border-white/10 !rounded-xl overflow-hidden shadow-2xl"
          />
          <Background color="rgba(255,255,255,0.04)" gap={20} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
}
