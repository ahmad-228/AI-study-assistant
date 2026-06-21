'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers,
  ChevronRight,
  ChevronLeft,
  RotateCw,
  Plus,
  Check,
  X,
  FileSignature,
  ArrowRight
} from 'lucide-react';

interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

interface Deck {
  id: string;
  name: string;
  cardsCount: number;
  iconColor: string;
  cards: Flashcard[];
}

const initialDecks: Deck[] = [
  {
    id: 'bio',
    name: 'Biology Foundations',
    cardsCount: 4,
    iconColor: 'bg-emerald-500/10 text-emerald-600',
    cards: [
      { id: 'b1', question: 'What is the function of Mitochondria?', answer: 'It is the powerhouse of the cell, generating adenosine triphosphate (ATP) through cellular respiration.' },
      { id: 'b2', question: 'Define Photosynthesis.', answer: 'The process by which green plants use sunlight to synthesize nutrients from carbon dioxide and water.' },
      { id: 'b3', question: 'What is DNA stand for?', answer: 'Deoxyribonucleic Acid. It carries the genetic instructions used in the growth, development, and functioning of all organisms.' },
      { id: 'b4', question: 'What is osmosis?', answer: 'The movement of water molecules from a region of higher water potential to a region of lower water potential through a partially permeable membrane.' }
    ]
  },
  {
    id: 'chem',
    name: 'Organic Chemistry',
    cardsCount: 3,
    iconColor: 'bg-blue-500/10 text-blue-600',
    cards: [
      { id: 'c1', question: 'What is a covalent bond?', answer: 'A chemical bond formed when electrons are shared between two atoms.' },
      { id: 'c2', question: 'Define an isomer.', answer: 'Molecules that have the same molecular formula but different structural arrangements.' },
      { id: 'c3', question: 'What is the pH range of a strong acid?', answer: 'Typically ranges from 0 to 3.' }
    ]
  }
];

