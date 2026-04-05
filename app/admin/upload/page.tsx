"use client";

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus('idle');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setStatus('success');
        setMessage(`Success! Synced ${data.syncCount} chunks from ${data.filename}.`);
        setFile(null);
      } else {
        setStatus('error');
        setMessage(data.error || 'Upload failed.');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage('A network error occurred.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Upload Markdown Course</h1>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-12 hover:border-indigo-400 transition-colors bg-gray-50/50">
          <Upload className="w-12 h-12 text-gray-400 mb-4" />
          <p className="text-gray-600 mb-2">Select a Markdown file to import chunks</p>
          <p className="text-xs text-gray-400 mb-6">Format: YYYY-MM-DD-filename.md</p>
          
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".md"
            onChange={handleFileChange}
          />
          <label
            htmlFor="file-upload"
            className="px-6 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer shadow-sm transition-all"
          >
            {file ? 'Change File' : 'Browse Files'}
          </label>
          
          {file && (
            <div className="mt-6 flex items-center text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
              <FileText className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium truncate max-w-[200px]">{file.name}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || status === 'uploading'}
          className={`w-full mt-8 py-3 rounded-xl font-bold text-white transition-all shadow-lg ${
            !file || status === 'uploading' 
              ? 'bg-gray-300 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-700 active:transform active:scale-[0.98]'
          } flex items-center justify-center`}
        >
          {status === 'uploading' ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            'Upload and Sync'
          )}
        </button>

        {status === 'success' && (
          <div className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start text-emerald-700">
            <CheckCircle2 className="w-5 h-5 mr-3 mt-0.5 shrink-0" />
            <span className="text-sm font-medium">{message}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start text-rose-700">
            <AlertCircle className="w-5 h-5 mr-3 mt-0.5 shrink-0" />
            <span className="text-sm font-medium">{message}</span>
          </div>
        )}
      </div>

      <div className="mt-12 bg-indigo-50/50 rounded-2xl p-6 border border-indigo-100">
        <h2 className="text-sm font-bold text-indigo-900 mb-3 flex items-center uppercase tracking-wider">
          <CheckCircle2 className="w-4 h-4 mr-2" />
          How it works
        </h2>
        <ul className="space-y-3 text-sm text-indigo-800/80">
          <li className="flex items-start">
            <span className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 mr-3 mt-0.5">1</span>
            Parse <strong># H1 Headers</strong> as category names.
          </li>
          <li className="flex items-start">
            <span className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 mr-3 mt-0.5">2</span>
            Extract phrases, translations and contexts from Markdown tables.
          </li>
          <li className="flex items-start">
            <span className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 mr-3 mt-0.5">3</span>
            Automatically sync new content to your local SQLite database.
          </li>
        </ul>
      </div>
    </div>
  );
}
