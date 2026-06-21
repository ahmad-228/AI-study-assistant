'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Paperclip,
  Trash2,
  Sparkles,
  User,
  Bot,
  HelpCircle,
  FileCode,
  Calendar,
  X,
  FileText
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  files?: Array<{ name: string; type: string; size: string }>;
  timestamp: Date;
}

const promptStarters = [
  { text: 'Explain photosynthesis simply', icon: Sparkles },
  { text: 'Help me plan a study schedule', icon: Calendar },
  { text: 'Write a study guide for Calculus I', icon: FileCode },
  { text: 'Explain machine learning algorithms', icon: HelpCircle }
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom on load
    scrollToBottom();

    // Check for initial prompt passed from Dashboard
    const initialPrompt = sessionStorage.getItem('initialPrompt');
    if (initialPrompt) {
      sessionStorage.removeItem('initialPrompt');
      handleSendPrompt(initialPrompt);
    } else {
      // Welcome message from AI
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          text: "Hi there! I am your AI Study Tutor. Ask me any question, upload a PDF/text file for us to analyze, or use one of the prompt starters below to begin your session.",
          timestamp: new Date()
        }
      ]);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendPrompt = async (promptText: string) => {
    if (!promptText.trim() && attachedFiles.length === 0) return;

    const userMessageText = promptText.trim();
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: userMessageText,
      files: attachedFiles.map(f => ({ name: f.name, type: f.type, size: (f.size / 1024).toFixed(1) + ' KB' })),
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInput('');
    setAttachedFiles([]);
    setLoading(true);

    try {
      // Structure conversation history for server
      const chatHistory = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        text: msg.text
      }));

      const customKey = localStorage.getItem('customGeminiKey') || '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customKey) {
        headers['x-gemini-key'] = customKey;
      }

      // Call internal App Router API Route
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: userMessageText,
          history: chatHistory
        })
      });

      const data = await response.json();
      
      const newAiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: data.response || 'Sorry, I encountered an issue processing your request. Please try again.',
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, newAiMsg]);
    } catch (e: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: 'Connection error. Please check that your local server is active and API keys are set.',
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendPrompt(input);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArr = Array.from(e.target.files);
      setAttachedFiles((prev) => [...prev, ...filesArr]);
    }
  };

  const removeAttachedFile = (idx: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: "Conversation cleared. What topic or concept would you like to study next?",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] md:h-[calc(100vh-4rem)] relative">
      {/* Header Info */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800/80 mb-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold font-poppins text-slate-800 dark:text-white flex items-center gap-2">
            <span>AI Tutor Room</span>
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Ask questions, upload slides, and study concepts.</p>
        </div>
        <button
          onClick={clearChat}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/50 rounded-xl transition-all cursor-pointer font-medium"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Session</span>
        </button>
      </div>

      {/* Messages Stream Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1.5 mb-4 scrollbar">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
            >
              {/* Avatar Icon */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm ${
                isUser
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-250 dark:border-slate-800'
              }`}>
                {isUser ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
              </div>

              {/* Message Bubble */}
              <div className="space-y-1.5">
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed border ${
                  isUser
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-500 text-white'
                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-800 dark:text-slate-200 shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Attached Files List */}
                  {msg.files && msg.files.length > 0 && (
                    <div className="mt-2.5 pt-2.5 border-t border-white/20 dark:border-slate-850/80 space-y-1.5">
                      {msg.files.map((file, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2 text-xs bg-black/10 dark:bg-slate-900/60 p-2 rounded-lg">
                          <FileText className="w-4 h-4 text-blue-300 shrink-0" />
                          <span className="truncate font-medium max-w-[150px]">{file.name}</span>
                          <span className="text-[10px] opacity-70">({file.size})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* Timestamp */}
                <p className={`text-[10px] text-slate-400 dark:text-slate-500 px-1 ${isUser ? 'text-right' : ''}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          );
        })}

        {/* Typing Loading State */}
        {loading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 flex items-center justify-center text-slate-400">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 px-4 py-3 rounded-2xl shadow-sm flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Starters Grid when history is empty */}
      {messages.length <= 1 && !loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 shrink-0">
          {promptStarters.map((starter) => {
            const Icon = starter.icon;
            return (
              <div
                key={starter.text}
                onClick={() => handleSendPrompt(starter.text)}
                className="glass-panel p-4 flex items-center gap-3 cursor-pointer hover:border-blue-500/30 dark:hover:border-purple-500/30 hover:bg-blue-500/5 transition-all select-none group text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-snug truncate">
                    {starter.text}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-none mt-0.5 group-hover:text-blue-500 dark:group-hover:text-purple-400 transition-colors">
                    Click to send
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Input area */}
      <div className="glass-panel p-3 shrink-0 relative z-10 bg-white/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
        
        {/* Attached files preview shelf */}
        <AnimatePresence>
          {attachedFiles.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex flex-wrap gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800/80 overflow-hidden"
            >
              {attachedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 px-2.5 py-1.5 rounded-xl text-xs max-w-[200px]">
                  <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{file.name}</span>
                  <button
                    onClick={() => removeAttachedFile(idx)}
                    className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          {/* File Picker Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100/80 hover:bg-slate-250/70 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-850 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0"
            title="Attach notes (PDF, Image, Text)"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            multiple
            className="hidden"
            accept=".pdf,.txt,.png,.jpg,.jpeg"
          />

          <input
            type="text"
            placeholder="Type your message to AI Study Tutor..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="flex-1 px-4 py-3 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-800 dark:text-white placeholder-slate-400"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={loading || (!input.trim() && attachedFiles.length === 0)}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-md shadow-blue-500/10 hover:shadow-blue-500/25 transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer shrink-0"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
