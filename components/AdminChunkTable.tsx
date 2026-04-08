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
  ChevronLast,
  BookOpen,
  Info,
  Trash2
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface Chunk {
  id: string;
  phrase: string;
  translation: string;
  context: string | null;
  analysis: string | null;
  categories: Category[];
  difficulty: number;
}

export default function AdminChunkTable() {
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [editingId, setEditId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Chunk>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchChunks();
  }, [page, categoryFilter, searchTerm]);

  useEffect(() => {
    async function fetchAllCategories() {
      try {
        const res = await fetch('/api/admin/categories');
        const data = await res.json();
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
      phrase: chunk.phrase,
      translation: chunk.translation,
      context: chunk.context || '',
      analysis: chunk.analysis || '',
      difficulty: chunk.difficulty,
      categories: chunk.categories
    });
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditValues({});
  };

  const saveEdit = async (id: string) => {
    setSaving(true);
    try {
      const payload = {
        ...editValues,
        categories: (editValues as any).categoriesStr 
          ? (editValues as any).categoriesStr.split(',').map((s: string) => s.trim()).filter(Boolean)
          : editValues.categories?.map(c => c.name)
      };

      const res = await fetch('/api/admin/chunks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...payload }),
      });

      if (res.ok) {
        const updated = await res.json();
        setChunks(chunks.map(c => c.id === id ? updated : c));
        setEditId(null);
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to save.');
      }
    } catch (err) {
      console.error('Failed to update chunk:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this chunk and all its practice logs?')) return;
    
    setSaving(true);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/chunks?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setChunks(chunks.filter(c => c.id !== id));
        setTotal(prev => prev - 1);
      } else {
        alert('Failed to delete.');
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setSaving(false);
      setDeletingId(null);
    }
  };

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
            placeholder="Search all columns..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="bg-white border border-gray-200 rounded-xl text-sm py-2 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 min-w-[150px]"
          >
            <option value="all">All Categories</option>
            {availableCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative min-h-[400px]">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex justify-center items-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed min-w-[1000px]">
            <thead>
              <tr suppressHydrationWarning className="bg-gray-50/50 text-gray-900 text-[10px] uppercase tracking-wider font-bold">
                <th className="px-4 py-4 border-b border-gray-100 w-1/4">Phrase</th>
                <th className="px-4 py-4 border-b border-gray-100 w-1/5">Translation</th>
                <th className="px-4 py-4 border-b border-gray-100 w-1/6">Context</th>
                <th className="px-4 py-4 border-b border-gray-100 w-1/6">Analysis</th>
                <th className="px-4 py-4 border-b border-gray-100 w-1/6">Categories</th>
                <th className="px-4 py-4 border-b border-gray-100 w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {chunks.map((chunk) => (
                <tr key={chunk.id} className="hover:bg-indigo-50/30 transition-colors group">
                  <td className="px-4 py-4 align-top text-sm">
                    {editingId === chunk.id ? (
                      <textarea
                        value={editValues.phrase}
                        onChange={(e) => setEditValues({ ...editValues, phrase: e.target.value })}
                        className="w-full p-2 text-sm text-gray-900 border border-indigo-300 rounded focus:ring-2 focus:ring-indigo-500/20 h-20"
                      />
                    ) : (
                      <div className="font-bold text-gray-900 break-words">{chunk.phrase}</div>
                    )}
                  </td>
                  <td className="px-4 py-4 align-top text-sm">
                    {editingId === chunk.id ? (
                      <textarea
                        value={editValues.translation}
                        onChange={(e) => setEditValues({ ...editValues, translation: e.target.value })}
                        className="w-full p-2 text-sm text-gray-900 border border-indigo-300 rounded h-20"
                      />
                    ) : (
                      <div className="text-gray-600 break-words">{chunk.translation}</div>
                    )}
                  </td>
                  <td className="px-4 py-4 align-top text-xs">
                    {editingId === chunk.id ? (
                      <input
                        type="text"
                        value={editValues.context || ''}
                        onChange={(e) => setEditValues({ ...editValues, context: e.target.value })}
                        className="w-full p-1 text-gray-900 border border-indigo-300 rounded"
                      />
                    ) : (
                      <div className="text-gray-700 italic break-words">{chunk.context || '-'}</div>
                    )}
                  </td>
                  <td className="px-4 py-4 align-top text-xs">
                    {editingId === chunk.id ? (
                      <input
                        type="text"
                        value={editValues.analysis || ''}
                        onChange={(e) => setEditValues({ ...editValues, analysis: e.target.value })}
                        className="w-full p-1 text-gray-900 border border-indigo-300 rounded"
                      />
                    ) : (
                      <div className="text-gray-700 break-words">{chunk.analysis || '-'}</div>
                    )}
                  </td>
                  <td className="px-4 py-4 align-top">
                    {editingId === chunk.id ? (
                      <input
                        type="text"
                        placeholder="Comma separated tags..."
                        defaultValue={chunk.categories.map(c => c.name).join(', ')}
                        onChange={(e) => (editValues as any).categoriesStr = e.target.value}
                        className="w-full p-1 text-xs border border-indigo-300 rounded"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {chunk.categories.map(cat => (
                          <span key={cat.id} className="inline-flex items-center px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 text-[9px] font-black border border-indigo-100">
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 align-top text-right">
                    {editingId === chunk.id ? (
                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={() => saveEdit(chunk.id)}
                          disabled={saving}
                          className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-sm"
                        >
                          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-1.5 bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => startEdit(chunk)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all"
                          title="Edit Chunk"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(chunk.id)}
                          disabled={saving && deletingId === chunk.id}
                          className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-100 rounded-xl transition-all"
                          title="Delete Chunk"
                        >
                          {saving && deletingId === chunk.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <div suppressHydrationWarning className="text-[10px] font-black text-gray-900 uppercase tracking-widest">
          {total} Chunks In Library
        </div>
        
        <div className="flex items-center gap-1">
          <button onClick={() => handlePageChange(1)} disabled={page === 1} className="p-2 hover:bg-white rounded-lg disabled:opacity-20"><ChevronFirst className="w-4 h-4" /></button>
          <button onClick={() => handlePageChange(page - 1)} disabled={page === 1} className="p-2 hover:bg-white rounded-lg disabled:opacity-20"><ChevronLeft className="w-4 h-4" /></button>
          <span className="px-4 py-1 bg-white border border-gray-200 rounded-xl text-[10px] font-black mx-2 text-gray-900">PAGE {page} / {totalPages || 1}</span>
          <button onClick={() => handlePageChange(page + 1)} disabled={page === totalPages} className="p-2 hover:bg-white rounded-lg disabled:opacity-20"><ChevronRight className="w-4 h-4" /></button>
          <button onClick={() => handlePageChange(totalPages)} disabled={page === totalPages} className="p-2 hover:bg-white rounded-lg disabled:opacity-20"><ChevronLast className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}
