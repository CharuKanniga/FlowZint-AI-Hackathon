import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, FileText, Sparkles, CheckCircle2, Loader2, Network } from 'lucide-react';
import axios from 'axios';
import { useApp } from '../../context/AppContext';

export default function Uploads() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef(null);
  const { addUpload, uploads } = useApp();

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = async (file) => {
    setUploadStatus('processing');
    setStatusMessage('Analyzing PDF structure...');
    
    const formData = new FormData();
    formData.append('file', file);

    // Setup cycling messages in case OCR takes a long time
    const messages = [
      'Analyzing PDF structure...',
      'Extracting text and scanning images...',
      'Switching to OCR mode if necessary...',
      'Generating AI intelligence...',
      'Extracting actionable insights...',
      'Mapping concept relationships...'
    ];
    let msgIndex = 0;
    const msgInterval = setInterval(() => {
      msgIndex = (msgIndex + 1) % messages.length;
      setStatusMessage(messages[msgIndex]);
    }, 2500);

    try {
      const response = await axios.post('http://localhost:5000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      clearInterval(msgInterval);
      setStatusMessage('Generating AI memory nodes...');
      await new Promise(r => setTimeout(r, 600));

      const data = response.data;
      
      const newDoc = {
        id: Date.now(),
        filename: data.filename,
        summary: data.summary,
        concepts: data.concepts || [],
        insights: data.insights || [],
        time: 'Just now'
      };

      addUpload(newDoc);
      setUploadStatus('success');
      setStatusMessage('Intelligence successfully integrated!');
      
      // Reset back to idle after a few seconds
      setTimeout(() => {
        setUploadStatus('idle');
      }, 3000);
      
    } catch (error) {
      clearInterval(msgInterval);
      console.error(error);
      setUploadStatus('error');
      setStatusMessage(error.response?.data?.error || 'Failed to process document.');
      
      setTimeout(() => {
        setUploadStatus('idle');
      }, 4000);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 max-w-5xl mx-auto h-full flex flex-col overflow-y-auto"
    >
      <header className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3">
          Knowledge Upload Center <Sparkles className="text-accent-cyan animate-pulse" size={32} />
        </h1>
        <p className="text-text-secondary mt-2 text-lg">Upload documents to expand your AI memory network.</p>
      </header>

      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileSelect}
        className="hidden" 
        accept=".pdf,.txt,.docx,.md"
      />

      {/* Upload Zone */}
      <div 
        className={`relative glass-card border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center transition-all duration-300 group overflow-hidden ${
          isDragging ? 'border-accent-cyan bg-accent-cyan/10' : 'border-white/20 hover:border-accent-purple/50'
        } ${uploadStatus === 'processing' ? 'border-accent-purple bg-accent-purple/5' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent-cyan/5 rounded-3xl pointer-events-none" />
        
        <AnimatePresence mode="wait">
          {uploadStatus === 'idle' && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center relative z-10 w-full"
            >
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                <UploadIcon size={36} className="text-accent-cyan group-hover:text-accent-purple transition-colors" />
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">Drag & Drop Files Here</h3>
              <p className="text-text-secondary mb-8 text-center max-w-md">
                Support for PDF, TXT, DOCX, and MD files. The AI will automatically extract and categorize insights.
              </p>
              
              <button 
                onClick={() => fileInputRef.current.click()}
                className="px-8 py-3 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-xl font-semibold text-white shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all hover:-translate-y-1"
              >
                Browse Files
              </button>
            </motion.div>
          )}

          {uploadStatus === 'processing' && (
            <motion.div 
              key="processing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center relative z-10 py-8"
            >
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-accent-cyan rounded-full blur-xl opacity-50 animate-pulse" />
                <div className="w-20 h-20 rounded-full bg-[#020617] border border-accent-cyan flex items-center justify-center relative z-10 shadow-[0_0_20px_rgba(6,182,212,0.5)]">
                  <Loader2 size={36} className="text-accent-cyan animate-spin" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2 animate-pulse">{statusMessage}</h3>
              <p className="text-accent-cyan text-sm">Please wait while SecondBrain integrates this data.</p>
            </motion.div>
          )}

          {uploadStatus === 'success' && (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center relative z-10 py-8"
            >
              <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                <CheckCircle2 size={40} className="text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{statusMessage}</h3>
            </motion.div>
          )}

          {uploadStatus === 'error' && (
            <motion.div 
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center relative z-10 py-8"
            >
              <div className="w-20 h-20 rounded-full bg-red-500/20 border border-red-500/50 flex items-center justify-center mb-6">
                <UploadIcon size={40} className="text-red-400 rotate-180" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Upload Failed</h3>
              <p className="text-red-400 text-sm text-center max-w-md">{statusMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Dynamic AI Summaries */}
      <div className="mt-12">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <FileText className="text-accent-purple" size={20} />
          Recently Processed Intelligence
        </h3>
        
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence>
            {uploads.length === 0 && uploadStatus === 'idle' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="text-text-secondary text-sm glass-card p-6 rounded-xl text-center"
              >
                No documents uploaded yet.
              </motion.div>
            )}
            
            {uploads.map((doc, i) => (
              <motion.div 
                key={doc.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 rounded-2xl relative overflow-hidden group border border-white/10 hover:border-accent-cyan/30"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-accent-cyan to-accent-purple" />
                
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white/5 rounded-xl text-accent-cyan shadow-[0_0_15px_rgba(6,182,212,0.1)]">
                      <FileText size={24} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-lg">{doc.filename}</h4>
                      <span className="text-xs text-text-secondary">{doc.time}</span>
                    </div>
                  </div>
                  <CheckCircle2 size={24} className="text-green-400" />
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h5 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Sparkles size={14} className="text-accent-purple" /> AI Summary
                    </h5>
                    <p className="text-sm text-white/90 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                      {doc.summary}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 flex items-center gap-1">
                        <Network size={14} className="text-accent-cyan" /> Generated Nodes
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {doc.concepts.map((concept, idx) => (
                          <span key={idx} className="px-3 py-1 bg-accent-cyan/10 border border-accent-cyan/30 rounded-full text-xs text-accent-cyan font-medium">
                            {concept}
                          </span>
                        ))}
                        {doc.concepts.length === 0 && <span className="text-xs text-text-secondary">No concepts extracted.</span>}
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Key Insights</h5>
                      <ul className="space-y-1">
                        {doc.insights.map((insight, idx) => (
                          <li key={idx} className="text-xs text-text-secondary flex items-start gap-2">
                            <span className="text-accent-purple mt-0.5">•</span>
                            <span>{insight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
