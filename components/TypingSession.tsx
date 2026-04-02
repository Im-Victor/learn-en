"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Chunk } from "@/lib/parser";

interface TypingSessionProps {
  initialChunks: Chunk[];
}

export default function TypingSession({ initialChunks }: TypingSessionProps) {
  const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [errors, setErrors] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);

  const currentChunk = initialChunks[currentChunkIndex];
  const isFinished = currentChunkIndex >= initialChunks.length;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (isFinished) return;

      // Ignore non-character keys (except Space and Backspace)
      if (e.key.length > 1 && e.key !== "Backspace" && e.key !== "Enter") {
        return;
      }

      if (!startTime) {
        setStartTime(Date.now());
      }

      const targetPhrase = currentChunk.phrase;

      if (e.key === "Backspace") {
        setUserInput((prev) => prev.slice(0, -1));
        return;
      }

      if (e.key === "Enter") {
          // Optional: handle enter if we want to allow skipping or manual submission
          return;
      }

      setTotalKeystrokes((prev) => prev + 1);

      const nextChar = targetPhrase[userInput.length];
      
      // Check if correct (case-insensitive option could be here, but usually exact is better for learning)
      // For this app, let's go with exact matching as per "English phrases matching"
      if (e.key === nextChar) {
        const newInput = userInput + e.key;
        setUserInput(newInput);

        // Auto-advance if finished the phrase
        if (newInput === targetPhrase) {
          if (currentChunkIndex + 1 < initialChunks.length) {
            setTimeout(() => {
              setCurrentChunkIndex((prev) => prev + 1);
              setUserInput("");
            }, 100);
          } else {
            setEndTime(Date.now());
            setCurrentChunkIndex((prev) => prev + 1);
          }
        }
      } else {
        setErrors((prev) => prev + 1);
      }
    },
    [currentChunk, currentChunkIndex, initialChunks.length, isFinished, startTime, userInput]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const stats = useMemo(() => {
    const now = endTime || Date.now();
    const durationMinutes = startTime ? (now - startTime) / 60000 : 0;
    
    // Total characters typed in correct phrases so far
    let completedChars = 0;
    for (let i = 0; i < currentChunkIndex; i++) {
        if (initialChunks[i]) completedChars += initialChunks[i].phrase.length;
    }
    completedChars += userInput.length;

    const wpm = durationMinutes > 0 ? Math.round((completedChars / 5) / durationMinutes) : 0;
    const accuracy = totalKeystrokes > 0 ? Math.round(((totalKeystrokes - errors) / totalKeystrokes) * 100) : 100;
    const progress = Math.round((currentChunkIndex / initialChunks.length) * 100);

    return { wpm, accuracy, progress };
  }, [currentChunkIndex, initialChunks, userInput.length, startTime, endTime, totalKeystrokes, errors]);

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white/50 backdrop-blur-sm rounded-2xl shadow-xl">
        <h2 className="text-4xl font-bold text-green-600 mb-4">Practice Complete! 🎉</h2>
        <div className="grid grid-cols-3 gap-8 mt-8">
          <div className="flex flex-col">
            <span className="text-gray-500 text-sm uppercase tracking-wider">Speed</span>
            <span className="text-3xl font-bold">{stats.wpm} WPM</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-500 text-sm uppercase tracking-wider">Accuracy</span>
            <span className="text-3xl font-bold">{stats.accuracy}%</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-500 text-sm uppercase tracking-wider">Progress</span>
            <span className="text-3xl font-bold">100%</span>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="mt-12 px-8 py-3 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors shadow-lg hover:shadow-indigo-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Stats Bar */}
      <div className="flex justify-between items-center mb-12 bg-white/30 backdrop-blur-md px-6 py-4 rounded-full border border-white/50 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">SPEED</span>
          <span className="text-xl font-mono font-bold text-indigo-600">{stats.wpm}</span>
        </div>
        <div className="flex-1 mx-8 h-1 bg-gray-200 rounded-full overflow-hidden relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-indigo-500"
            initial={{ width: 0 }}
            animate={{ width: `${stats.progress}%` }}
            transition={{ type: "spring", stiffness: 50 }}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">ACCURACY</span>
          <span className="text-xl font-mono font-bold text-indigo-600">{stats.accuracy}%</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentChunkIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-3xl p-10 shadow-2xl shadow-indigo-100/50 border border-gray-100 relative overflow-hidden"
        >
          {/* Subtle background pattern */}
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <span className="text-8xl font-black">“</span>
          </div>

          <div className="mb-8">
            <h3 className="text-indigo-500 text-sm font-bold uppercase tracking-[0.2em] mb-2">Current Phrase</h3>
            <p className="text-2xl text-gray-400 font-medium leading-relaxed italic">
              {currentChunk.translation}
            </p>
            {currentChunk.context && (
               <p className="mt-2 text-sm text-gray-400 bg-gray-50 inline-block px-3 py-1 rounded-md">
                 Scene: {currentChunk.context}
               </p>
            )}
          </div>

          <div className="relative mt-12 font-mono text-4xl leading-relaxed tracking-tight break-words select-none">
            {/* Target text (faded) */}
            <div className="text-gray-100 absolute top-0 left-0 w-full h-full pointer-events-none">
              {currentChunk.phrase}
            </div>
            
            {/* User typed text */}
            <div className="relative z-10">
              {currentChunk.phrase.split("").map((char, index) => {
                let color = "text-gray-300";
                if (index < userInput.length) {
                  color = "text-indigo-600";
                }
                
                const isCurrent = index === userInput.length;
                
                return (
                  <span key={index} className={`${color} relative`}>
                    {char}
                    {isCurrent && (
                      <motion.span
                        className="absolute -bottom-1 left-0 w-full h-1 bg-indigo-400"
                        layoutId="cursor"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ repeat: Infinity, duration: 0.8, repeatType: "reverse" }}
                      />
                    )}
                  </span>
                );
              })}
            </div>
          </div>
          
          <div className="mt-12 text-sm text-gray-300 font-medium text-center">
             Start typing to begin your session
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
