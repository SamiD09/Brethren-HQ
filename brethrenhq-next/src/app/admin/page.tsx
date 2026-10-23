import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getViewer } from '@/server/authorization';
import { getAdminConsoleData } from '@/server/actions/admin';
import { AdminConsole } from '@/components/admin/admin-console';

export const metadata: Metadata = {
  title: 'Admin Console | BrethrenHQ',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const viewer = await getViewer();

  if (!viewer) {
    redirect('/login?callbackUrl=/admin');
  }

  if (viewer.role !== 'admin') {
    redirect('/access-denied');
  }

  const initialData = await getAdminConsoleData();

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <AdminConsole initialData={initialData} />
    </main>
  );
}
