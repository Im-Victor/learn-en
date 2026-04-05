import React from "react";
import { 
  Layers, 
  Tags, 
  ArrowUpRight,
  TrendingUp,
  FileText,
  Clock
} from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    { 
      name: "Total Chunks", 
      value: "---", 
      icon: Layers, 
      color: "bg-blue-100 text-blue-600",
      description: "Available for practice"
    },
    { 
      name: "Categories", 
      value: "---", 
      icon: Tags, 
      color: "bg-purple-100 text-purple-600",
      description: "Unique practice scenes"
    },
    { 
      name: "Recent Logs", 
      value: "---", 
      icon: Clock, 
      color: "bg-green-100 text-green-600",
      description: "Practice sessions this week"
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Welcome Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-500">Welcome to the English Learning Admin Console. Monitor your progress and manage content.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded-full">
                <TrendingUp className="w-4 h-4" />
                <span>+0%</span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.name}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-gray-900">{stat.value}</span>
                <span className="text-gray-400 text-sm">count</span>
              </div>
              <p className="text-sm text-gray-400 flex items-center gap-1">
                <ArrowUpRight className="w-4 h-4" />
                {stat.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions / Activity Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-500" />
              Quick Actions
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-colors cursor-pointer group">
              <p className="font-bold text-blue-700 group-hover:translate-x-1 transition-transform inline-flex items-center gap-2">
                Upload Markdown <ArrowUpRight className="w-4 h-4" />
              </p>
              <p className="text-sm text-blue-600 mt-1 opacity-80">Import new practice materials</p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-100 hover:bg-purple-100 transition-colors cursor-pointer group">
              <p className="font-bold text-purple-700 group-hover:translate-x-1 transition-transform inline-flex items-center gap-2">
                Manage Chunks <ArrowUpRight className="w-4 h-4" />
              </p>
              <p className="text-sm text-purple-600 mt-1 opacity-80">Edit, delete or search chunks</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 border border-gray-100">
            <TrendingUp className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Activity Data Incoming</h3>
          <p className="text-gray-400 max-w-xs">Detailed analytics and practice history will appear here once more data is collected.</p>
        </div>
      </div>
    </div>
  );
}
