"use client";

import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  Folder, 
  FileText,
  Tag,
  Mic,
  Headphones,
  BookOpen,
  PenTool,
  GraduationCap,
  Trophy,
  AlertCircle,
  Zap,
  Calendar
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  Tag, Mic, Headphones, BookOpen, PenTool, GraduationCap, Trophy, AlertCircle, Zap, Calendar, Folder
};

interface CategoryNode {
  id: string;
  name: string;
  icon: string | null;
  _count: { chunks: number };
  children: CategoryNode[];
}

interface CategoryTreeProps {
  nodes: CategoryNode[];
  onSelect: (category: CategoryNode) => void;
  selectedId?: string;
  level?: number;
}

const CategoryItem = ({ node, onSelect, selectedId, level = 0 }: { 
  node: CategoryNode, 
  onSelect: (c: CategoryNode) => void, 
  selectedId?: string,
  level?: number 
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;
  
  const IconComponent = ICON_MAP[node.icon || 'Tag'] || Tag;

  return (
    <div className="select-none">
      <div 
        className={`flex items-center py-2 px-3 rounded-xl cursor-pointer transition-all ${
          isSelected ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-gray-100 text-gray-600'
        }`}
        style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}
        onClick={() => onSelect(node)}
      >
        <div 
          className="w-5 h-5 flex items-center justify-center mr-1"
          onClick={(e) => {
            if (hasChildren) {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }
          }}
        >
          {hasChildren ? (
            isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
          ) : null}
        </div>
        
        <IconComponent className={`w-4 h-4 mr-2 ${isSelected ? 'text-indigo-600' : 'text-gray-400'}`} />
        <span className="text-sm font-medium truncate">{node.name}</span>
        
        {node._count.chunks > 0 && (
          <span className="ml-auto text-[10px] font-bold bg-white/50 px-1.5 py-0.5 rounded-md border border-black/5 opacity-60">
            {node._count.chunks}
          </span>
        )}
      </div>

      {hasChildren && isOpen && (
        <div className="mt-1">
          {node.children.map(child => (
            <CategoryItem 
              key={child.id} 
              node={child} 
              onSelect={onSelect} 
              selectedId={selectedId} 
              level={level + 1} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function CategoryTree({ nodes, onSelect, selectedId }: CategoryTreeProps) {
  return (
    <div className="space-y-1">
      {nodes.map(node => (
        <CategoryItem 
          key={node.id} 
          node={node} 
          onSelect={onSelect} 
          selectedId={selectedId} 
        />
      ))}
    </div>
  );
}
