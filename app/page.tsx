"use client";

import React, { useState, useEffect } from "react";
import TypingSession from "@/components/TypingSession";
import SessionSetup from "@/components/SessionSetup";

interface Chunk {
  id: string;
  phrase: string;
  translation: string;
  context?: string | null;
  analysis?: string | null;
  difficulty: number;
}

export default function Home() {
  const [isStarted, setIsStarted] = useState(false);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTotal() {
      try {
        const res = await fetch("/api/chunks");
        const data = await res.json();
        setTotalAvailable(data.length);
      } catch (err) {
        console.error("Failed to fetch count:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchTotal();
  }, []);

  const handleStart = async (config: { limit: number; difficulty: string }) => {
    setIsLoading(true);
    console.log(`[Setup] Starting session with config:`, config);
    try {
      // Add timestamp to bypass caching
      const res = await fetch(`/api/chunks?t=${Date.now()}`);
      let data: Chunk[] = await res.json();
      console.log(`[Setup] Raw data from API:`, data);

      // 1. Filter by difficulty
      if (config.difficulty !== "all") {
        const targetDiff = Number(config.difficulty);
        console.log(`[Setup] Looking for difficulty: ${targetDiff}`);
        data = data.filter(c => {
          const chunkDiff = Number(c.difficulty);
          const isMatch = chunkDiff === targetDiff;
          if (isMatch) console.log(`  Match found: "${c.phrase}" (Diff: ${chunkDiff})`);
          return isMatch;
        });
      }

      if (data.length === 0) {
        console.warn("[Setup] No chunks matched the criteria!");
      }

      // 2. Shuffle data
      data = data.sort(() => Math.random() - 0.5);

      // 3. Apply limit
      if (config.limit > 0) {
        data = data.slice(0, config.limit);
        console.log(`[Setup] Chunks after applying limit (${config.limit}): ${data.length}`);
      }

      setChunks(data);
      setIsStarted(true);
    } catch (err) {
      console.error("Failed to fetch chunks:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9ff]">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f9ff] py-20 px-4">
      <div className="max-w-[75%] mx-auto">
        <header className="text-center mb-0">
          <h1 className="text-5xl font-black text-gray-900 mb-4 tracking-tight">
            English <span className="text-indigo-600">Typing</span>
          </h1>
          <p className="text-gray-500 text-lg font-medium">
            Master your vocabulary through interactive muscle memory practice.
          </p>
        </header>

        {!isStarted ? (
          <SessionSetup onStart={handleStart} totalAvailable={totalAvailable} />
        ) : (
          <TypingSession initialChunks={chunks} />
        )}
      </div>
    </main>
  );
}
