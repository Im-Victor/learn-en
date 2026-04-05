import React from 'react';
import { prisma } from '@/lib/prisma';
import { Tag, BookOpen, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default async function CategoriesPage() {
  // Aggregate categories and counts
  const chunks = await prisma.chunk.findMany({
    select: { category: true }
  });

  const categoryStats = chunks.reduce((acc: Record<string, number>, curr) => {
    const cat = curr.category || 'General';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const categories = Object.entries(categoryStats).map(([name, count]) => ({
    name,
    count,
  })).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage and view chunks grouped by scene categories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <div 
            key={category.name}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:border-indigo-300 transition-all group"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                <Tag className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
                {category.count} Chunks
              </span>
            </div>
            
            <h3 className="mt-4 text-lg font-bold text-gray-900">{category.name}</h3>
            
            <Link 
              href={`/admin/chunks?category=${encodeURIComponent(category.name)}`}
              className="mt-6 flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              View Chunks
              <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No categories found yet.</p>
          <p className="text-sm text-gray-400 mt-1">Upload a Markdown file to get started.</p>
        </div>
      )}
    </div>
  );
}
