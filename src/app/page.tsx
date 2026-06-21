'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BookOpen,
  MessageSquare,
  FileText,
  Layers,
  CheckSquare,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  Star
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { useEffect, useState } from 'react';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen relative flex flex-col bg-slate-50 dark:bg-[#03030f] transition-colors duration-300 overflow-hidden">
      {/* Decorative Blur Background Meshes */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 dark:bg-blue-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-500/20 dark:bg-purple-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" style={{ animationDelay: '-5s' }} />
      <div className="absolute bottom-10 left-10 w-[40rem] h-[40rem] bg-indigo-500/10 dark:bg-indigo-600/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-10 relative">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold text-xl">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-poppins">
            AuraStudy
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link href="/login">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-3 py-2 cursor-pointer">
              Login
            </span>
          </Link>
          <Link href="/signup">
            <button className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all hover:-translate-y-0.5 cursor-pointer">
              Get Started
            </button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center z-10 relative">
        <section className="w-full max-w-7xl mx-auto px-6 pt-16 pb-20 text-center flex flex-col items-center">
          {/* Sparkle Tag */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next Generation AI Study Suite</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white max-w-4xl font-poppins leading-[1.1] mb-6"
          >
            Your AI-Powered{' '}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent drop-shadow-sm">
              Study Companion
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-md sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed mb-10"
          >
            Upload notes, generate interactive quizzes, study with 3D flashcards, and clear your concepts in real-time with an intelligent AI tutor.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20"
          >
            <Link href="/signup">
              <button className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold rounded-xl shadow-xl shadow-blue-500/25 hover:shadow-blue-500/35 transition-all hover:-translate-y-0.5 cursor-pointer">
                <span>Start Studying Free</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link href="/login">
              <button className="px-8 py-4 bg-white dark:bg-slate-900/80 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white font-semibold rounded-xl shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                Login to Account
              </button>
            </Link>
          </motion.div>

          {/* Features Grid */}
          <div id="features" className="w-full py-10">
            <h2 className="text-3xl font-bold font-poppins text-slate-900 dark:text-white mb-4">
              Everything you need to ace your exams
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mb-12 max-w-lg mx-auto">
              Unlock powerful, tailor-made learning tools built specifically to accelerate information retention.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: 'AI Notes Generator',
                  desc: 'Transform PDFs and text documents into structured study outlines and custom practice questions instantly.',
                  icon: FileText,
                  color: 'from-blue-500 to-cyan-500',
                },
                {
                  title: 'AI Tutor Chat',
                  desc: 'A ChatGPT-like experience trained to test your understanding, conduct viva exams, and explain complex concepts.',
                  icon: MessageSquare,
                  color: 'from-indigo-500 to-purple-500',
                },
                {
                  title: 'Assignment Helper',
                  desc: 'Stuck on a tricky homework question? Type it in and get deep step-by-step explanations instantly.',
                  icon: CheckSquare,
                  color: 'from-purple-500 to-pink-500',
                },
                {
                  title: 'Smart Flashcards',
                  desc: 'Create, edit, and practice key terms using immersive 3D-flipping cards powered by active recall.',
                  icon: Layers,
                  color: 'from-pink-500 to-rose-500',
                },
              ].map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <motion.div
                    key={feat.title}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 * idx }}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                    className="glass-panel p-6 text-left flex flex-col hover:border-blue-500/40 dark:hover:border-purple-500/40 transition-all duration-300"
                  >
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white mb-5 shadow-lg shadow-blue-500/5`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold font-poppins text-slate-800 dark:text-white mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Testimonials */}
          <div className="w-full py-16 border-t border-slate-200 dark:border-slate-900/50 mt-10">
            <h2 className="text-3xl font-bold font-poppins text-slate-900 dark:text-white mb-10 text-center">
              Loved by students worldwide
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  quote: "AuraStudy changed how I prepare for my finals. The AI quiz generator extracted topics from my lecture slides that I actually saw on my exam!",
                  author: "Sarah Jenkins",
                  role: "Pre-Med Student",
                  rating: 5,
                },
                {
                  quote: "Having an AI viva examiner ask me questions and evaluate my answers made me 10x more confident for my oral defense. Incredible UI!",
                  author: "David Chen",
                  role: "Computer Science Major",
                  rating: 5,
                },
                {
                  quote: "The 3D flashcards feel like a premium version of Quizlet but and and the AI explanations help me skip hours of textbook reading.",
                  author: "Elena Rostova",
                  role: "Law Student",
                  rating: 5,
                },
              ].map((test, idx) => (
                <div key={idx} className="glass-panel p-6 text-left flex flex-col justify-between">
                  <div>
                    <div className="flex gap-0.5 mb-4">
                      {[...Array(test.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm italic leading-relaxed mb-6">
                      "{test.quote}"
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{test.author}</h4>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{test.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full bg-slate-100 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-900/60 py-8 z-10 relative">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-md font-bold text-slate-800 dark:text-white font-poppins">
              AuraStudy
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-450">
            &copy; {new Date().getFullYear()} AuraStudy. Built for excellence. All rights reserved.
          </p>
          <div className="flex gap-5">
            <span className="text-xs text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="text-xs text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors">Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
