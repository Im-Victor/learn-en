# TypingSession UI Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the `TypingSession` component to feature word-level underlining, a bottom control navigation bar, and color-coded grammatical structure visualization (using mock data), matching a light-themed layered deconstruction design.

**Architecture:** The monolithic `TypingSession.tsx` will be broken down. We will update the `Chunk` interface to support a `structure` array for grammar tags. We will create sub-components for the grammatical labels (`GrammarLabel`), the word slots (`WordSlot`), and the bottom control bar (`ControlBar`). The main typing logic will shift from character-based tracking to a hybrid approach that still tracks characters but renders them grouped by words with under-word indicators.

**Tech Stack:** Next.js, React (Hooks), Tailwind CSS, Framer Motion.

---

### Task 1: Update Chunk Interface and Mock Data

**Files:**
- Modify: `components/TypingSession.tsx`

- [ ] **Step 1: Update `Chunk` interface in `components/TypingSession.tsx`**

```tsx
// Inside components/TypingSession.tsx, update the Chunk interface:
export interface StructureTag {
  text: string;
  label: string;
  color: 'blue' | 'green' | 'yellow' | 'pink'; // Subject, Predicate, Object, Adverbial
}

export interface Chunk {
  id: string;
  phrase: string;
  translation: string;
  context?: string | null;
  analysis?: string | null;
  structure?: StructureTag[]; // New optional field for grammar structure
}
```

- [ ] **Step 2: Commit interface changes**
```bash
git add components/TypingSession.tsx
git commit -m "refactor: add structure field to Chunk interface"
```

### Task 2: Create Sub-components

**Files:**
- Create: `components/typing/GrammarLabel.tsx`
- Create: `components/typing/WordSlot.tsx`
- Create: `components/typing/ControlBar.tsx`

- [ ] **Step 1: Create `GrammarLabel.tsx`**
```tsx
import React from 'react';

interface GrammarLabelProps {
  label: string;
  color: 'blue' | 'green' | 'yellow' | 'pink';
}

const colorMap = {
  blue: 'bg-blue-500 text-white',
  green: 'bg-green-500 text-white',
  yellow: 'bg-yellow-500 text-black',
  pink: 'bg-pink-500 text-white',
};

export function GrammarLabel({ label, color }: GrammarLabelProps) {
  return (
    <div className={`px-2 py-1 rounded text-xs font-bold ${colorMap[color]} shadow-sm`}>
      {label}
    </div>
  );
}
```

- [ ] **Step 2: Create `WordSlot.tsx`**
```tsx
import React from 'react';
import { motion } from 'framer-motion';

interface WordSlotProps {
  word: string;
  typed: string; // The portion of this word the user has typed so far
  isCurrent: boolean;
  colorClass?: string; // For grammatical underlining if needed, default to gray
}

export function WordSlot({ word, typed, isCurrent, colorClass = "border-gray-300" }: WordSlotProps) {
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
      <div className={`w-full h-1 mt-2 rounded-full relative ${isCurrent ? 'bg-gray-200' : colorClass}`}>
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
```

