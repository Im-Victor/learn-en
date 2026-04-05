import React from 'react';
import { prisma } from '@/lib/prisma';
import { History, Activity, Target, Zap, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function LogsPage() {
  const logs = await prisma.practiceLog.findMany({
    orderBy: { timestamp: 'desc' },
    include: { chunk: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <History className="w-6 h-6 mr-2 text-indigo-500" />
            Practice History
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Browse all your past typing sessions and performance metrics.
          </p>
        </div>
        <Link 
          href="/admin"
          className="flex items-center text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                <th className="px-6 py-4 border-b border-gray-100">Date & Time</th>
                <th className="px-6 py-4 border-b border-gray-100">Phrase</th>
                <th className="px-6 py-4 border-b border-gray-100">Speed</th>
                <th className="px-6 py-4 border-b border-gray-100">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{log.chunk.phrase}</div>
                      <div className="text-xs text-gray-400 italic">{log.chunk.translation}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-indigo-600 font-black">
                        <Zap className="w-3 h-3 mr-1" />
                        {log.wpm} <span className="text-[10px] ml-1 opacity-60">WPM</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-emerald-600 font-black">
                        <Target className="w-3 h-3 mr-1" />
                        {log.accuracy}%
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">
                    No logs found. Start practicing to see your progress here!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
