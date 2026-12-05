# 📱 Fabiano Telecom — Plateforme E-Commerce Complète (Cameroun)

Bienvenue sur le projet officiel de **Fabiano Telecom**, la plateforme e-commerce moderne, rapide, sécurisée et sur-mesure pour la boutique de vente de téléphones, smartphones et accessoires située sur l'**Avenue Kennedy à Yaoundé, Cameroun**.

---

## 🌟 Présentation de la Boutique

- **Nom de la boutique** : Fabiano Telecom
- **Activité** : Vente de téléphones neufs & reconditionnés garantis, accessoires certifiés, services mobiles
- **Adresse physique** : Avenue Kennedy, Yaoundé, Cameroun
- **WhatsApp Officiel** : [+237 6 95 35 66 40](https://wa.me/237695356640)
- **Page Facebook** : [Fabiano Telecom sur Facebook](https://www.facebook.com/share/1HLCqxSrw1/?mibextid=wwXIfr)
- **Email** : contact@fabianotelecom.cm
- **Devise** : Franc CFA (XAF / FCFA)
- **Zone de couverture** : Retrait en boutique Kennedy, livraison express Yaoundé (coursier moto) et expédition sécurisée dans les **10 régions du Cameroun** (Douala, Bafoussam, Garoua, Bamenda, Buea, Kribi, etc.).

---

## 🛠️ Stack Technique

- **Frontend & App Router** : Next.js 14+ (React 18, TypeScript)
- **Styling & UI** : Tailwind CSS, Lucide React Icons
- **Base de données** : PostgreSQL / SQLite avec **Prisma ORM** (21 modèles relationnels)
- **Authentification Back-office** : JWT sécurisé (`jose`) & hachage de mots de passe (`bcryptjs`)
- **Paiements Cameroun** : Architecture MTN Mobile Money (*126#) et Orange Money (*150#) avec mode vérification manuelle et webhook API, plus Cash à la livraison et Retrait en boutique
- **Intégration WhatsApp** : Boutons de commande préremplie en 1 clic sur chaque fiche produit, validation de panier, et notification automatique des statuts de livraison par l'administrateur
- **Gestion d'images & Assets réels** : Photos réelles de la boutique et de l'équipe Avenue Kennedy intégrées dans `public/images/boutique-fabiano.jpg`

---

## 🚀 Démarrage Rapide

### 1. Prérequis
- Node.js 18+ ou 20+ ou 22+
- npm ou pnpm

### 2. Cloner ou ouvrir le projet
```bash
cd C:\Users\Yanze\.gemini\antigravity\scratch\fabiano-telecom
```

### 3. Installation des dépendances
```bash
npm install
```

### 4. Configuration de l'environnement (`.env`)
Le fichier `.env` est déjà configuré par défaut avec la base de données SQLite :
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="fabiano-telecom-secret-key-super-securisee-yaounde-2024"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_WHATSAPP_NUMBER="237695356640"
NEXT_PUBLIC_STORE_NAME="Fabiano Telecom"
NEXT_PUBLIC_STORE_CITY="Yaoundé"
NEXT_PUBLIC_STORE_ADDRESS="Avenue Kennedy, Yaoundé, Cameroun"
NEXT_PUBLIC_FACEBOOK_URL="https://www.facebook.com/share/1HLCqxSrw1/?mibextid=wwXIfr"
```

Pour basculer vers **PostgreSQL** (ex: Supabase, Neon, Railway ou Render), il suffit de modifier `provider = "postgresql"` dans `prisma/schema.prisma` et de renseigner votre URL PostgreSQL dans `DATABASE_URL`.

### 5. Migration et injection des données de démonstration
La base de données contient déjà 40 produits réalistes (iPhones, Samsung Galaxy, Tecno Camon, Infinix, chargeurs, AirPods, powerbanks, etc.), les catégories, marques, zones de livraison et commandes de test :
```bash
npx prisma generate
node prisma/seed.js
```

### 6. Lancer le serveur de développement ou production
- **Mode Production (Optimisé et ultra-rapide)** :
  ```bash
  npm run build
  npm run start
  ```
- **Mode Développement** :
  ```bash
  npm run dev
  ```
Accédez au site client sur : [http://localhost:3000](http://localhost:3000)

---

## 🔐 Accès Back-Office Administrateur

- **URL de connexion** : [http://localhost:3000/admin/login](http://localhost:3000/admin/login) ou [http://localhost:3000/admin](http://localhost:3000/admin)
- **Identifiants administrateur par défaut** :
  - **Email** : `admin@fabianotelecom.cm`
  - **Mot de passe** : `AdminFabiano2024!`

---

## 📋 Fonctionnalités du Système

### 🛒 1. Boutique Client
- **Page d'accueil** :
  - Bannière héroïque avec promotions en direct
  - Mise en avant photographique de la vraie boutique Avenue Kennedy
  - Ventes flash & nouveautés
  - Grille des catégories (Smartphones, Accessoires, Écouteurs, Chargeurs, Coques, Powerbanks)
  - Section rassurance & livraison dans les 10 régions du Cameroun
  - Avis clients et bouton WhatsApp flottant
- **Catalogue interactif (`/catalogue`)** :
  - Recherche en direct par mot-clé, modèle ou référence SKU
  - Filtres par catégorie, marque, état (Neuf, Reconditionné, Occasion), stock et prix
  - Tri (Plus populaires, Prix croissant, Prix décroissant, Nouveautés)
- **Fiche Produit détaillée (`/produit/[slug]`)** :
  - Galerie d'images et sélecteur de variantes
  - Spécifications techniques (Stockage, RAM, Garantie, État)
  - Bouton **« Commander sur WhatsApp »** générant un message préformaté avec le nom, le prix et le lien du produit
  - Bouton **« Appeler la boutique »** (+237 6 95 35 66 40)
  - Bouton **« Ajouter au panier »**
- **Panier persistant (`/panier`)** :
  - Sauvegarde locale automatique
  - Calcul dynamique du sous-total
  - Validation de codes promo (`BIENVENUE5`, `KENNEDY10`)
  - Commande groupée WhatsApp du panier entier en 1 clic
- **Passage de commande adapté Cameroun (`/commander`)** :
  - Sans création de compte obligatoire
  - Modes de livraison : Retrait gratuit Avenue Kennedy, Coursier Express Yaoundé (1 500 FCFA), ou Expédition Agence nationale (Buca Voyages, Touristique Express, Finexs)
  - Sélecteur de villes des 10 régions avec calcul automatique des frais
  - Modes de paiement : **MTN MoMo**, **Orange Money**, **Paiement à la livraison** ou **Paiement en magasin**
- **Suivi de colis en direct (`/suivi`)** :
  - Barre de recherche par numéro de commande (#FAB-XXXXX) ou numéro de téléphone
  - Timeline visuelle : *En attente → Confirmée → En préparation → Expédiée → Livrée*
  - Nom du transporteur et numéro de bordereau d'expédition
  - Bouton de contact direct WhatsApp avec référence préremplie

---

### 🛡️ 2. Back-Office Administrateur (`/admin`)
1. **Tableau de bord (Dashboard)** :
   - Indicateurs financiers en temps réel (Chiffre d'affaires du jour, du mois, volume de commandes)
   - Répartition géographique des ventes par ville camerounaise (Yaoundé, Douala, Bafoussam, etc.)
   - Alertes de stock faible
   - Commandes récentes et produits les plus vendus
2. **Gestion des Produits (`/admin/produits`)** :
   - Ajout, modification, suppression, activation/désactivation
   - Saisie du prix normal et prix promo, stock, état, garantie, marque, catégorie
3. **Gestion des Commandes (`/admin/commandes`)** :
   - Changement des statuts de commande
   - Attribution du transporteur et saisie du code de suivi
   - Bouton WhatsApp en 1 clic pour notifier le client du statut de sa commande
4. **Gestion des Stocks (`/admin/stocks`)** :
   - Mouvements d'entrée, sortie, ajustement inventaire avec motifs et historique
5. **Gestion des Paiements (`/admin/paiements`)** :
   - Validation manuelle des règlements MTN MoMo et Orange Money avec référence de transaction
6. **Gestion des Livraisons (`/admin/livraisons`)** :
   - Configuration des tarifs par zone et agences partenaires
7. **Répertoire Clients (`/admin/clients`)** :
   - Historique des achats par client et protection anti-fraude
8. **Codes Promotions (`/admin/promotions`)** :
   - Création de réductions en pourcentage ou montant fixe
9. **Rapports & Statistiques (`/admin/rapports`)** :
   - Analyse des revenus et export au format CSV
10. **Configuration Boutique (`/admin/contenu`)** :
    - Personnalisation de la bannière d'annonce, téléphone, adresse, horaires

---

## 📦 Structure du Projet

```text
fabiano-telecom/
├── prisma/
│   ├── schema.prisma       # 21 modèles Prisma relationnels
│   ├── seed.js             # 40 produits, catégories, marques, démo data
│   └── dev.db              # Base SQLite locale préremplie
├── public/
│   └── images/
│       ├── boutique-fabiano.jpg         # Photo réelle de la boutique Avenue Kennedy
│       └── boutique-fabiano-equipe.jpg  # Photo équipe & comptoir Apple Store
├── src/
│   ├── app/
│   │   ├── (shop)/         # Site client public (Accueil, Catalogue, Produit, Panier, Checkout, Suivi, etc.)
│   │   ├── admin/          # Back-office sécurisé (/admin/produits, /commandes, /stocks, /paiements, etc.)
│   │   ├── api/            # Routes API REST (Produits, Commandes, Auth, Admin, etc.)
│   │   ├── layout.tsx      # Layout racine
│   │   └── globals.css     # Styles Tailwind
│   ├── components/         # Composants réutilisables (Header, Footer, WhatsApp, Cards, etc.)
│   ├── context/            # État global du panier (CartContext)
│   └── lib/                # Constantes Cameroun, WhatsApp helper, Auth JWT, Prisma client
├── package.json
└── README.md
```

---

## 🇨🇲 Conçu spécialement pour le marché camerounais

Développé pour offrir la meilleure expérience utilisateur aux acheteurs camerounais, avec des temps de chargement optimaux même sur les réseaux mobiles 3G/4G, un design soigné et une confiance commerciale maximale grâce aux photos réelles de la boutique Avenue Kennedy.