- [ ] **Step 3: Create `ControlBar.tsx`**
```tsx
import React from 'react';

interface ControlBarProps {
  onPrev: () => void;
  onNext: () => void;
  onPlayAudio: () => void;
  onToggleStructure: () => void;
  showStructure: boolean;
  canGoPrev: boolean;
  canGoNext: boolean;
}

export function ControlBar({ onPrev, onNext, onPlayAudio, onToggleStructure, showStructure, canGoPrev, canGoNext }: ControlBarProps) {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-2xl border border-gray-100">
      <button 
        onClick={onPrev} 
        disabled={!canGoPrev}
        className="p-3 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
      >
        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
      </button>
      
      <button 
        onClick={onPlayAudio}
        className="p-3 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM18.584 5.106a.75.75 0 011.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 11-1.06-1.06 8.25 8.25 0 000-11.668.75.75 0 010-1.06z" /><path d="M15.932 7.757a.75.75 0 011.061 0 4.5 4.5 0 010 6.364.75.75 0 01-1.06-1.06 3 3 0 000-4.243.75.75 0 010-1.061z" /></svg>
      </button>

      <button 
        onClick={onToggleStructure}
        className={`px-4 py-2 rounded-full font-bold text-sm transition-colors ${showStructure ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
      >
        {showStructure ? 'Hide Structure' : 'View Structure'}
      </button>

      <button 
        onClick={onNext}
        disabled={!canGoNext}
        className="p-3 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
      >
         <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Commit new components**
```bash
git add components/typing/
git commit -m "feat: add WordSlot, GrammarLabel, and ControlBar components"
```

### Task 3: Refactor TypingSession Main Layout

**Files:**
- Modify: `components/TypingSession.tsx`

- [ ] **Step 1: Import new components and add state**
```tsx
// Add to imports in components/TypingSession.tsx
import { WordSlot } from './typing/WordSlot';
import { GrammarLabel } from './typing/GrammarLabel';
import { ControlBar } from './typing/ControlBar';

// Inside TypingSession component, add state:
const [showStructure, setShowStructure] = useState(true);

// Helper to split phrase into words while preserving spaces for typing logic
const words = useMemo(() => {
  if (!currentChunk) return [];
  const splits = currentChunk.phrase.split(' ');
  let charOffset = 0;
  return splits.map((w, i) => {
    const start = charOffset;
    const end = start + w.length;
    charOffset = end + 1; // +1 for the space
    return { text: w, start, end, isLast: i === splits.length - 1 };
  });
}, [currentChunk]);
```

- [ ] **Step 2: Render Grammar Structure (Mock)**

```tsx
// Inside the return statement of TypingSession, replace the character map div with:
<div className="relative mt-8 select-none">
  {showStructure && currentChunk.structure && (
    <div className="flex flex-wrap justify-center gap-4 mb-6">
       {currentChunk.structure.map((tag, idx) => (
         <div key={idx} className="flex flex-col items-center">
            <GrammarLabel label={tag.label} color={tag.color} />
            <div className={`w-full h-1 mt-2 ${
               tag.color === 'blue' ? 'bg-blue-500' :
               tag.color === 'green' ? 'bg-green-500' :
               tag.color === 'yellow' ? 'bg-yellow-500' : 'bg-pink-500'
            }`} />
            <span className="text-sm font-bold mt-1 text-gray-700">{tag.text}</span>
         </div>
       ))}
    </div>
  )}

  <div className="flex flex-wrap justify-center items-end gap-x-2 gap-y-6">
    {words.map((w, idx) => {
      let typedPortion = "";
      if (userInput.length > w.start) {
         typedPortion = userInput.substring(w.start, Math.min(userInput.length, w.end));
      }
      const isCurrent = userInput.length >= w.start && userInput.length <= w.end;
      
      let colorClass = "border-gray-200";
      if (showStructure && currentChunk.structure) {
         const matchingTag = currentChunk.structure.find(tag => tag.text.includes(w.text));
         if (matchingTag) {
           colorClass = matchingTag.color === 'blue' ? 'border-blue-500' :
                        matchingTag.color === 'green' ? 'border-green-500' :
                        matchingTag.color === 'yellow' ? 'border-yellow-500' : 'border-pink-500';
         }
      }

      return (
        <React.Fragment key={idx}>
          <WordSlot 
            word={w.text} 
            typed={typedPortion} 
            isCurrent={isCurrent} 
            colorClass={colorClass}
          />
          {!w.isLast && (
             <div className="w-4 h-12 flex items-end justify-center pb-2">
               {userInput.length > w.end && <span className="text-indigo-300 font-bold">·</span>}
             </div>
          )}
        </React.Fragment>
      );
    })}
  </div>
</div>

{/* Add Control Bar at the bottom of the main container */}
<ControlBar 
  onPrev={() => currentChunkIndex > 0 && setCurrentChunkIndex(p => p - 1)}
  onNext={() => currentChunkIndex < initialChunks.length - 1 && setCurrentChunkIndex(p => p + 1)}
  onPlayAudio={() => console.log('Play audio')}
  onToggleStructure={() => setShowStructure(!showStructure)}
  showStructure={showStructure}
  canGoPrev={currentChunkIndex > 0}
  canGoNext={currentChunkIndex < initialChunks.length - 1}
/>
```

- [ ] **Step 3: Commit UI Layout Changes**
```bash
git add components/TypingSession.tsx
git commit -m "feat: implement layered deconstruction UI with WordSlot and ControlBar"
```

### Task 4: Inject Mock Structure Data for Testing

**Files:**
- Modify: `components/SessionSetup.tsx`

- [ ] **Step 1: Map mock structure data to the first few chunks**

```typescript
// Open components/SessionSetup.tsx and add mock data injection:
// Inside the handleStartSession or similar, where chunks are passed to onStart:
const chunksWithMockStructure = chunks.map((chunk, index) => {
  if (index === 0) {
     return {
       ...chunk,
       structure: [
         { text: "I", label: "主语", color: "blue" },
         { text: "don't want", label: "谓语", color: "green" },
         { text: "to be here", label: "宾语", color: "yellow" },
         { text: "all the day", label: "状语", color: "pink" }
       ]
     };
  }
  return chunk;
});
```

- [ ] **Step 2: Commit Mock Data**
```bash
git add components/SessionSetup.tsx
git commit -m "test: inject mock grammatical structure data for UI testing"
```