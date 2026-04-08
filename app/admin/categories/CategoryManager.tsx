'use client';

import React, { useState } from 'react';
import CategoryTree, { CategoryNode } from '@/components/CategoryTree';
import { 
  Tag, 
  ChevronRight, 
  Info, 
  BarChart3, 
  Edit3, 
  Trash2, 
  ExternalLink,
  BookOpen
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface CategoryManagerProps {
  initialTree: CategoryNode[];
}

const CategoryIcon = ({ name, className }: { name?: string | null; className?: string }) => {
  if (!name) return <Tag className={className} />;
  const Icon = (LucideIcons as any)[name] || Tag;
  return <Icon className={className} />;
};

export default function CategoryManager({ initialTree }: CategoryManagerProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryNode | null>(
    initialTree.length > 0 ? initialTree[0] : null
  );

  return (
    <div className="flex h-full gap-6">
      {/* Left Column: Tree Navigation */}
      <div className="w-80 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Navigation</h2>
          <p className="text-xs text-gray-500 mt-0.5">Hierarchical structure</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3">
          <CategoryTree 
            categories={initialTree} 
            onSelect={setSelectedCategory} 
            selectedId={selectedCategory?.id}
          />
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <button className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm shadow-indigo-100 flex items-center justify-center">
            <Tag className="w-4 h-4 mr-2" />
            New Category
          </button>
        </div>
      </div>

      {/* Right Column: Detail View */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
        {selectedCategory ? (
          <>
            {/* Detail Header */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 mr-4">
                    <CategoryIcon name={selectedCategory.icon} className="w-8 h-8" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{selectedCategory.name}</h1>
                    <div className="flex items-center mt-1 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Tag className="w-3 h-3 mr-1" />
                        Category ID: {selectedCategory.id.slice(0, 8)}...
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Edit Category">
                    <Edit3 className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete Category">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Detail Body */}
            <div className="flex-1 overflow-y-auto p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left side: Basic Info */}
                <div className="space-y-6">
                  <section>
                    <div className="flex items-center mb-3 text-sm font-bold text-gray-900 uppercase tracking-tight">
                      <Info className="w-4 h-4 mr-2 text-indigo-500" />
                      Description
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="text-gray-600 leading-relaxed italic">
                        {selectedCategory.description || "No description provided for this category."}
                      </p>
                    </div>
                  </section>

                  <section>
                    <div className="flex items-center mb-3 text-sm font-bold text-gray-900 uppercase tracking-tight">
                      <BarChart3 className="w-4 h-4 mr-2 text-indigo-500" />
                      Statistics
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-gray-200">
                        <span className="block text-xs font-bold text-gray-400 uppercase">Total Chunks</span>
                        <span className="text-2xl font-bold text-gray-900">{selectedCategory._count?.chunks || 0}</span>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-gray-200">
                        <span className="block text-xs font-bold text-gray-400 uppercase">Sub-categories</span>
                        <span className="text-2xl font-bold text-gray-900">{selectedCategory.children?.length || 0}</span>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Right side: Actions & Links */}
                <div className="space-y-6">
                  <section>
                    <div className="flex items-center mb-3 text-sm font-bold text-gray-900 uppercase tracking-tight">
                      <ExternalLink className="w-4 h-4 mr-2 text-indigo-500" />
                      Quick Links
                    </div>
                    <div className="space-y-3">
                      <Link 
                        href={`/admin/chunks?category=${encodeURIComponent(selectedCategory.name)}`}
                        className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all group"
                      >
                        <div className="flex items-center">
                          <BookOpen className="w-5 h-5 text-indigo-500 mr-3" />
                          <span className="font-bold text-gray-700">View Associated Chunks</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Tag className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Select a category</h3>
            <p className="text-gray-500 mt-2 max-w-xs">
              Choose a category from the tree on the left to view its details, statistics, and manage its content.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
