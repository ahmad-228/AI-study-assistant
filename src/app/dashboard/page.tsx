'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Search
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState({ name: 'User' });
  const [greeting, setGreeting] = useState('Welcome');
  const [chatInput, setChatInput] = useState('');
  
  // Dynamic statistics states
  const [studyHours, setStudyHours] = useState(4.5);
  const [quizzesTaken, setQuizzesTaken] = useState(0);
  const [avgQuizScore, setAvgQuizScore] = useState(0);
  const [materialsOutlined, setMaterialsOutlined] = useState(0);
  const [plannedSessions, setPlannedSessions] = useState(0);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  const loadDynamicStats = async () => {
    // 1. User Name
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {}
    }

    // 2. Study Hours
    const hours = localStorage.getItem('studyHours');
    if (hours) {
      setStudyHours(parseFloat(hours));
    } else {
      localStorage.setItem('studyHours', '4.5');
      setStudyHours(4.5);
    }

    // 3. Quiz Attempts
    const attemptsRaw = localStorage.getItem('quizAttempts');
    if (attemptsRaw) {
      try {
        const attempts = JSON.parse(attemptsRaw);
        setQuizzesTaken(attempts.length);
        if (attempts.length > 0) {
          const totalScorePercent = attempts.reduce((acc: number, curr: any) => {
            const pct = curr.total > 0 ? (curr.score / curr.total) * 100 : 0;
            return acc + pct;
          }, 0);
          setAvgQuizScore(Math.round(totalScorePercent / attempts.length));
        }
      } catch (e) {}
    }

    // 4. Materials count from API
    try {
      const res = await fetch('/api/notes/list');
      if (res.ok) {
        const files = await res.json();
        if (Array.isArray(files)) {
          setMaterialsOutlined(files.length);
        }
      }
    } catch (e) {
      // Fallback to local files list length if API fails
    }

    // 5. Planned Sessions / Tasks remaining (todo + progress)
    const tasksRaw = localStorage.getItem('studyPlannerTasks');
    if (tasksRaw) {
      try {
        const tasks = JSON.parse(tasksRaw);
        const remaining = tasks.filter((t: any) => t.status === 'todo' || t.status === 'progress').length;
        setPlannedSessions(remaining);
      } catch (e) {}
    } else {
      setPlannedSessions(2); // Starting default if no tasks created yet
    }

    // 6. Recent activities
    const savedActivities = localStorage.getItem('recentActivities');
    if (savedActivities) {
      setRecentActivities(JSON.parse(savedActivities));
    } else {
      const mockActivities = [
        { id: 1, type: 'quiz', text: "Completed 'React Basics' quiz - scored 90%", date: '2 hours ago' },
        { id: 2, type: 'note', text: "Uploaded lecture slides 'Intro_to_Physics.pdf'", date: '1 day ago' },
        { id: 3, type: 'flashcard', text: "Reviewed 15 terms in 'Biology Definition Deck'", date: '2 days ago' }
      ];
      localStorage.setItem('recentActivities', JSON.stringify(mockActivities));
      setRecentActivities(mockActivities);
    }
  };

  useEffect(() => {
    // Determine time-based greeting
    const hours = new Date().getHours();
    if (hours < 12) setGreeting('Good Morning');
    else if (hours < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    loadDynamicStats();

    // Listen for storage events (e.g. from sub-routes updating state)
    const handleStorageChange = () => {
      loadDynamicStats();
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleQuickChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sessionStorage.setItem('initialPrompt', chatInput);
    router.push('/dashboard/chat');
  };

  const handleQuickAction = (route: string) => {
    router.push(route);
  };

  // Target study hours per day is 6 hours
  const dailyTargetHours = 6;
  const progressPercent = Math.min(Math.round((studyHours / dailyTargetHours) * 100), 100);

  return (
    <div className="space-y-8">
      {/* Welcome & Time-based Greeting banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-tr from-blue-600/10 via-indigo-600/5 to-purple-600/10 border border-blue-500/15 dark:border-purple-500/15"
      >
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold font-poppins text-slate-800 dark:text-white flex items-center gap-2">
            <span>{greeting}, {user.name} 👋</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Ready to learn something new today? Your AI assistant is online and ready.
          </p>
        </div>
        <div className="flex items-center gap-2.5 bg-blue-500/10 dark:bg-purple-500/10 border border-blue-500/20 px-4 py-2.5 rounded-2xl text-blue-600 dark:text-purple-400 text-xs font-semibold self-start md:self-center">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>AuraStudy Pro Active</span>
        </div>
      </motion.div>

      {/* ChatGPT-style quick chat input bar */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-panel p-4"
      >
        <form onSubmit={handleQuickChatSubmit} className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Ask AI anything, e.g. 'Explain photosynthesis in simple terms' or 'Test me on Biology'..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="w-full pl-12 pr-24 py-4 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-2xl text-sm text-slate-800 dark:text-white placeholder-slate-400"
          />
          <button
            type="submit"
            className="absolute right-2.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
          >
            <span>Ask Tutor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      </motion.div>

      {/* Study Stats & Progress Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Stats Block */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {[
            {
              title: 'Total Study Hours',
              value: `${studyHours.toFixed(1)} hrs`,
              detail: `Goal: ${dailyTargetHours} hrs daily`,
              icon: Clock,
              color: 'text-blue-500 bg-blue-500/10'
            },
            {
              title: 'AI Quizzes Taken',
              value: `${quizzesTaken} Quiz${quizzesTaken === 1 ? '' : 'zes'}`,
              detail: quizzesTaken > 0 ? `Avg Accuracy: ${avgQuizScore}%` : 'No attempts logged yet',
              icon: CheckCircle2,
              color: 'text-indigo-500 bg-indigo-500/10'
            },
            {
              title: 'Materials Outlined',
              value: `${materialsOutlined} File${materialsOutlined === 1 ? '' : 's'}`,
              detail: 'Stored in notes library',
              icon: BookOpen,
              color: 'text-purple-500 bg-purple-500/10'
            },
            {
              title: 'Planned Tasks',
              value: `${plannedSessions} Left`,
              detail: 'Scheduled in study planner',
              icon: Calendar,
              color: 'text-pink-500 bg-pink-500/10'
            }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="glass-panel p-5 flex items-center justify-between hover:border-slate-350 dark:hover:border-slate-800 transition-colors">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.title}</p>
                  <p className="text-2xl font-bold text-slate-800 dark:text-white font-poppins">{stat.value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stat.detail}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Progress Ring Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-6 flex flex-col items-center justify-center text-center space-y-4"
        >
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider self-start">Daily Goal Progress</p>
          <div className="relative flex items-center justify-center w-36 h-36">
            {/* SVG Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="60"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
                className="text-slate-100 dark:text-slate-900"
              />
              <circle
                cx="72"
                cy="72"
                r="60"
                strokeWidth="10"
                strokeDasharray={377}
                strokeDashoffset={377 - (377 * progressPercent) / 100}
                strokeLinecap="round"
                stroke="url(#gradient)"
                fill="transparent"
                className="transition-all duration-500"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white font-poppins">{progressPercent}%</span>
              <span className="text-xs text-slate-400 font-medium">{studyHours.toFixed(1)}h / {dailyTargetHours}h</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-green-500 font-bold">
            <TrendingUp className="w-4 h-4" />
            <span>Updates dynamically as you study!</span>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions & Recent Activities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold font-poppins text-slate-800 dark:text-white">Quick Study Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: 'Upload & Generate Notes', desc: 'Create outlines and study materials from documents.', route: '/dashboard/notes', color: 'border-blue-500/10 hover:border-blue-500/40 hover:bg-blue-500/5' },
              { title: 'Solve Homework Question', desc: 'Ask AI solver to detail answers for homework.', route: '/dashboard/assignments', color: 'border-indigo-500/10 hover:border-indigo-500/40 hover:bg-indigo-500/5' },
              { title: 'Study Interactive Flashcards', desc: 'Active recall using interactive 3D decks.', route: '/dashboard/flashcards', color: 'border-purple-500/10 hover:border-purple-500/40 hover:bg-purple-500/5' }
            ].map((action, i) => (
              <div
                key={i}
                onClick={() => handleQuickAction(action.route)}
                className={`glass-panel p-5 flex flex-col justify-between cursor-pointer transition-all duration-300 select-none ${action.color}`}
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2 leading-snug">{action.title}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 leading-normal mb-6">{action.desc}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-purple-400">
                  <span>Go Now</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities Feed */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold font-poppins text-slate-800 dark:text-white">Recent Activity</h3>
          <div className="glass-panel p-5 space-y-4.5">
            {recentActivities.length > 0 ? (
              recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-blue-600 dark:bg-purple-600 mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-650 dark:text-slate-300 font-medium leading-relaxed truncate">{act.text}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{act.date}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs">
                No recent study activity recorded.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
