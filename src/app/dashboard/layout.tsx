import { Sidebar } from '@/components/dashboard';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:ml-[280px] min-h-screen pt-16 lg:pt-0">
        {children}
      </div>
    </div>
  );
}
