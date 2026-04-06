import React from 'react';
import { prisma } from '@/lib/prisma';
import CategoryManager from './CategoryManager';
import { CategoryNode } from '@/components/CategoryTree';

export default async function CategoriesPage() {
  const allCategories = await prisma.category.findMany({
    include: {
      _count: {
        select: { chunks: true }
      }
    },
    orderBy: {
      order: 'asc'
    }
  });

  // Build tree structure
  const buildTree = (parentId: string | null = null): CategoryNode[] => {
    return allCategories
      .filter(cat => cat.parentId === parentId)
      .map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        description: cat.description,
        children: buildTree(cat.id),
        _count: {
          chunks: cat._count.chunks
        }
      }));
  };

  const categoryTree = buildTree(null);

  return (
    <div className="space-y-6 h-full">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Hierarchical Categories</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your course hierarchy and view chunks grouped by categories.
        </p>
      </div>

      <div className="h-[calc(100vh-14rem)] min-h-[500px]">
        <CategoryManager initialTree={categoryTree} />
      </div>
    </div>
  );
}
