'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LockKeyhole } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (signInError) {
      setError('Adresse e-mail ou mot de passe incorrect.');
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    const { data: admin } = await supabase.from('admin_users').select('user_id').eq('user_id', user?.id ?? '').maybeSingle();

    if (!admin) {
      await supabase.auth.signOut();
      setError("Ce compte n'a pas les droits administrateur.");
      setLoading(false);
      return;
    }

    router.replace('/admin');
    router.refresh();
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm">
        <Link href="/" className="inline-flex items-center text-sm text-zinc-500 hover:text-zinc-900">← Retour à la boutique</Link>
        <div className="mt-7 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800"><LockKeyhole className="h-5 w-5" /></div>
        <h1 className="mt-5 text-2xl font-semibold">Administration</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-500">Connectez-vous avec le compte administrateur D.H-maker.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block space-y-1.5 text-sm font-medium">Adresse e-mail
            <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-3 outline-none focus:border-zinc-600" />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">Mot de passe
            <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-3 outline-none focus:border-zinc-600" />
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-50">{loading ? 'Connexion...' : 'Se connecter'}</button>
        </form>
      </section>
    </main>
  );
}
