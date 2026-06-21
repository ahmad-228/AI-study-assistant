'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  Trash2,
  BrainCircuit,
  Play,
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  File
} from 'lucide-react';

interface NoteFile {
  filename: string;
  originalname: string;
  size: number;
  uploadedAt: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

export default function NotesPage() {
  const [mode, setMode] = useState<'list' | 'quiz'>('list');
  const [files, setFiles] = useState<NoteFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<NoteFile | null>(null);
  
  // Quiz question counts maps per file
  const [fileQuizCounts, setFileQuizCounts] = useState<Record<string, number>>({});

  // Quiz states
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const res = await fetch('/api/notes/list');
      const data = await res.json();
      if (Array.isArray(data)) {
        setFiles(data);
      }
    } catch (e) {
      console.error('Error fetching files:', e);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploading(true);
    setErrorMessage('');

    const formData = new FormData();
    formData.append('note', file);

    try {
      const res = await fetch('/api/notes/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        fetchFiles();
      } else {
        setErrorMessage(data.error || 'Upload failed');
      }
    } catch (err) {
      setErrorMessage('Error connecting to upload API.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (filename: string) => {
    if (!confirm('Are you sure you want to delete this study note?')) return;
    try {
      const res = await fetch('/api/notes/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename })
      });
      if (res.ok) {
        fetchFiles();
        if (selectedFile?.filename === filename) setSelectedFile(null);
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  // Quiz logic
  const handleStartQuiz = async (file: NoteFile) => {
    setSelectedFile(file);
    setQuizLoading(true);
    setErrorMessage('');
    setMode('quiz');
    setCurrentQuizIdx(0);
    setSelectedAnswer(null);
    setQuizScore(0);
    setQuizFinished(false);

    const count = fileQuizCounts[file.filename] || 10;

    // Increment study hours for starting a session
    try {
      const currentHours = parseFloat(localStorage.getItem('studyHours') || '4.5');
      localStorage.setItem('studyHours', (currentHours + 0.1).toFixed(1));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {}

    const customKey = localStorage.getItem('customGeminiKey') || '';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (customKey) {
      headers['x-gemini-key'] = customKey;
    }

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers,
        body: JSON.stringify({ fileName: file.filename, count })
      });
      const data = await res.json();
      if (res.ok && data.questions && data.questions.length > 0) {
        setQuizQuestions(data.questions);
      } else {
        setErrorMessage(data.error || 'Failed to generate quiz. Try using a text file with more content.');
        setMode('list');
      }
    } catch (e) {
      setErrorMessage('Connection error. Failed to generate quiz.');
      setMode('list');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSelectAnswer = (optionIdx: number) => {
    if (selectedAnswer !== null) return; // Only allow one selection
    setSelectedAnswer(optionIdx);
    const correctIdx = quizQuestions[currentQuizIdx].answer;
    if (optionIdx === correctIdx) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    setSelectedAnswer(null);
    if (currentQuizIdx < quizQuestions.length - 1) {
      setCurrentQuizIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);

      // Save quiz attempt data to localStorage for dynamic dashboard stats
      try {
        const attemptsRaw = localStorage.getItem('quizAttempts');
        const attempts = attemptsRaw ? JSON.parse(attemptsRaw) : [];
        attempts.push({
          id: Date.now().toString(),
          fileName: selectedFile?.originalname || 'Note',
          score: quizScore,
          total: quizQuestions.length,
          date: new Date().toISOString()
        });
        localStorage.setItem('quizAttempts', JSON.stringify(attempts));

        // Increment study hours
        const currentHours = parseFloat(localStorage.getItem('studyHours') || '4.5');
        localStorage.setItem('studyHours', (currentHours + 0.3).toFixed(1));

        // Add recent activity entry
        const activitiesRaw = localStorage.getItem('recentActivities');
        const activities = activitiesRaw ? JSON.parse(activitiesRaw) : [];
        activities.unshift({
          id: Date.now(),
          type: 'quiz',
          text: `Finished '${selectedFile?.originalname}' quiz - scored ${quizScore}/${quizQuestions.length}`,
          date: 'Just now'
        });
        localStorage.setItem('recentActivities', JSON.stringify(activities.slice(0, 10)));

        window.dispatchEvent(new Event('storage'));
      } catch (e) {
        console.error('Error updating localStorage quiz attempts:', e);
      }
    }
  };



  return (
    <div className="space-y-6">
      {/* Back to list button */}
      {mode !== 'list' && (
        <button
          onClick={() => setMode('list')}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Note Library</span>
        </button>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-455 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Mode Rendering */}
      {mode === 'list' && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold font-poppins text-slate-800 dark:text-white">Note & Material Library</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Upload study notes to automatically generate customized learning reviews.</p>
            </div>
          </div>

          {/* Upload Drag zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-slate-200 dark:border-slate-800/80 hover:border-blue-500/50 dark:hover:border-purple-500/50 rounded-2xl p-8 text-center bg-white/40 dark:bg-slate-950/20 backdrop-blur-md cursor-pointer transition-all duration-300 group shadow-sm"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.txt"
            />
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {uploading ? (
                  <div className="w-5 h-5 rounded-full border-2 border-slate-400 border-t-transparent animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {uploading ? 'Processing note upload...' : 'Click or drag file to upload study notes'}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Supports PDF or TXT up to 10MB.
              </p>
            </div>
          </div>

          {/* File Library Grid */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Your Materials</h3>

            {files.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {files.map((file) => (
                  <motion.div
                    key={file.filename}
                    layout
                    className="glass-panel p-5 flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-800 transition-colors"
                  >
                    <div className="flex gap-3.5 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate" title={file.originalname}>
                          {file.originalname}
                        </h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                          {(file.size / 1024).toFixed(1)} KB &bull; Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* AI action triggers */}
                    <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-900/60 pt-4 mt-2">
                      {/* Count selectors */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quiz Qs:</span>
                        <select
                          value={fileQuizCounts[file.filename] || 10}
                          onChange={(e) => setFileQuizCounts((prev) => ({ ...prev, [file.filename]: parseInt(e.target.value, 10) }))}
                          className="text-[10px] font-bold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-1.5 py-0.5 text-slate-700 dark:text-slate-300 cursor-pointer outline-none"
                        >
                          {[5, 10, 15, 20].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStartQuiz(file)}
                          className="flex-1 py-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/15 dark:bg-blue-600/15 dark:hover:bg-blue-600/25 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <BrainCircuit className="w-3.5 h-3.5" />
                          <span>Generate Quiz</span>
                        </button>
                        <button
                          onClick={() => handleDeleteFile(file.filename)}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/50 rounded-lg transition-colors cursor-pointer"
                          title="Delete material"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass-panel p-10 text-center text-slate-450">
                <File className="w-8 h-8 text-slate-350 dark:text-slate-650 mx-auto mb-3" />
                <p className="text-sm font-semibold">No study materials in your library</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Upload a PDF or TXT above to generate interactive flashcards or practice questions.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quiz Runner Mode */}
      {mode === 'quiz' && (
        <div className="max-w-2xl mx-auto glass-panel p-6 sm:p-8 space-y-6">
          {quizLoading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="w-10 h-10 rounded-full border-2 border-blue-600/30 border-t-blue-600 animate-spin" />
              <p className="text-sm text-slate-500 dark:text-slate-400">AI is parsing notes and generating quiz questions...</p>
            </div>
          ) : quizFinished ? (
            <div className="text-center py-10 space-y-6">
              <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center mx-auto border border-green-500/20 shadow-md shadow-green-500/5">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold font-poppins text-slate-800 dark:text-white">Quiz Completed!</h3>
                <p className="text-sm text-slate-500 dark:text-slate-455">
                  Great job reviewing the concepts from <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedFile?.originalname}</span>.
                </p>
              </div>

              {/* Score visualizer */}
              <div className="max-w-xs mx-auto p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-around">
                <div>
                  <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-450 font-poppins">{quizScore} / {quizQuestions.length}</p>
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">Final Score</p>
                </div>
                <div className="h-10 w-px bg-slate-200 dark:bg-slate-800" />
                <div>
                  <p className="text-3xl font-extrabold text-purple-600 dark:text-purple-450 font-poppins">
                    {Math.round((quizScore / quizQuestions.length) * 100)}%
                  </p>
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">Accuracy</p>
                </div>
              </div>

              <div className="flex gap-3.5 justify-center">
                <button
                  onClick={() => handleStartQuiz(selectedFile!)}
                  className="px-6 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all cursor-pointer"
                >
                  Retake Quiz
                </button>
                <button
                  onClick={() => setMode('list')}
                  className="px-6 py-2.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-xl transition-all cursor-pointer"
                >
                  Return to Library
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-4">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Practice Quiz Mode</p>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate max-w-[250px]" title={selectedFile?.originalname}>
                    {selectedFile?.originalname}
                  </h3>
                </div>
                <span className="text-xs font-bold bg-blue-500/10 dark:bg-purple-500/10 text-blue-600 dark:text-purple-400 px-3 py-1.5 rounded-lg border border-blue-500/25">
                  Question {currentQuizIdx + 1} of {quizQuestions.length}
                </span>
              </div>

              {/* Active question */}
              {quizQuestions[currentQuizIdx] && (
                <div className="space-y-6">
                  <h4 className="text-md font-bold text-slate-800 dark:text-white leading-relaxed">
                    {quizQuestions[currentQuizIdx].question}
                  </h4>

                  {/* Choice items */}
                  <div className="space-y-3">
                    {quizQuestions[currentQuizIdx].options.map((option, idx) => {
                      const isSelected = selectedAnswer === idx;
                      const isCorrect = idx === quizQuestions[currentQuizIdx].answer;
                      const hasRevealed = selectedAnswer !== null;

                      let itemStyle = 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40';
                      let iconIndicator = null;

                      if (hasRevealed) {
                        if (isCorrect) {
                          itemStyle = 'border-green-500 dark:border-green-600 bg-green-500/10 text-green-700 dark:text-green-400';
                          iconIndicator = <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />;
                        } else if (isSelected) {
                          itemStyle = 'border-rose-500 dark:border-rose-600 bg-rose-500/10 text-rose-700 dark:text-rose-400';
                          iconIndicator = <XCircle className="w-5 h-5 text-rose-500 shrink-0" />;
                        } else {
                          itemStyle = 'opacity-40 border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/20';
                        }
                      }

                      return (
                        <div
                          key={idx}
                          onClick={() => handleSelectAnswer(idx)}
                          className={`flex items-center justify-between px-4 py-3.5 rounded-xl border text-sm font-semibold transition-all select-none cursor-pointer ${itemStyle}`}
                        >
                          <span className="leading-snug">{option}</span>
                          {iconIndicator}
                        </div>
                      );
                    })}
                  </div>

                  {/* Next control */}
                  <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-900/60">
                    <button
                      onClick={handleNextQuizQuestion}
                      disabled={selectedAnswer === null}
                      className="px-6 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5"
                    >
                      <span>{currentQuizIdx === quizQuestions.length - 1 ? 'Finish' : 'Next Question'}</span>
                      <Play className="w-3 h-3 fill-white" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}


    </div>
  );
}
