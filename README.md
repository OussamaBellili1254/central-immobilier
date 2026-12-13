# CENTRAL IMMOBILIER

Site immobilier premium (Tunisie) — vitrine publique + espace d’administration sécurisé.

**Stack**
- Frontend : React + TypeScript + Vite
- UI : Tailwind CSS
- Base de données : Supabase PostgreSQL
- Authentification : Supabase Auth
- Stockage images : Supabase Storage
- Déploiement : Vercel

## Fonctionnalités

### Site public
- Page d’accueil premium (hero, recherche, biens en vedette, catégories, nouveautés, section agence, contact)
- Recherche avancée (transaction, catégorie, ville, quartier, prix, surface, chambres, salles de bain, meublé, parking)
- Fiches bien détaillées (galerie, caractéristiques, équipements, partage WhatsApp/appel/email, formulaire de demande)
- Pages : Nos biens, Confier mon bien, À propos, Contact
- SEO (meta/OG, sitemap, robots, URLs propres)
- Responsive mobile-first (optimisé iPhone)

### Espace admin (`/admin`)
- Connexion sécurisée (Supabase Auth) + réinitialisation mot de passe
- Tableau de bord (statistiques biens/demandes)
- Gestion des biens : création, édition, duplication, publication/brouillon, disponibilité (disponible/vendu/loué), mise en vedette, suppression
- Upload photos iPhone (galerie + caméra), multi-upload, aperçu, photo principale, réorganisation, suppression, optimisation automatique, stockage Supabase Storage
- Gestion des demandes clients (statuts, appel/WhatsApp/email)
- Paramètres du site (coordonnées, hero, réseaux sociaux)

## Structure du projet

```text
src/
  components/        Composants UI, layout, admin, biens
  context/           Authentification
  hooks/             Données (paramètres site, biens publics)
  lib/               Supabase client, constantes, formatters
  pages/
    public/          Pages publiques
    admin/           Pages administration
  types/             Types TypeScript
supabase/
  migrations/        Migration SQL (schéma + RLS + storage)
```

## 1) Prérequis

- Node.js 20+ (recommandé) et npm
- Un projet Supabase
- Un compte Vercel (pour le déploiement)

## 2) Configuration Supabase

### 2.1 Créer / ouvrir le projet
1. Ouvrez votre projet dans le dashboard Supabase.
2. Dans **Project Settings → API**, récupérez :
   - **Project URL**
   - **Publishable key** (clé publique) — ou la clé `anon` selon votre projet

> ⚠️ N’utilisez jamais la clé `service_role` dans le frontend.

### 2.2 Appliquer la migration SQL
La migration complète se trouve dans :
`supabase/migrations/20261213120000_init_central_immobilier.sql`

1. Supabase Dashboard → **SQL Editor**
2. Collez le contenu du fichier de migration
3. Exécutez le script

La migration crée :
- les tables `profiles`, `properties`, `property_images`, `inquiries`, `site_settings`
- les index et triggers `updated_at`
- les politiques RLS (sécurité)
- le bucket Storage `property-images` (public) + politiques d’accès
- le trigger qui assigne automatiquement le rôle `admin` au compte `oussamabellili@outlook.com`

### 2.3 Authentification (important)
Dans Supabase Dashboard → **Authentication → URL Configuration** :
- **Site URL** : votre URL de production (ex. `https://votre-domaine.vercel.app`)
- **Redirect URLs** (ajouter) :
  - `http://localhost:5173/**`
  - `https://*.vercel.app/**`
  - `https://votre-domaine.tn/**` (si domaine personnalisé)

Dans **Authentication → Providers → Email** :
- gardez l’email activé
- désactivez les inscriptions publiques (recommandé, déjà prévu dans le projet)

Dans **Authentication → Email Templates** :
- vérifiez le template de réinitialisation (le lien doit rediriger vers `/admin/reset-password`).

> Si l’email de réinitialisation n’arrive pas, configurez un SMTP dans Supabase (**Project Settings → Authentication / SMTP**).

### 2.4 Compte administrateur
Le site reconnaît l’administrateur par l’email : **oussamabellili@outlook.com**.