export default function FlashcardsPage() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // Custom Card Creator form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  // Practice score states
  const [reviewCount, setReviewCount] = useState(0);
  const [gotItCount, setGotItCount] = useState(0);

  useEffect(() => {
    const savedDecks = localStorage.getItem('flashcardDecks');
    if (savedDecks) {
      setDecks(JSON.parse(savedDecks));
    } else {
      localStorage.setItem('flashcardDecks', JSON.stringify(initialDecks));
      setDecks(initialDecks);
    }
  }, []);

  const handleSelectDeck = (deck: Deck) => {
    setSelectedDeck(deck);
    setCurrentCardIdx(0);
    setIsFlipped(false);
    setReviewCount(0);
    setGotItCount(0);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleCardFeedback = (status: 'review' | 'gotit') => {
    if (status === 'review') setReviewCount((prev) => prev + 1);
    else setGotItCount((prev) => prev + 1);

    setIsFlipped(false);
    
    // Go to next card after brief delay to let flip animation complete
    setTimeout(() => {
      if (selectedDeck && currentCardIdx < selectedDeck.cards.length - 1) {
        setCurrentCardIdx((prev) => prev + 1);
      } else {
        // Reset or finish
        setCurrentCardIdx(0);
        alert(`Session complete! You got ${gotItCount + (status === 'gotit' ? 1 : 0)} out of ${selectedDeck?.cards.length} cards right.`);
        setReviewCount(0);
        setGotItCount(0);
      }
    }, 150);
  };

  const handleCreateDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckName.trim()) return;

    const newDeck: Deck = {
      id: Date.now().toString(),
      name: newDeckName,
      cardsCount: 0,
      iconColor: 'bg-purple-500/10 text-purple-600',
      cards: []
    };

    const updated = [...decks, newDeck];
    setDecks(updated);
    localStorage.setItem('flashcardDecks', JSON.stringify(updated));
    setSelectedDeck(newDeck);
    setCurrentCardIdx(0);
    setIsFlipped(false);
    setNewDeckName('');
    setShowAddForm(false);
  };

  const handleAddCardToDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeck || !newQuestion.trim() || !newAnswer.trim()) return;

    const newCard: Flashcard = {
      id: Date.now().toString(),
      question: newQuestion,
      answer: newAnswer
    };

    const updatedDecks = decks.map((d) => {
      if (d.id === selectedDeck.id) {
        return {
          ...d,
          cardsCount: d.cards.length + 1,
          cards: [...d.cards, newCard]
        };
      }
      return d;
    });

    setDecks(updatedDecks);
    localStorage.setItem('flashcardDecks', JSON.stringify(updatedDecks));
    setSelectedDeck(updatedDecks.find((d) => d.id === selectedDeck.id) || null);
    
    setNewQuestion('');
    setNewAnswer('');
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      {selectedDeck && (
        <button
          onClick={() => setSelectedDeck(null)}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Decks</span>
        </button>
      )}

      {/* Main Grid View: Deck Selector */}
      {!selectedDeck && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold font-poppins text-slate-800 dark:text-white">Active Recall Flashcards</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Test your retention speed and review key concepts.</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-1.5 self-start cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Deck</span>
            </button>
          </div>

          {/* Add Deck Form Drawer */}
          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="glass-panel p-6 overflow-hidden max-w-md"
              >
                <form onSubmit={handleCreateDeck} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Deck Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Physics Formulae"
                      value={newDeckName}
                      onChange={(e) => setNewDeckName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-sm text-slate-800 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md transition-colors"
                  >
                    Create Deck
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Deck List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {decks.map((deck) => (
              <div
                key={deck.id}
                onClick={() => handleSelectDeck(deck)}
                className="glass-panel p-6 hover:border-slate-350 dark:hover:border-slate-800 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between select-none"
              >
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${deck.iconColor}`}>
                    <Layers className="w-5.5 h-5.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-md font-bold text-slate-800 dark:text-white truncate font-poppins">{deck.name}</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{deck.cards.length} cards in deck</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-purple-400 mt-6 self-end">
                  <span>Start Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Deck Session View */}
      {selectedDeck && (
        <div className="max-w-xl mx-auto flex flex-col items-center space-y-8 py-4">
          <div className="text-center">
            <h3 className="text-xl font-bold font-poppins text-slate-800 dark:text-white">{selectedDeck.name}</h3>
            <p className="text-xs text-slate-400 mt-1">
              Card {currentCardIdx + 1} of {selectedDeck.cards.length} &bull; got {gotItCount} correct
            </p>
          </div>

          {/* 3D Flip Card Container */}
          {selectedDeck.cards.length > 0 ? (
            <div className="w-full flex flex-col items-center gap-6">
              {/* Card visualizer */}
              <div
                onClick={handleFlip}
                className="w-full h-72 cursor-pointer relative select-none"
                style={{ perspective: '1000px' }}
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full relative"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Front side */}
                  <div
                    className="absolute inset-0 glass-panel p-8 flex flex-col justify-between items-center text-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Question</span>
                    <p className="text-lg font-bold text-slate-800 dark:text-white px-4">
                      {selectedDeck.cards[currentCardIdx].question}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Click card to reveal definition</span>
                    </div>
                  </div>

                  {/* Back side */}
                  <div
                    className="absolute inset-0 glass-panel p-8 flex flex-col justify-between items-center text-center bg-slate-50 dark:bg-slate-900 border border-slate-350 dark:border-slate-800"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  >
                    <span className="text-[10px] font-bold text-blue-500 dark:text-purple-400 uppercase tracking-widest mt-2">Definition / Answer</span>
                    <p className="text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200 px-4">
                      {selectedDeck.cards[currentCardIdx].answer}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Click to flip back</span>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Swipe/Status Controls */}
              <div className="flex justify-center gap-4 w-full">
                <button
                  onClick={() => handleCardFeedback('review')}
                  className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/25 text-rose-600 dark:text-rose-450 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                  <span>Still Learning</span>
                </button>
                <button
                  onClick={() => handleCardFeedback('gotit')}
                  className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/25 text-emerald-600 dark:text-emerald-450 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Check className="w-4.5 h-4.5" />
                  <span>Know It!</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-10 text-center text-slate-450 w-full">
              <Layers className="w-8 h-8 text-slate-350 dark:text-slate-650 mx-auto mb-3" />
              <p className="text-sm font-semibold">No flashcards in this deck</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Use the card creator form below to add cards.</p>
            </div>
          )}

          {/* Card creator drawer form */}
          <div className="w-full border-t border-slate-200 dark:border-slate-800/80 pt-6">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <FileSignature className="w-4.5 h-4.5 text-blue-500" />
              <span>Add custom cards to this deck</span>
            </h4>
            <form onSubmit={handleAddCardToDeck} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Question / Term</label>
                  <input
                    type="text"
                    placeholder="e.g. What is the molecular weight of H2O?"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-xs text-slate-800 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Answer / Definition</label>
                  <input
                    type="text"
                    placeholder="e.g. 18.015 g/mol"
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-purple-500 rounded-xl text-xs text-slate-800 dark:text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="py-2 px-4 bg-slate-800 dark:bg-slate-900 hover:bg-slate-700 dark:hover:bg-slate-800 border border-slate-750 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md transition-colors"
              >
                Add Card
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
