import React from 'react';
import AdminChunkTable from '@/components/AdminChunkTable';

export default function ChunksPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chunks Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            View, search, and edit your English phrase library.
          </p>
        </div>
      </div>

      <AdminChunkTable />
    </div>
  );
}
