"use client";

import React, { useState, useEffect } from 'react';
import { Search, Filter, Edit2, Check, X, Loader2, Tag } from 'lucide-react';

interface Chunk {
  id: string;
  phrase: string;
  translation: string;
  category: string | null;
  difficulty: number;
}

export default function AdminChunkTable() {
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingId, setEditId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Chunk>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchChunks();
  }, []);

  const fetchChunks = async () => {
    try {
      const res = await fetch('/api/admin/chunks');
      const data = await res.json();
      setChunks(data);
    } catch (err) {
      console.error('Failed to fetch chunks:', err);
    } finally {
      setLoading(false);
    }
  };

  const categories = Array.from(new Set(chunks.map(c => c.category || 'General'))).sort();

  const filteredChunks = chunks.filter(c => {
    const matchesSearch = c.phrase.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         c.translation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || (c.category || 'General') === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const startEdit = (chunk: Chunk) => {
    setEditId(chunk.id);
    setEditValues({
      translation: chunk.translation,
      category: chunk.category || 'General',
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
      const res = await fetch('/api/admin/chunks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...editValues }),
      });

      if (res.ok) {
        setChunks(chunks.map(c => c.id === id ? { ...c, ...editValues } : c));
        setEditId(null);
      }
    } catch (err) {
      console.error('Failed to update chunk:', err);
    } finally {
      setSaving(false);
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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search phrases or translations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider font-bold">
              <th className="px-6 py-4 border-b border-gray-100">Phrase</th>
              <th className="px-6 py-4 border-b border-gray-100">Translation</th>
              <th className="px-6 py-4 border-b border-gray-100">Category</th>
              <th className="px-6 py-4 border-b border-gray-100 w-24">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredChunks.map((chunk) => (
              <tr key={chunk.id} className="hover:bg-indigo-50/30 transition-colors group">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{chunk.phrase}</div>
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
                    <div className="text-gray-600">{chunk.translation}</div>
                  )}
                </td>
                <td className="px-6 py-4">
                  {editingId === chunk.id ? (
                    <input
                      type="text"
                      value={editValues.category || ''}
                      onChange={(e) => setEditValues({ ...editValues, category: e.target.value })}
                      className="w-full px-2 py-1 border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      <Tag className="w-3 h-3 mr-1" />
                      {chunk.category || 'General'}
                    </span>
                  )}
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
      
      {filteredChunks.length === 0 && (
        <div className="p-12 text-center text-gray-500 italic">
          No chunks found matching your filters.
        </div>
      )}
    </div>
  );
}
