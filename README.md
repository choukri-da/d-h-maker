# D.H-maker

Marketplace d'accessoires et d'équipements pour la maison, l'automobile, les hôtels et restaurants, le jardin, le chauffage, la plomberie et le nettoyage.

## Installation

```bash
npm install
```

## Configuration Supabase

1. Copiez `.env.example` vers `.env.local`.
2. Renseignez les valeurs réelles de votre projet Supabase :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Ne publiez jamais le fichier `.env.local` et ne placez aucune clé secrète dans GitHub.

## Initialiser l'administration et les bannières

Les migrations ont déjà été appliquées au projet Supabase D.H-maker actuellement connecté. Si vous utilisez un autre projet Supabase, exécutez dans SQL Editor, dans cet ordre :

1. `supabase/migrations/20261218_admin_storefront.sql`
2. `supabase/migrations/20261218_admin_function_security.sql`

Elles initialisent les catégories existantes, créent les tables d'administration et de bannières, les politiques RLS et le bucket public `store-media`. Elles ajoutent aussi la colonne `subcategory` si elle n'existe pas et réservent les écritures sur les produits aux administrateurs.

Pour créer le premier compte administrateur :

1. Dans Supabase **Authentication → Users**, créez le compte avec l'adresse e-mail et le mot de passe souhaités.
2. Dans **SQL Editor**, autorisez ce compte en remplaçant l'adresse :
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@exemple.com'
   on conflict (user_id) do nothing;
   ```
3. Ouvrez `/admin/login` sur le site et connectez-vous avec ce compte.

L'inscription publique de la page `/auth` ne donne aucun droit administrateur. Seuls les comptes présents dans `public.admin_users` peuvent ouvrir et modifier le tableau de bord.

## Lancer le site

```bash
npm run dev
```

Ouvrez ensuite http://localhost:3000.
