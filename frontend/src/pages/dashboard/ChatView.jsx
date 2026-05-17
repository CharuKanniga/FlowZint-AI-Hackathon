import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, BookOpen, Sparkles } from 'lucide-react';
import axios from 'axios';
import { useApp } from '../../context/AppContext';

const TypewriterMessage = ({ content }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    const intervalId = setInterval(() => {
      setDisplayedText(content.slice(0, i));
      i++;
      if (i > content.length) clearInterval(intervalId);
    }, 12);
    return () => clearInterval(intervalId);
  }, [content]);

  return <span style={{ whiteSpace: 'pre-wrap' }}>{displayedText}</span>;
};

function buildKnowledgeContext(uploads) {
  if (!uploads || uploads.length === 0) return '';
  return uploads.map(u =>
    `Document: ${u.filename}\nSummary: ${u.summary || ''}\nConcepts: ${(u.concepts || []).join(', ')}\nInsights: ${(u.insights || []).join(' | ')}`
  ).join('\n\n');
}

export default function ChatView() {
  const { uploads } = useApp();
  const [messages, setMessages] = useState([
    { id: 1, role: 'ai', content: "Hello! I'm SecondBrain AI. I have access to your uploaded knowledge. Ask me anything about your documents, or let me help you with productivity and planning.", isComplete: true, usedContext: false }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const hasUploads = uploads.length > 0;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { id: Date.now(), role: 'user', content: input, isComplete: true };
    setMessages(prev => [...prev, userMessage]);
    const sentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      // Build knowledge context from uploaded docs
      const context = buildKnowledgeContext(uploads);

      const response = await axios.post('http://localhost:5000/chat', {
        message: sentInput,
        context,
      });

      let replyContent = 'Something went wrong.';
      let usedContext = false;
      if (response.data?.reply) {
        replyContent = response.data.reply;
        usedContext = hasUploads && replyContent.toLowerCase().startsWith('based on your uploaded');
      } else if (response.data?.error) {
        replyContent = `Error: ${response.data.error}`;
      }

      const aiMessage = { id: Date.now() + 1, role: 'ai', content: replyContent, isComplete: false, usedContext };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat API error:', error);
      const errorMessage = error.response?.data?.error || 'Sorry, I encountered an error connecting to my neural network.';
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', content: `Error: ${errorMessage}`, isComplete: true, usedContext: false }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Dynamic suggestions based on uploads
  const suggestions = hasUploads
    ? [
        `Summarize my ${uploads[0]?.filename?.split('.')[0] || 'document'}`,
        'What are the key concepts from my uploads?',
        'Generate a study plan from my knowledge',
      ]
    : [
        'Generate my interview roadmap',
        'How can I improve my productivity?',
        'What should I learn next?',
      ];

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="p-6 border-b border-white/5 bg-primary-bg/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Bot className="text-accent-cyan" /> AI Executive Assistant
          </h2>
          {hasUploads && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-cyan/10 border border-accent-cyan/30 text-xs text-accent-cyan font-medium">
              <BookOpen size={12} />
              {uploads.length} doc{uploads.length > 1 ? 's' : ''} in memory
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user'
                  ? 'bg-gradient-to-tr from-accent-purple to-accent-cyan'
                  : 'bg-white/10 text-accent-cyan border border-white/10'
              }`}>
                {msg.role === 'user' ? <User size={20} className="text-white" /> : <Bot size={20} />}
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                {/* Knowledge reference badge */}
                {msg.usedContext && (
                  <div className="flex items-center gap-1.5 text-[11px] text-accent-cyan font-medium">
                    <Sparkles size={11} />
                    Referenced from your uploaded knowledge
                  </div>
                )}
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-accent-purple/20 border border-accent-purple/30 text-white rounded-tr-sm'
                    : 'glass-card text-text-secondary rounded-tl-sm'
                }`}>
                  {msg.role === 'ai' && !msg.isComplete ? (
                    <TypewriterMessage content={msg.content} />
                  ) : (
                    <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 max-w-3xl">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-white/10 text-accent-cyan border border-white/10">
              <Bot size={20} />
            </div>
            <div className="p-4 rounded-2xl glass-card rounded-tl-sm flex items-center gap-2">
              <Loader2 className="animate-spin text-accent-cyan" size={18} />
              <span className="text-text-secondary text-sm">
                {hasUploads ? 'Searching your knowledge base...' : 'Thinking...'}
              </span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-primary-bg/80 backdrop-blur-md border-t border-white/5">
        <form onSubmit={handleSend} className="relative max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={hasUploads ? 'Ask about your uploaded documents...' : 'Ask SecondBrain anything...'}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-16 text-white focus:outline-none focus:border-accent-purple focus:ring-1 focus:ring-accent-purple transition-all shadow-lg"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-accent-cyan text-primary-bg hover:bg-white hover:text-accent-cyan transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </form>
        <div className="flex gap-2 justify-center mt-4 flex-wrap">
          {suggestions.map((prompt, i) => (
            <button
              key={i}
              onClick={() => setInput(prompt)}
              className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-text-secondary hover:text-white hover:border-accent-cyan/40 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
