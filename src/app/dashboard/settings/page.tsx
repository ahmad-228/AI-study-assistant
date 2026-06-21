'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import {
  Settings as SettingsIcon,
  User,
  Sun,
  Moon,
  Save,
  Key,
  ShieldAlert,
  CreditCard,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [customKey, setCustomKey] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [keySuccess, setKeySuccess] = useState(false);

  useEffect(() => {
    // Load profile
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setName(parsed.name || '');
        setEmail(parsed.email || '');
      } catch (e) {
        // Fallback
      }
    }

    // Load custom key if any
    const savedKey = localStorage.getItem('customGeminiKey');
    if (savedKey) {
      setCustomKey(savedKey);
    }
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);

    const updatedUser = { name, email };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    // Trigger header update by dispatching custom event if needed
    window.dispatchEvent(new Event('storage'));

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setKeySuccess(false);

    localStorage.setItem('customGeminiKey', customKey.trim());
    setKeySuccess(true);
    setTimeout(() => setKeySuccess(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header Info */}
      <div>
        <h2 className="text-xl font-bold font-poppins text-slate-800 dark:text-white flex items-center gap-2">
          <span>Account & Preferences</span>
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Manage your profile, theme mode, and API keys.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Navigation Sidebar-like menu (visual only for premium look) */}
        <div className="space-y-1 md:col-span-1">
          {[
            { name: 'Profile Settings', icon: User, active: true },
            { name: 'Appearance', icon: Sun, active: false },
            { name: 'API Configuration', icon: Key, active: false },
            { name: 'Billing & Plans', icon: CreditCard, active: false }
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold select-none cursor-pointer transition-colors ${
                  item.active
                    ? 'bg-blue-500/10 text-blue-600 dark:text-purple-400'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900/40 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{item.name}</span>
              </div>
            );
          })}
        </div>

        {/* Content Panel */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Profile Form */}
          <div className="glass-panel p-5 bg-white/70 dark:bg-slate-950/70">
            <h3 className="text-sm font-bold font-poppins text-slate-800 dark:text-white mb-4">Edit Profile Info</h3>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {saveSuccess && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-150 text-green-600 dark:text-green-450 text-xs">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Profile updated successfully!</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Display Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-xs text-slate-800 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-xs text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </form>
          </div>

          {/* Theme appearance settings */}
          <div className="glass-panel p-5 bg-white/70 dark:bg-slate-950/70">
            <h3 className="text-sm font-bold font-poppins text-slate-800 dark:text-white mb-4">Choose Appearance</h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Light Mode Selector Card */}
              <div
                onClick={() => { if (theme === 'dark') toggleTheme(); }}
                className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer select-none transition-all ${
                  theme === 'light'
                    ? 'border-blue-500 bg-blue-500/5 text-blue-600'
                    : 'border-slate-200 dark:border-slate-900 bg-slate-100/50 dark:bg-slate-900/40 text-slate-500 hover:border-slate-350 dark:hover:border-slate-800'
                }`}
              >
                <Sun className="w-5 h-5" />
                <div>
                  <p className="text-xs font-bold leading-none mb-0.5">Light Theme</p>
                  <p className="text-[9px] opacity-70">Clean white presentation</p>
                </div>
              </div>

              {/* Dark Mode Selector Card */}
              <div
                onClick={() => { if (theme === 'light') toggleTheme(); }}
                className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer select-none transition-all ${
                  theme === 'dark'
                    ? 'border-purple-500 bg-purple-500/5 text-purple-400'
                    : 'border-slate-200 dark:border-slate-900 bg-slate-100/50 dark:bg-slate-900/40 text-slate-500 hover:border-slate-350 dark:hover:border-slate-800'
                }`}
              >
                <Moon className="w-5 h-5" />
                <div>
                  <p className="text-xs font-bold leading-none mb-0.5">Dark Theme</p>
                  <p className="text-[9px] opacity-70">Sleek neon coding aesthetic</p>
                </div>
              </div>
            </div>
          </div>

          {/* API Configuration */}
          <div className="glass-panel p-5 bg-white/70 dark:bg-slate-950/70">
            <div className="flex items-start gap-3 mb-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold font-poppins text-slate-800 dark:text-white">API Configuration (Optional)</h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  By default, AuraStudy runs using the shared workspace server key. Paste your custom Gemini API Key below to bypass limits.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveKey} className="space-y-4">
              {keySuccess && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-150 text-green-600 dark:text-green-455 text-xs">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Gemini API Key configured locally!</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gemini API Key</label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-xs text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-slate-800 dark:bg-slate-900 hover:bg-slate-700 dark:hover:bg-slate-800 border border-slate-750 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md transition-colors"
                >
                  Configure Key
                </button>
                {customKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomKey('');
                      localStorage.removeItem('customGeminiKey');
                      alert('Custom API Key cleared. Now using default server credentials.');
                    }}
                    className="py-2.5 px-4 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/25 text-rose-600 dark:text-rose-450 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Clear Key
                  </button>
                )}
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
