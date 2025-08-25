import { Sidebar } from '@/components/dashboard/Sidebar';

export default function PortalsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Layout */}
      <div className="hidden lg:flex">
        {/* Sidebar */}
        <div className="w-64 fixed inset-y-0 left-0 z-50">
          <Sidebar />
        </div>
        
        {/* Main Content */}
        <div className="flex-1 ml-64">
          <main className="px-8 py-6 max-w-7xl mx-auto">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden">
        <main className="px-4 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}