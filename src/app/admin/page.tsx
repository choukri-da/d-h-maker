import { Suspense } from 'react';
import { requireAdmin } from '@/lib/admin';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

async function AdminContent() {
  const { user } = await requireAdmin();
  return <AdminDashboard email={user.email ?? ''} />;
}

export default function AdminPage() {
  return <Suspense fallback={<main className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-zinc-500">Chargement de l’administration...</main>}><AdminContent /></Suspense>;
}
