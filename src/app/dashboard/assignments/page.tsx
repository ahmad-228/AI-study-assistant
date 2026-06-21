'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare,
  Plus,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Sparkles,
  Play,
  Calendar,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'todo' | 'progress' | 'done';
}

export default function AssignmentsPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  // Homework Solver State
  const [homeworkQuestion, setHomeworkQuestion] = useState('');
  const [solverResult, setSolverResult] = useState('');
  const [solverLoading, setSolverLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const savedTasks = localStorage.getItem('studyPlannerTasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      const mockTasks: Task[] = [
        { id: '1', title: 'Write History Term Paper', description: 'Draft 5 pages on World War II diplomatic actions.', dueDate: '2026-06-25', priority: 'High', status: 'todo' },
        { id: '2', title: 'Solve Physics Worksheet 4', description: 'Equations of motion and force field integrals.', dueDate: '2026-06-20', priority: 'Medium', status: 'progress' },
        { id: '3', title: 'Calculus Quiz Prep', description: 'Review derivative limits and chain rules.', dueDate: '2026-06-16', priority: 'Low', status: 'done' }
      ];
      localStorage.setItem('studyPlannerTasks', JSON.stringify(mockTasks));
      setTasks(mockTasks);
    }
  }, []);

  const saveTasks = (updated: Task[]) => {
    setTasks(updated);
    localStorage.setItem('studyPlannerTasks', JSON.stringify(updated));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      priority,
      status: 'todo'
    };

    saveTasks([...tasks, newTask]);
    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('Medium');
    setShowAddForm(false);
  };

  const handleDeleteTask = (id: string) => {
    saveTasks(tasks.filter((t) => t.id !== id));
  };

  const handleMoveTask = (id: string, newStatus: 'todo' | 'progress' | 'done') => {
    saveTasks(
      tasks.map((t) => {
        if (t.id === id) {
          return { ...t, status: newStatus };
        }
        return t;
      })
    );
  };

  const handleSolveHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeworkQuestion.trim()) return;

    setSolverLoading(true);
    setSolverResult('');
    setErrorMessage('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Solve this assignment question step by step: ${homeworkQuestion}`,
          history: []
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSolverResult(data.response);
      } else {
        setErrorMessage(data.error || 'Solver failed to output response.');
      }
    } catch (err) {
      setErrorMessage('Connection error. Failed to reach solver API.');
    } finally {
      setSolverLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-poppins text-slate-800 dark:text-white flex items-center gap-2">
            <span>Assignment & Study Planner</span>
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Track homework, set deadlines, and use the AI Homework solver.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-1.5 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Task</span>
        </button>
      </div>

      {/* Add Task Form Drawer */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass-panel p-6 overflow-hidden max-w-lg bg-white/70 dark:bg-slate-950/70"
          >
            <form onSubmit={handleAddTask} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Task Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Solve Physics Worksheet 4"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-800 dark:text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Due Date</label>
                  <div className="relative flex items-center">
                    <Calendar className="absolute left-3 w-4 h-4 text-slate-450 pointer-events-none" />
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e: any) => setPriority(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Short Description</label>
                  <input
                    type="text"
                    placeholder="Brief details..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-800 dark:text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md transition-colors"
              >
                Save Task
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kanban Board Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 select-none">
        {/* TODO COLUMN */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-900/60 pb-3">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider font-poppins">Todo</h3>
            <span className="text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md text-[10px] font-bold ml-auto">
              {tasks.filter((t) => t.status === 'todo').length}
            </span>
          </div>

          <div className="space-y-4">
            {tasks.filter((t) => t.status === 'todo').map((task) => (
              <TaskCard key={task.id} task={task} onDelete={handleDeleteTask} onMove={handleMoveTask} />
            ))}
          </div>
        </div>

        {/* IN PROGRESS COLUMN */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-900/60 pb-3">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider font-poppins">In Progress</h3>
            <span className="text-xs bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md text-[10px] font-bold ml-auto">
              {tasks.filter((t) => t.status === 'progress').length}
            </span>
          </div>

          <div className="space-y-4">
            {tasks.filter((t) => t.status === 'progress').map((task) => (
              <TaskCard key={task.id} task={task} onDelete={handleDeleteTask} onMove={handleMoveTask} />
            ))}
          </div>
        </div>

        {/* COMPLETED COLUMN */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-900/60 pb-3">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider font-poppins">Completed</h3>
            <span className="text-xs bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-md text-[10px] font-bold ml-auto">
              {tasks.filter((t) => t.status === 'done').length}
            </span>
          </div>

          <div className="space-y-4">
            {tasks.filter((t) => t.status === 'done').map((task) => (
              <TaskCard key={task.id} task={task} onDelete={handleDeleteTask} onMove={handleMoveTask} />
            ))}
          </div>
        </div>
      </div>

      {/* AI Homework Solver section */}
      <div className="border-t border-slate-200 dark:border-slate-900/50 pt-8 space-y-4">
        <h3 className="text-lg font-bold font-poppins text-slate-800 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
          <span>AI Homework Solver</span>
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xl">
          Enter any tricky assignment, mathematical equation, or conceptual question and the AI Tutor will solve it step-by-step.
        </p>

        {errorMessage && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-455 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          {/* Question Form */}
          <div className="lg:col-span-2 glass-panel p-5 bg-white/70 dark:bg-slate-950/70">
            <form onSubmit={handleSolveHomework} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Describe Your Homework Question
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Paste question here, e.g. 'Solve the integral of cos(x)*e^x dx' or 'Explain the difference between mitosis and meiosis'..."
                  value={homeworkQuestion}
                  onChange={(e) => setHomeworkQuestion(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-xs text-slate-800 dark:text-white placeholder-slate-400"
                />
              </div>
              <button
                type="submit"
                disabled={solverLoading}
                className="w-full py-3 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl shadow-lg transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-1.5"
              >
                {solverLoading ? (
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Solve With AI</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Solution display panel */}
          <div className="lg:col-span-3 min-h-[180px]">
            {solverLoading ? (
              <div className="glass-panel p-6 flex flex-col items-center justify-center min-h-[180px] space-y-3">
                <div className="w-8 h-8 rounded-full border-2 border-blue-600/30 border-t-blue-600 animate-spin" />
                <p className="text-xs text-slate-400 dark:text-slate-500">AI is mapping equations and writing step-by-step logic...</p>
              </div>
            ) : solverResult ? (
              <div className="glass-panel p-5 space-y-3 bg-slate-100/50 dark:bg-slate-950/40 border border-blue-500/25">
                <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">AI Homework Solution</p>
                <div className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {solverResult}
                </div>
              </div>
            ) : (
              <div className="glass-panel p-6 text-center text-slate-450 min-h-[180px] flex flex-col items-center justify-center">
                <HelpCircle className="w-8 h-8 text-slate-350 dark:text-slate-650 mb-2" />
                <p className="text-xs font-semibold">Ready to assist</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Submit your query on the left to see the step-by-step model outline.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Inner helper component for Tasks Cards
function TaskCard({
  task,
  onDelete,
  onMove
}: {
  task: Task;
  onDelete: (id: string) => void;
  onMove: (id: string, status: 'todo' | 'progress' | 'done') => void;
}) {
  const priorityColor =
    task.priority === 'High'
      ? 'text-rose-500 bg-rose-500/10'
      : task.priority === 'Medium'
      ? 'text-amber-500 bg-amber-500/10'
      : 'text-green-500 bg-green-500/10';

  return (
    <div className="glass-panel p-4.5 space-y-3 bg-white/90 dark:bg-slate-950/65 border border-slate-200 dark:border-slate-850 shadow-sm relative group hover:border-slate-350 dark:hover:border-slate-800 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-xs font-bold text-slate-800 dark:text-white leading-snug line-clamp-1">
          {task.title}
        </h4>
        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${priorityColor}`}>{task.priority}</span>
      </div>

      {task.description && (
        <p className="text-[11px] text-slate-450 dark:text-slate-500 leading-normal line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Footer controls */}
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-900/60 pt-3 text-[10px] text-slate-400 mt-2">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3 shrink-0" />
          <span>{task.dueDate}</span>
        </span>

        {/* Direction controllers */}
        <div className="flex items-center gap-1">
          {task.status !== 'todo' && (
            <button
              onClick={() => onMove(task.id, task.status === 'done' ? 'progress' : 'todo')}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-650 rounded cursor-pointer"
              title="Move back"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => onDelete(task.id)}
            className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded cursor-pointer"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {task.status !== 'done' && (
            <button
              onClick={() => onMove(task.id, task.status === 'todo' ? 'progress' : 'done')}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-650 rounded cursor-pointer"
              title="Move forward"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
