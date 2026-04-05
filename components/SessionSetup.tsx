"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Settings2, Play, Layers, Target } from "lucide-react";

interface SessionSetupProps {
  onStart: (config: { limit: number; difficulty: string }) => void;
  totalAvailable: number;
}

export default function SessionSetup({ onStart, totalAvailable }: SessionSetupProps) {
  const [limit, setLimit] = useState(10);
  const [difficulty, setDifficulty] = useState("all");

  const limits = [5, 10, 20, 0]; // 0 means all
  const difficulties = [
    { id: "all", label: "All Levels" },
    { id: "1", label: "Easy" },
    { id: "3", label: "Medium" },
    { id: "5", label: "Hard" },
  ];

  return (
    <div className="max-w-2xl mx-auto p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[40px] p-12 shadow-2xl shadow-indigo-100/50 border border-indigo-50"
      >
        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
            <Settings2 size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Session Setup</h2>
            <p className="text-gray-400 text-sm font-medium">Customize your practice routine</p>
          </div>
        </div>

        <div className="space-y-10">
          {/* Number of Chunks */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Layers size={16} className="text-indigo-400" />
              <span className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Number of items</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {limits.map((num) => (
                <button
                  key={num}
                  onClick={() => setLimit(num)}
                  className={`px-6 py-3 rounded-2xl font-bold transition-all ${
                    limit === num 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" 
                    : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                  }`}
                >
                  {num === 0 ? "All" : num}
                </button>
              ))}
              <span className="ml-2 py-3 text-xs text-gray-300 font-medium flex items-center">
                ({totalAvailable} available)
              </span>
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Target size={16} className="text-indigo-400" />
              <span className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Difficulty Level</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {difficulties.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDifficulty(d.id)}
                  className={`px-4 py-3 rounded-2xl font-bold text-sm transition-all ${
                    difficulty === d.id 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" 
                    : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={() => onStart({ limit, difficulty })}
          className="w-full mt-16 py-5 bg-indigo-600 text-white rounded-[24px] font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-[0.98]"
        >
          <Play size={20} fill="currentColor" />
          Let's Start Training
        </button>
      </motion.div>
    </div>
  );
}
