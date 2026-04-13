import React from 'react';
import { motion } from 'framer-motion';

interface WordSlotProps {
  word: string;
  typed: string; // The portion of this word the user has typed so far
  isCurrent: boolean;
  colorClass?: string; // For grammatical underlining if needed, default to gray
}

export function WordSlot({ word, typed, isCurrent, colorClass = "border-gray-200" }: WordSlotProps) {
  const chars = word.split('');
  
  return (
    <div className="flex flex-col items-center mx-2 my-2">
      <div className="flex">
        {chars.map((char, i) => {
          let color = "text-gray-300";
          if (i < typed.length) {
             color = "text-indigo-600 font-black";
          }
          return (
            <span key={i} className={`text-4xl font-mono ${color}`}>
              {char}
            </span>
          );
        })}
      </div>
      {/* Word Underline */}
      <div className={`w-full h-1 mt-2 rounded-full relative ${isCurrent ? 'bg-gray-200' : colorClass} border-b-4 ${colorClass}`}>
        {isCurrent && (
           <motion.div
             className="absolute top-0 left-0 h-full bg-indigo-500 rounded-full"
             initial={{ width: '0%' }}
             animate={{ width: `${(typed.length / Math.max(1, word.length)) * 100}%` }}
             transition={{ duration: 0.1 }}
           />
        )}
      </div>
    </div>
  );
}
