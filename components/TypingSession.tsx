"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "framer-motion";

export interface StructureTag {
  text: string;
  label: string;
  color: 'blue' | 'green' | 'yellow' | 'pink';
}

export interface Chunk {
  id: string;
  phrase: string;
  translation: string;
  context?: string | null;
  analysis?: string | null;
  structure?: StructureTag[];
}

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
  const inputRef = useRef<HTMLInputElement>(null);

  const isFinished = currentChunkIndex >= initialChunks.length;
  const currentChunk = initialChunks[currentChunkIndex];

  // Helper to save log to API
  const saveLog = async (chunkId: string, currentWpm: number, currentAccuracy: number) => {
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chunkId,
          wpm: currentWpm,
          accuracy: currentAccuracy,
        }),
      });
      console.log(`[API] Log saved for chunk ${chunkId}`);
    } catch (err) {
      console.error('[API] Failed to save log:', err);
    }
  };

  const stats = useMemo(() => {
    const now = endTime || Date.now();
    const durationMinutes = startTime ? (now - startTime) / 60000 : 0;
    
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

  // Keep input focused
  useEffect(() => {
    if (isFinished) return;
    const focusInput = () => inputRef.current?.focus();
    focusInput();
    const interval = setInterval(focusInput, 500);
    return () => clearInterval(interval);
  }, [isFinished, currentChunkIndex]);

  // Listen for Enter key to restart
  useEffect(() => {
    if (!isFinished) return;
    const handleRestartKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") window.location.reload();
    };
    window.addEventListener("keydown", handleRestartKey);
    return () => window.removeEventListener("keydown", handleRestartKey);
  }, [isFinished]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isFinished) return;

    const val = e.target.value;
    if (!startTime && val.length > 0) {
      setStartTime(Date.now());
    }

    const targetPhrase = currentChunk.phrase;
    const lastChar = val[val.length - 1];
    const expectedChar = targetPhrase[val.length - 1];

    if (val.length >= userInput.length) {
      setTotalKeystrokes(prev => prev + 1);
    }

    if (lastChar && expectedChar && lastChar.toLowerCase() === expectedChar.toLowerCase()) {
      const correctedVal = val.slice(0, -1) + expectedChar;
      setUserInput(correctedVal);

      if (correctedVal === targetPhrase) {
        saveLog(currentChunk.id, stats.wpm, stats.accuracy);
        
        if (currentChunkIndex + 1 < initialChunks.length) {
          setCurrentChunkIndex(currentChunkIndex + 1);
          setUserInput("");
        } else {
          setEndTime(Date.now());
          setCurrentChunkIndex(initialChunks.length);
        }
      }
    } else if (val.length < userInput.length) {
      setUserInput(val);
    } else {
      setErrors(prev => prev + 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (currentChunkIndex + 1 < initialChunks.length) {
        setCurrentChunkIndex(prev => prev + 1);
        setUserInput("");
      } else {
        setEndTime(Date.now());
        setCurrentChunkIndex(initialChunks.length);
      }
    }
  };

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-12 bg-white rounded-[40px] shadow-2xl border border-indigo-50">
        <h2 className="text-4xl font-black text-indigo-600 mb-6">Excellent Work! 🏆</h2>
        <div className="grid grid-cols-3 gap-12">
          <div className="flex flex-col">
            <span className="text-gray-400 text-xs uppercase font-black tracking-widest mb-1">Speed</span>
            <span className="text-4xl font-mono font-black text-gray-800">{stats.wpm} <small className="text-sm">WPM</small></span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400 text-xs uppercase font-black tracking-widest mb-1">Accuracy</span>
            <span className="text-4xl font-mono font-black text-gray-800">{stats.accuracy}%</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400 text-xs uppercase font-black tracking-widest mb-1">Progress</span>
            <span className="text-4xl font-mono font-black text-gray-800">100%</span>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="mt-16 px-12 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl hover:shadow-indigo-100 active:scale-95"
        >
          Restart (Press Enter)
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto p-6 relative">
      <input
        ref={inputRef}
        type="text"
        className="absolute opacity-0 pointer-events-none"
        value={userInput}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        autoFocus
      />

      {/* Stats Bar */}
      <div className="flex justify-between items-center mb-12 bg-white/80 backdrop-blur-md px-8 py-5 rounded-[30px] border border-white shadow-xl shadow-indigo-100/20">
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 font-black tracking-widest">SPEED</span>
          <span className="text-2xl font-mono font-black text-indigo-600">{stats.wpm}</span>
        </div>
        <div className="flex-1 mx-12 h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-indigo-500"
            animate={{ width: `${stats.progress}%` }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 font-black tracking-widest">ACCURACY</span>
          <span className="text-2xl font-mono font-black text-indigo-600">{stats.accuracy}%</span>
        </div>
      </div>

      <div 
        key={currentChunkIndex} 
        className="bg-white rounded-[40px] p-14 shadow-2xl shadow-indigo-100/30 border border-indigo-50 relative overflow-hidden"
        onClick={() => inputRef.current?.focus()}
      >
        {currentChunk.context && (
           <div className="flex items-baseline gap-2 mb-0">
             <span className="text-indigo-400 text-xs font-black uppercase tracking-widest whitespace-nowrap">Context:</span>
             <p className="text-indigo-600 font-bold text-lg italic">{currentChunk.context}</p>
           </div>
        )}

        <div className="mt-12 pt-8 border-t border-gray-50">
          <div className="flex items-center gap-2 mb-0">
            <span className="text-gray-400 text-xs font-black uppercase tracking-widest whitespace-nowrap">You can say:</span>
            <p className="text-[14px] text-gray-700 font-bold">
              {currentChunk.translation}
            </p>
          </div>

          {currentChunk.analysis && (
            <div className="mt-4 p-4 bg-orange-50/50 border-l-4 border-orange-200 rounded-r-xl">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black text-orange-400 uppercase tracking-wider">Analysis:</span>
              </div>
              <p className="text-[13px] text-orange-700/80 font-medium leading-relaxed">
                {currentChunk.analysis}
              </p>
            </div>
          )}

          <div className="relative mt-12 font-mono text-5xl leading-[1.2] tracking-tight break-words select-none flex flex-wrap justify-start gap-x-[0.1em]">
            {currentChunk.phrase.split("").map((char, index) => {
              let color = "text-gray-100"; 
              if (index < userInput.length) {
                color = "text-indigo-600 font-black"; 
              }
              const isCurrent = index === userInput.length;
              return (
                <span key={index} className={`${color} relative inline-block transition-colors duration-150`}>
                  {char === " " ? "\u00A0" : char}
                  {isCurrent && (
                    <motion.span
                      className="absolute bottom-0 left-0 w-full h-1 bg-indigo-500 rounded-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>
        
        <div className="mt-20 pt-8 border-t border-gray-50 text-center">
           <p className="text-[10px] text-gray-300 font-black uppercase tracking-widest">
             Press Enter to skip • Results are saved to SQLite
           </p>
        </div>
      </div>
    </div>
  );
}
