'use client';

import React, { useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CategoryNode {
  id: string;
  name: string;
  icon?: string | null;
  description?: string | null;
  children?: CategoryNode[];
  _count?: {
    chunks: number;
  };
}

interface CategoryTreeProps {
  categories: CategoryNode[];
  onSelect: (category: CategoryNode) => void;
  selectedId?: string;
}

const CategoryIcon = ({ name, className }: { name?: string | null; className?: string }) => {
  if (!name) return <Tag className={className} />;
  
  // Use Lucide icon if it exists, otherwise fallback to Tag
  const Icon = (LucideIcons as any)[name] || Tag;
  return <Icon className={className} />;
};

const TreeNode = ({ 
  node, 
  level, 
  onSelect, 
  selectedId 
}: { 
  node: CategoryNode; 
  level: number;
  onSelect: (category: CategoryNode) => void;
  selectedId?: string;
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="select-none">
      <div 
        className={cn(
          "flex items-center py-2 px-3 rounded-lg cursor-pointer transition-colors group",
          isSelected ? "bg-indigo-50 text-indigo-700" : "hover:bg-gray-100 text-gray-700"
        )}
        style={{ paddingLeft: `${level * 1.25 + 0.75}rem` }}
        onClick={() => onSelect(node)}
      >
        <span 
          className="w-5 h-5 flex items-center justify-center mr-1 text-gray-400 group-hover:text-gray-600"
          onClick={hasChildren ? toggleExpand : undefined}
        >
          {hasChildren ? (
            isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
          ) : null}
        </span>
        
        <span className={cn(
          "mr-2",
          isSelected ? "text-indigo-600" : "text-gray-400 group-hover:text-gray-500"
        )}>
          {hasChildren ? (
            isExpanded ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4" />
          ) : (
            <CategoryIcon name={node.icon} className="w-4 h-4" />
          )}
        </span>
        
        <span className="text-sm font-medium truncate flex-1">{node.name}</span>
        
        {node._count && node._count.chunks > 0 && (
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 ml-2">
            {node._count.chunks}
          </span>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="mt-1">
          {node.children!.map(child => (
            <TreeNode 
              key={child.id} 
              node={child} 
              level={level + 1} 
              onSelect={onSelect}
              selectedId={selectedId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function CategoryTree({ categories, onSelect, selectedId }: CategoryTreeProps) {
  if (!categories || categories.length === 0) {
    return (
      <div className="p-8 text-center border-2 border-dashed border-gray-200 rounded-2xl">
        <p className="text-sm text-gray-400">No categories found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {categories.map(category => (
        <TreeNode 
          key={category.id} 
          node={category} 
          level={0} 
          onSelect={onSelect}
          selectedId={selectedId}
        />
      ))}
    </div>
  );
}