- Le compte admin doit exister dans **Supabase Auth** (Authentication → Users).
- Le rôle admin est attribué automatiquement par la migration/trigger (et la politique RLS l’exige).
- Pour définir/changer le mot de passe de façon sécurisée : utilisez **Reset password** / **Invite** / **Send recovery link** depuis Supabase Auth, ou le flux « Mot de passe oublié » du site.

## 3) Variables d’environnement

Créez un fichier `.env` (non commité) à partir de `.env.example` :

```bash
cp .env.example .env
```

Puis renseignez :

```env
VITE_SUPABASE_URL=https://VOTRE_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=VOTRE_PUBLISHABLE_OR_ANON_KEY
VITE_SITE_URL=http://localhost:5173
```

## 4) Lancer en local

```bash
npm install
npm run dev
```

Application : http://localhost:5173

## 5) Build de production

```bash
npm run build
npm run preview
```

## 6) Déploiement sur Vercel (GitHub → Vercel)

### Étape A — Pousser le code sur GitHub
Le dépôt est déjà connecté. Poussez la branche sur GitHub (si ce n’est pas déjà fait) puis créez une Pull Request vers `main` si vous souhaitez valider avant déploiement.

### Étape B — Importer le projet dans Vercel
1. Connectez-vous sur https://vercel.com
2. **Add New… → Project**
3. **Import Git Repository** → sélectionnez `OussamaBellili1254/central-immobilier`
4. Configurez le projet :
   - **Framework Preset** : Vite
   - **Root Directory** : `./` (racine du repo)
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
   - **Install Command** : `npm install`

### Étape C — Ajouter les variables d’environnement (avant le premier déploiement)
Dans **Settings → Environment Variables** (ou pendant l’import), ajoutez :

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://<votre-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | votre clé publishable/anon Supabase |
| `VITE_SITE_URL` | l’URL publique Vercel (ex. `https://central-immobilier.vercel.app`) |

Appliquez-les aux environnements **Production** (et Preview si souhaité).

### Étape D — Déployer
1. Cliquez sur **Deploy**
2. Attendez la fin du build
3. Ouvrez l’URL publique fournie par Vercel et testez :
   - page d’accueil
   - `/biens` et filtres
   - fiche bien
   - formulaire de contact (création d’une demande)
   - `/admin/login` (connexion admin)
   - création d’un bien + upload photos depuis iPhone
   - publication du bien et vérification côté public

### Étape E — Finaliser la config Supabase avec l’URL réelle
Après le premier déploiement, retournez dans Supabase → **Authentication → URL Configuration** :
- mettez la **Site URL** sur l’URL Vercel (ou votre domaine)
- ajoutez l’URL exacte dans les **Redirect URLs** si nécessaire

Cela garantit le bon fonctionnement du lien de réinitialisation de mot de passe.

## 7) Routage SPA (Vercel)

Le fichier `vercel.json` est inclus pour rediriger les routes SPA vers `index.html` (rafraîchissement sur `/biens/...`, `/admin/...`, etc.).

## 8) Sécurité (points clés)

- RLS activé sur toutes les tables
- Lecture publique limitée aux biens publiés
- Insertion publique limitée aux demandes (inquiries)
- CRUD biens / lecture demandes / upload images réservé à l’admin authentifié
- Clé `service_role` jamais exposée côté frontend
- Upload images limité au bucket `property-images`

## 9) Checklist de test (recommandée)

- [ ] Connexion admin OK
- [ ] Mot de passe oublié / reset OK (email reçu)
- [ ] Création d’un bien (brouillon) OK
- [ ] Upload photos depuis iPhone (galerie + caméra) OK
- [ ] Photo principale + réorganisation OK
- [ ] Publication du bien OK
- [ ] Bien visible sur la page publique + recherche OK
- [ ] Formulaire contact / demande de visite OK
- [ ] Demande visible dans l’admin + changement de statut OK
- [ ] Suppression d’un bien et de ses images OK

## Notes

- Les images sont optimisées côté navigateur avant upload (réduction taille) pour de meilleures performances mobile.
- Les biens non publiés ne sont pas visibles sur le site public.
- Le sitemap statique est fourni dans `public/sitemap.xml` (à mettre à jour avec votre domaine final).
