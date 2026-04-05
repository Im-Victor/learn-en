import React from 'react';
import { prisma } from '@/lib/prisma';
import { 
  BarChart3, 
  Activity, 
  Clock, 
  Target, 
  Zap,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboard() {
  // Fetch statistics
  const totalChunks = await prisma.chunk.count();
  const totalLogs = await prisma.practiceLog.count();
  
  const logs = await prisma.practiceLog.findMany({
    take: 5,
    orderBy: { timestamp: 'desc' },
    include: { chunk: true }
  });

  const aggregateStats = await prisma.practiceLog.aggregate({
    _avg: {
      wpm: true,
      accuracy: true,
    }
  });

  const avgWpm = Math.round(aggregateStats._avg.wpm || 0);
  const avgAccuracy = Math.round(aggregateStats._avg.accuracy || 0);

  const stats = [
    { name: 'Total Chunks', value: totalChunks, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'Practice Sessions', value: totalLogs, icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { name: 'Avg. Speed', value: `${avgWpm} WPM`, icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50' },
    { name: 'Avg. Accuracy', value: `${avgAccuracy}%`, icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-sm text-gray-500 mt-1">
          Monitor your English learning progress and activity.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-indigo-500" />
              Recent Activity
            </h2>
            <Link href="/admin/logs" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {logs.length > 0 ? (
              logs.map((log) => (
                <div key={log.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-bold text-gray-900 leading-tight">
                        {log.chunk.phrase}
                      </p>
                      <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider font-bold">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4 ml-4">
                      <div className="text-right">
                        <p className="text-sm font-black text-indigo-600">{log.wpm} WPM</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Speed</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-emerald-600">{log.accuracy}%</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Accuracy</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-gray-400 italic">
                No practice logs yet. Start a typing session!
              </div>
            )}
          </div>
        </div>

        {/* Quick Tips */}
        <div className="bg-indigo-600 rounded-2xl p-8 text-white shadow-xl shadow-indigo-200">
          <h2 className="text-xl font-black mb-4">Learning Tip 💡</h2>
          <p className="text-indigo-100 leading-relaxed mb-6">
            "Don't just type the words, try to **vocalize** them as you go. Connecting the physical muscle memory of typing with the auditory sound of the phrase speeds up retention by 40%."
          </p>
          <div className="pt-6 border-t border-indigo-500/50">
            <Link 
              href="/" 
              className="flex items-center justify-between group bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-all"
            >
              <span className="font-bold">Start Practice</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
