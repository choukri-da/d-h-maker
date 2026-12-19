import { Suspense } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import './globals.css';
import { createClient } from '@/lib/supabase/server';
import { Navbar } from '@/components/Navbar';
import { CartDrawer } from '@/components/CartDrawer';
import { StoreHydration } from '@/components/StoreHydration';

export const metadata: Metadata = {
  title: 'D.H-maker | Accessoires et équipements',
  description: 'Découvrez des accessoires et équipements pratiques pour la maison, la voiture, le jardin et le quotidien.',
};

async function AuthenticatedNavbar() {
  // Authentication depends on the incoming request and must not run during prerendering.
  await connection();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let isAdmin = false;
  if (user) {
    const { data } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
    isAdmin = Boolean(data);
  }
  return <Navbar userEmail={user?.email} isAdmin={isAdmin} />;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body suppressHydrationWarning className="min-h-screen bg-[#f7f7f5] text-zinc-900 antialiased">
        <StoreHydration />
        <Suspense fallback={<Navbar userEmail={null} isAdmin={false} />}>
          <AuthenticatedNavbar />
        </Suspense>
        <CartDrawer />
        {children}
      </body>
    </html>
  );
}
