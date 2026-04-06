"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Edit2, 
  Check, 
  X, 
  Loader2, 
  Tag, 
  ChevronLeft, 
  ChevronRight,
  ChevronFirst,
  ChevronLast
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface Chunk {
  id: string;
  phrase: string;
  translation: string;
  category: string | null;
  categories: Category[];
  difficulty: number;
}

export default function AdminChunkTable() {
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [editingId, setEditId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Chunk>>({});
  const [saving, setSaving] = useState(false);
  
  // For category dropdown
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchChunks();
  }, [page, categoryFilter, searchTerm]);

  useEffect(() => {
    // Initial fetch for categories dropdown
    async function fetchAllCategories() {
      try {
        const res = await fetch('/api/admin/categories');
        const data = await res.json();
        // Flatten tree to get unique names
        const getNames = (nodes: any[]): string[] => {
          return nodes.reduce((acc, node) => {
            return [...acc, node.name, ...getNames(node.children || [])];
          }, []);
        };
        setAvailableCategories(Array.from(new Set(getNames(data))).sort());
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    }
    fetchAllCategories();
  }, []);

  const fetchChunks = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        category: categoryFilter,
        search: searchTerm
      });
      const res = await fetch(`/api/admin/chunks?${query}`);
      const data = await res.json();
      setChunks(data.chunks);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error('Failed to fetch chunks:', err);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (chunk: Chunk) => {
    setEditId(chunk.id);
    setEditValues({
      translation: chunk.translation,
      categories: chunk.categories,
      difficulty: chunk.difficulty
    });
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditValues({});
  };

  const saveEdit = async (id: string) => {
    setSaving(true);
    try {
      // For now, we only support editing translation and basic attributes
      // Full many-to-many edit UI would require a multi-select
      const res = await fetch('/api/admin/chunks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...editValues }),
      });

      if (res.ok) {
        const updated = await res.json();
        setChunks(chunks.map(c => c.id === id ? updated : c));
        setEditId(null);
      }
    } catch (err) {
      console.error('Failed to update chunk:', err);
    } finally {
      setSaving(false);
    }
  };

  // Pagination UI Helpers
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search phrases or translations..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1); // Reset to first page on search
            }}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1); // Reset to first page on filter
            }}
            className="bg-white border border-gray-200 rounded-xl text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 min-w-[150px]"
          >
            <option value="all">All Categories</option>
            {availableCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="relative min-h-[400px]">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex justify-center items-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                <th className="px-6 py-4 border-b border-gray-100">Phrase</th>
                <th className="px-6 py-4 border-b border-gray-100">Translation</th>
                <th className="px-6 py-4 border-b border-gray-100">Categories</th>
                <th className="px-6 py-4 border-b border-gray-100 w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {chunks.map((chunk) => (
                <tr key={chunk.id} className="hover:bg-indigo-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900 leading-tight">{chunk.phrase}</div>
                  </td>
                  <td className="px-6 py-4">
                    {editingId === chunk.id ? (
                      <input
                        type="text"
                        value={editValues.translation}
                        onChange={(e) => setEditValues({ ...editValues, translation: e.target.value })}
                        className="w-full px-2 py-1 border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    ) : (
                      <div className="text-gray-600 text-sm">{chunk.translation}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {chunk.categories.map(cat => (
                        <span key={cat.id} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                          <Tag className="w-3 h-3 mr-1 opacity-70" />
                          {cat.name}
                        </span>
                      ))}
                      {chunk.categories.length === 0 && (
                        <span className="text-xs text-gray-300 italic">Uncategorized</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {editingId === chunk.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => saveEdit(chunk.id)}
                          disabled={saving}
                          className="p-1 text-emerald-600 hover:bg-emerald-100 rounded transition-colors"
                        >
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-1 text-rose-600 hover:bg-rose-100 rounded transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(chunk)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {chunks.length === 0 && !loading && (
          <div className="p-12 text-center text-gray-500 italic">
            No chunks found matching your filters.
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          Showing {chunks.length} of {total} results
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => handlePageChange(1)}
            disabled={page === 1 || loading}
            className="p-2 text-gray-500 hover:bg-white hover:text-indigo-600 disabled:opacity-30 disabled:hover:bg-transparent rounded-lg transition-all"
          >
            <ChevronFirst className="w-4 h-4" />
          </button>
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1 || loading}
            className="p-2 text-gray-500 hover:bg-white hover:text-indigo-600 disabled:opacity-30 disabled:hover:bg-transparent rounded-lg transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <div className="flex items-center px-4 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-black text-gray-700 mx-2">
            Page {page} of {totalPages || 1}
          </div>

          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages || loading}
            className="p-2 text-gray-500 hover:bg-white hover:text-indigo-600 disabled:opacity-30 disabled:hover:bg-transparent rounded-lg transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => handlePageChange(totalPages)}
            disabled={page === totalPages || loading}
            className="p-2 text-gray-500 hover:bg-white hover:text-indigo-600 disabled:opacity-30 disabled:hover:bg-transparent rounded-lg transition-all"
          >
            <ChevronLast className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
