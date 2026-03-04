import { requireAdminSession } from '@/lib/auth';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminSession();

  return (
    <div className="min-h-screen bg-[#f8f7fa] dark:bg-[#0e0c1a] admin-scrollbar">
      {children}
    </div>
  );
}
