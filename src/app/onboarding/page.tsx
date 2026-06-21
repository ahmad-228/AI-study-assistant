'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, GraduationCap, BrainCircuit, Rocket, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 500 : -500,
    opacity: 0
  }),
  center: {
    x: 0,
    opacity: 1
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 500 : -500,
    opacity: 0
  })
};

export default function OnboardingPage() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const [mounted, setMounted] = useState(false);
  
  // Custom user selections
  const [studyLevel, setStudyLevel] = useState('University');
  const [learningStyle, setLearningStyle] = useState('Active Recall');

  useEffect(() => {
    setMounted(true);
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') {
      router.push('/login');
    }
  }, [router]);

  const handleNext = () => {
    if (currentSlide < 2) {
      setDirection(1);
      setCurrentSlide((prev) => prev + 1);
    } else {
      // Mark as onboarded and proceed to dashboard
      localStorage.setItem('isOnboarded', 'true');
      localStorage.setItem('onboardingData', JSON.stringify({ studyLevel, learningStyle }));
      router.push('/dashboard');
    }
  };

  const handleBack = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide((prev) => prev - 1);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-slate-50 dark:bg-[#03030f] transition-colors duration-300 p-4 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-[30rem] h-[30rem] bg-indigo-500/10 dark:bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-purple-500/10 dark:bg-purple-600/5 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" style={{ animationDelay: '-4s' }} />

      {/* Floating Theme Toggle */}
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-2xl z-10 flex flex-col items-center">
        {/* Onboarding Box */}
        <div className="w-full glass-panel bg-white/70 dark:bg-slate-950/70 p-8 sm:p-10 flex flex-col justify-between min-h-[480px]">
          
          {/* Progress Indicators */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentSlide === idx
                    ? 'w-8 bg-gradient-to-r from-blue-600 to-purple-600'
                    : 'w-2 bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>

          {/* Slide Content with Animations */}
          <div className="flex-1 flex flex-col justify-center">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              {currentSlide === 0 && (
                <motion.div
                  key="slide1"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6 shadow-md shadow-blue-500/5">
                      <GraduationCap className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold font-poppins text-slate-800 dark:text-white">
                      Let's Personalize Your Experience
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
                      Tell us a bit about your current academic goals so AuraStudy can tailor its AI generation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                    {/* Select Study Level */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Study Level
                      </label>
                      <select
                        value={studyLevel}
                        onChange={(e) => setStudyLevel(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {['High School', 'College', 'University', 'Graduate'].map((level) => (
                          <option key={level} value={level}>
                            {level}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Select Learning Style */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Learning Style
                      </label>
                      <select
                        value={learningStyle}
                        onChange={(e) => setLearningStyle(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {['Visual Outline', 'Active Recall', 'Viva Exam practice', 'Brief Summaries'].map((style) => (
                          <option key={style} value={style}>
                            {style}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentSlide === 1 && (
                <motion.div
                  key="slide2"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6 shadow-md shadow-indigo-500/5">
                      <BrainCircuit className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold font-poppins text-slate-800 dark:text-white">
                      Meet Your Smart Assistant
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
                      AuraStudy provides integrated study tools designed to save you hours of manual review.
                    </p>
                  </div>

                  <div className="space-y-3 max-w-md mx-auto pt-2">
                    {[
                      { title: 'AI Quiz generator', desc: 'Converts notes into active multiple-choice questions.' },
                      { title: 'Chat Tutor with file upload', desc: 'Ask specific questions directly from PDFs or text notes.' },
                      { title: 'Assignments Kanban board', desc: 'Plan study sessions and access AI homework assistance.' }
                    ].map((feature, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900/40">
                        <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none mb-1">
                            {feature.title}
                          </h4>
                          <p className="text-xs text-slate-400 dark:text-slate-500 leading-snug">
                            {feature.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {currentSlide === 2 && (
                <motion.div
                  key="slide3"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/40 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-6 shadow-md shadow-purple-500/5 animate-bounce">
                      <Rocket className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold font-poppins text-slate-800 dark:text-white">
                      You're Ready to Excel!
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
                      Setup complete. Let's redirect to your customized dashboard and get started.
                    </p>
                  </div>

                  <div className="max-w-xs mx-auto p-4 rounded-2xl bg-gradient-to-tr from-blue-500/5 to-purple-500/5 border border-slate-200/50 dark:border-slate-800/50 text-center space-y-1.5 shadow-inner">
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Your Profile Settings
                    </p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-350">
                      Level: <span className="text-blue-600 dark:text-blue-450">{studyLevel}</span>
                    </p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-350">
                      Focus: <span className="text-purple-600 dark:text-purple-450">{learningStyle}</span>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800/60 pt-6 mt-8">
            <button
              onClick={handleBack}
              disabled={currentSlide === 0}
              className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              onClick={handleNext}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
            >
              <span>{currentSlide === 2 ? 'Get Started' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
