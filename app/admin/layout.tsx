import React from "react";
import Link from "next/link";
import { 
  LayoutDashboard, 
  Upload, 
  Layers, 
  Tags, 
  Home,
  Menu
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sidebarItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Upload", href: "/admin/upload", icon: Upload },
    { name: "Chunks", href: "/admin/chunks", icon: Layers },
    { name: "Categories", href: "/admin/categories", icon: Tags },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 hidden md:block">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">A</span>
            </div>
            <h1 className="font-bold text-xl text-gray-800">Admin Console</h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {sidebarItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors group"
              >
                <item.icon className="w-5 h-5 group-hover:text-blue-600 transition-colors" />
                <span className="font-medium group-hover:text-gray-900 transition-colors">
                  {item.name}
                </span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100">
            <Link
              href="/"
              className="flex items-center gap-3 px-4 py-3 text-gray-500 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors group"
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">Back to Practice</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Mobile Header (optional but good for consistency) */}
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">A</div>
            <span className="font-bold text-lg">Admin</span>
          </div>
          <button className="p-2 text-gray-500 rounded-lg hover:bg-gray-100">
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-8 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
