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
