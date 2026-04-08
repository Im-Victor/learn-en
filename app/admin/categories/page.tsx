"use client";

import React, { useState, useEffect } from 'react';
import CategoryTree from '@/components/CategoryTree';
import { 
  Loader2, 
  Tag, 
  BookOpen, 
  ArrowRight, 
  Layers, 
  Info,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';

export default function CategoriesPage() {
  const [nodes, setNodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/categories');
      const data = await res.json();
      setNodes(data);
      if (data.length > 0) setSelectedCategory(data[0]);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Layers className="w-6 h-6 mr-2 text-indigo-500" />
          Hierarchical Categories
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Explore your curriculum structure and manage scene relations.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left: Tree Navigation */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 min-h-[500px]">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 px-3">
              Curriculum Tree
            </h3>
            <CategoryTree 
              nodes={nodes} 
              onSelect={setSelectedCategory} 
              selectedId={selectedCategory?.id} 
            />
          </div>
        </div>

        {/* Right: Details & Actions */}
        <div className="flex-1">
          {selectedCategory ? (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-8 border-b border-gray-50 bg-indigo-50/30">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-4 bg-white rounded-2xl shadow-sm text-indigo-600 border border-indigo-100">
                      <Tag className="w-8 h-8" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-900">{selectedCategory.name}</h2>
                      <p className="text-sm text-indigo-600/60 font-medium">Category ID: {selectedCategory.id}</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 leading-relaxed max-w-2xl">
                    {selectedCategory.description || "No description provided for this category. You can add one by editing the curriculum files or using the management tools below."}
                  </p>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Content Stats</span>
                      <BookOpen className="w-4 h-4 text-gray-300" />
                    </div>
                    <p className="text-3xl font-black text-gray-900">
                      {selectedCategory._count.chunks} <span className="text-sm font-medium text-gray-400">Chunks</span>
                    </p>
                    <Link 
                      href={`/admin/chunks?category=${encodeURIComponent(selectedCategory.name)}`}
                      className="mt-4 flex items-center text-sm font-bold text-indigo-600 hover:text-indigo-700 group"
                    >
                      Browse Chunks 
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                  <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sub-categories</span>
                      <Layers className="w-4 h-4 text-gray-300" />
                    </div>
                    <p className="text-3xl font-black text-gray-900">
                      {selectedCategory.children?.length || 0} <span className="text-sm font-medium text-gray-400">Nodes</span>
                    </p>
                    <p className="mt-4 text-xs text-gray-400">Nested within this branch of the curriculum.</p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100 flex items-start">
                <Info className="w-5 h-5 text-amber-500 mr-3 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-amber-900">Management Notice</h4>
                  <p className="text-sm text-amber-800/70 mt-1">
                    Currently, hierarchical structures are primarily managed via Markdown headers during import. Use the <strong>Upload</strong> section to update the tree structure.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl p-12">
              <Layers className="w-12 h-12 mb-4 opacity-20" />
              <p>Select a category from the tree to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
