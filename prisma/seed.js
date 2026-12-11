const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Le seed de démonstration est désactivé en production : il contient des produits, clients et commandes fictifs.");
  }

  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL;
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error("Définissez ADMIN_DEFAULT_EMAIL et ADMIN_DEFAULT_PASSWORD (12 caractères minimum) pour lancer le seed de démonstration.");
  }

  console.log("🚀 Début du seed Fabiano Telecom (développement uniquement)...");

  // 1. Roles
  const roles = [
    { name: "SUPER_ADMIN", description: "Accès total à toutes les fonctionnalités et paramètres." },
    { name: "STOCK_MANAGER", description: "Gestion des produits, stocks, arrivages et mouvements." },
    { name: "SELLER", description: "Gestion des commandes, clients, ventes et devis." },
    { name: "DELIVERY_PERSON", description: "Suivi des expéditions, livreurs et statuts de livraison." },
  ];

  const createdRoles = {};
  for (const r of roles) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: r,
    });
    createdRoles[r.name] = role;
  }
  console.log("✅ Rôles créés avec succès");

  // 2. Admin User
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      password: hashedPassword,
      name: "Fabiano Admin",
      roleId: createdRoles["SUPER_ADMIN"].id,
    },
    create: {
      name: "Fabiano Admin",
      email: adminEmail,
      password: hashedPassword,
      phone: "+237 6 95 35 66 40",
      roleId: createdRoles["SUPER_ADMIN"].id,
      isActive: true,
    },
  });
  console.log(`✅ Administrateur configuré : ${adminUser.email}`);

  // 3. Catégories
  const categoriesData = [
    {
      name: "Smartphones",
      slug: "smartphones",
      description: "Smartphones neufs et reconditionnés garantis des plus grandes marques mondiales.",
      image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&auto=format&fit=crop&q=80",
      icon: "Smartphone",
      isFeatured: true,
      displayOrder: 1,
    },
    {
      name: "Téléphones à touches",
      slug: "telephones-touches",
      description: "Téléphones simples, solides, double SIM avec autonomie record pour rester toujours joignable.",
      image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&auto=format&fit=crop&q=80",
      icon: "PhoneCall",
      isFeatured: false,
      displayOrder: 2,
    },
    {
      name: "Écouteurs & Casques",
      slug: "ecouteurs-casques",
      description: "AirPods, écouteurs sans fil TWS, casques Bluetooth et écouteurs filaires haute fidélité.",
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
      icon: "Headphones",
      isFeatured: true,
      displayOrder: 3,
    },
    {
      name: "Chargeurs & Câbles",
      slug: "chargeurs-cables",
      description: "Têtes de charge rapide 20W, 45W, 65W GaN et câbles blindés Type-C, Lightning, Micro-USB.",
      image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80",
      icon: "Zap",
      isFeatured: true,
      displayOrder: 4,
    },
    {
      name: "Coques & Protections",
      slug: "coques-protections",
      description: "Coques antichoc en silicone, étuis en cuir, verres trempés 9D et filtres de confidentialité.",
      image: "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=600&auto=format&fit=crop&q=80",
      icon: "Shield",
      isFeatured: true,
      displayOrder: 5,
    },
    {
      name: "Powerbanks & Énergie",
      slug: "powerbanks-energie",
      description: "Batteries externes 10 000 à 30 000 mAh certifiées pour ne jamais manquer d'énergie.",
      image: "https://images.unsplash.com/photo-1609592424364-c466488d578b?w=600&auto=format&fit=crop&q=80",
      icon: "BatteryCharging",
      isFeatured: true,
      displayOrder: 6,
    },
    {
      name: "Cartes Mémoire & Stockage",
      slug: "cartes-memoire",
      description: "MicroSD haute vitesse 32Go, 64Go, 128Go, 256Go et clés USB OTG.",
      image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&auto=format&fit=crop&q=80",
      icon: "HardDrive",
      isFeatured: false,
      displayOrder: 7,
    },
    {
      name: "Accessoires Divers",
      slug: "accessoires-divers",
      description: "Supports voiture magnétiques, trépieds selfie, mini-enceintes Bluetooth étanches.",
      image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=80",
      icon: "Package",
      isFeatured: false,
      displayOrder: 8,
    },
  ];

  const createdCategories = {};
  for (const c of categoriesData) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    createdCategories[c.slug] = cat;
  }
  console.log("✅ Catégories créées");

  // 4. Marques
  const brandsData = [
    { name: "Apple", slug: "apple", isPopular: true, description: "iPhone, AirPods, accessoires certifiés Apple." },
    { name: "Samsung", slug: "samsung", isPopular: true, description: "Série Galaxy S, Z, A et accessoires officiels." },
    { name: "Tecno", slug: "tecno", isPopular: true, description: "Camon, Spark, Pova, Phantom avec caméras avancées." },
    { name: "Infinix", slug: "infinix", isPopular: true, description: "Série Note, Hot, Zero avec grande autonomie et gaming." },
    { name: "itel", slug: "itel", isPopular: true, description: "Téléphones abordables, solides et très endurants." },
    { name: "Xiaomi", slug: "xiaomi", isPopular: true, description: "Performances exceptionnelles au meilleur rapport qualité-prix." },
    { name: "Redmi", slug: "redmi", isPopular: true, description: "Gamme ultra populaire accessible à tous." },
    { name: "Oppo", slug: "oppo", isPopular: true, description: "Design raffiné et spécialistes de la photographie mobile." },
    { name: "Huawei", slug: "huawei", isPopular: false, description: "Smartphones et technologies de pointe." },
    { name: "Nokia", slug: "nokia", isPopular: true, description: "Téléphones robustes et fiables depuis des décennies." },
    { name: "Oraimo", slug: "oraimo", isPopular: true, description: "Leader africain des accessoires audio et énergie connectés." },
    { name: "Anker", slug: "anker", isPopular: true, description: "Référence mondiale de la charge rapide et de l'énergie durable." },
  ];

  const createdBrands = {};
  for (const b of brandsData) {
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    });
    createdBrands[b.slug] = brand;
  }
  console.log("✅ Marques créées");

  // 5. Zones de livraison
  const deliveryZones = [
    {
      name: "Retrait en Boutique (Avenue Kennedy)",
      region: "Centre",
      cities: "Yaoundé",
      fee: 0,
      estimatedHours: "Immédiat / 1h",
      isActive: true,
    },
    {
      name: "Yaoundé Intramuros (Coursier Express)",
      region: "Centre",
      cities: "Yaoundé, Bastos, Omnisports, Biyem-Assi, Mendong, Nlongkak, Odza, Messassi, Soa",
      fee: 1500,
      estimatedHours: "1h à 4h",
      isActive: true,
    },
    {
      name: "Douala & Région Littoral",
      region: "Littoral",
      cities: "Douala, Akwa, Bonanjo, Bonapriso, Deido, Makepe, Edéa",
      fee: 3000,
      estimatedHours: "24h (Agence)",
      isActive: true,
    },
    {
      name: "Région de l'Ouest",
      region: "Ouest",
      cities: "Bafoussam, Dschang, Foumban, Mbouda, Bangangté",
      fee: 3000,
      estimatedHours: "24h (Agence)",
      isActive: true,
    },
    {
      name: "Nord-Ouest & Sud-Ouest",
      region: "Nord-Ouest / Sud-Ouest",
      cities: "Bamenda, Buea, Limbé, Kumba",
      fee: 3500,
      estimatedHours: "24h à 48h",
      isActive: true,
    },
    {
      name: "Région du Sud & Est",
      region: "Sud / Est",
      cities: "Ebolowa, Kribi, Sangmélima, Bertoua",
      fee: 3000,
      estimatedHours: "24h à 48h",
      isActive: true,
    },
    {
      name: "Grand Nord (Adamaoua, Nord, Extrême-Nord)",
      region: "Grand Nord",
      cities: "Ngaoundéré, Garoua, Maroua, Meiganga",
      fee: 4500,
      estimatedHours: "48h (Touristique Express)",
      isActive: true,
    },
  ];

  for (const z of deliveryZones) {
    const existing = await prisma.deliveryZone.findFirst({ where: { name: z.name } });
    if (!existing) {
      await prisma.deliveryZone.create({ data: z });
    }
  }
  console.log("✅ Zones de livraison créées");

  // 6. Agences de transport
  const shippingCompanies = [
    {
      name: "Coursier Fabiano Express (Yaoundé)",
      phone: "+237 6 95 35 66 40",
      contactPerson: "Équipe Logistique Kennedy",
      address: "Avenue Kennedy, Yaoundé",
      isActive: true,
    },
    {
      name: "Touristique Express",
      phone: "+237 2 22 22 01 22",
      contactPerson: "Guichet Messamendongo / Gare Voyageur",
      address: "Gare Voyageur, Yaoundé",
      isActive: true,
    },
    {
      name: "Buca Voyages",
      phone: "+237 6 99 90 00 00",
      contactPerson: "Agence Mvan",
      address: "Mvan, Yaoundé",
      isActive: true,
    },
    {
      name: "Finexs Voyages",
      phone: "+237 2 33 42 12 12",
      contactPerson: "Agence Mvan",
      address: "Mvan, Yaoundé",
      isActive: true,
    },
    {
      name: "Danay Express",
      phone: "+237 6 77 12 34 56",
      contactPerson: "Agence Olembe",
      address: "Olembe, Yaoundé",
      isActive: true,
    },
  ];

  for (const s of shippingCompanies) {
    const existing = await prisma.shippingCompany.findFirst({ where: { name: s.name } });
    if (!existing) {
      await prisma.shippingCompany.create({ data: s });
    }
  }
  console.log("✅ Agences de transport créées");

  // 7. Codes promo
  const promoCodes = [
    {
      code: "FABIANO10",
      description: "10% de réduction pour le lancement officiel en ligne",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minSpend: 50000,
      maxUsage: 200,
      isActive: true,
    },
    {
      code: "BIENVENUE5000",
      description: "5 000 FCFA offerts dès 100 000 FCFA d'achat",
      discountType: "FIXED",
      discountValue: 5000,
      minSpend: 100000,
      maxUsage: 100,
      isActive: true,
    },
    {
      code: "KENNEDY2024",
      description: "5% de remise spéciale communauté Avenue Kennedy",
      discountType: "PERCENTAGE",
      discountValue: 5,
      minSpend: 30000,
      maxUsage: 500,
      isActive: true,
    },
  ];

  for (const p of promoCodes) {
    await prisma.promoCode.upsert({
      where: { code: p.code },
      update: p,
      create: p,
    });
  }
  console.log("✅ Codes promo créés");

  // 8. Produits : 20 Téléphones
  const phones = [
    {
      name: "Apple iPhone 15 Pro Max",
      slug: "apple-iphone-15-pro-max",
      sku: "IPH15PM-256-NAT",
      price: 980000,
      promoPrice: 945000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "apple",
      model: "A3106",
      storage: "256 Go",
      ram: "8 Go",
      color: "Titane Naturel",
      warranty: "1 an constructeur",
      condition: "Neuf scellé",
      stock: 7,
      shortDesc: "Puce A17 Pro gravée en 3nm, châssis en titane brossé de qualité aérospatiale, zoom optique 5x.",
      description: "Le summum de l'innovation Apple chez Fabiano Telecom Avenue Kennedy. Doté du processeur A17 Pro le plus puissant sur smartphone, du nouveau bouton Action personnalisable, du port USB-C 3 ultra rapide et d'un écran Super Retina XDR 120Hz Always-On. Livré sous blister avec facture et garantie officielle 1 an.",
      images: [
        "/images/boutique-fabiano.jpg",
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Apple iPhone 15",
      slug: "apple-iphone-15",
      sku: "IPH15-128-BLU",
      price: 650000,
      promoPrice: 625000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "apple",
      model: "A3090",
      storage: "128 Go",
      ram: "6 Go",
      color: "Bleu Pastel",
      warranty: "1 an constructeur",
      condition: "Neuf scellé",
      stock: 12,
      shortDesc: "Dynamic Island, capteur photo principal 48 Mpx, design robuste en verre teinté dans la masse et USB-C.",
      description: "L'iPhone 15 intègre la Dynamic Island pour ne rien manquer de vos alertes, un appareil photo 48 Mpx ultra précis pour des portraits éblouissants et la puce A16 Bionic éprouvée. Prêt pour toutes les puces camerounaises (MTN, Orange, Camtel).",
      images: [
        "/images/boutique-fabiano.jpg",
        "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Apple iPhone 14 Pro",
      slug: "apple-iphone-14-pro",
      sku: "IPH14P-128-PUR",
      price: 580000,
      promoPrice: 550000,
      isPromo: true,
      isFeatured: true,
      isNew: false,
      categorySlug: "smartphones",
      brandSlug: "apple",
      model: "A2890",
      storage: "128 Go",
      ram: "6 Go",
      color: "Violet Intense",
      warranty: "6 mois boutique",
      condition: "Comme neuf (Reconditionné Grade A+)",
      stock: 8,
      shortDesc: "Écran Always-On ProMotion 120Hz, Dynamic Island, capteur 48 Mpx et puce A16 Bionic.",
      description: "iPhone 14 Pro 128 Go en état irréprochable avec batterie certifiée supérieure à 90%. Vendu avec chargeur rapide et garantie écrite 6 mois Fabiano Telecom.",
      images: [
        "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=800&auto=format&fit=crop&q=80",
        "/images/boutique-fabiano.jpg",
      ],
    },
    {
      name: "Apple iPhone 13",
      slug: "apple-iphone-13",
      sku: "IPH13-128-MID",
      price: 395000,
      promoPrice: 375000,
      isPromo: true,
      isFeatured: true,
      isNew: false,
      categorySlug: "smartphones",
      brandSlug: "apple",
      model: "A2633",
      storage: "128 Go",
      ram: "4 Go",
      color: "Minuit (Noir)",
      warranty: "6 mois boutique",
      condition: "Comme neuf (Reconditionné Grade A+)",
      stock: 15,
      shortDesc: "Puce A15 Bionic ultra véloce, autonomie renforcée, double capteur photo diagonal avec mode cinématique.",
      description: "Le meilleur rapport qualité-prix Apple du moment à Yaoundé ! Parfait pour les créateurs de contenu, professionnels et étudiants.",
      images: [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Apple iPhone 11",
      slug: "apple-iphone-11",
      sku: "IPH11-64-BLK",
      price: 195000,
      promoPrice: 185000,
      isPromo: true,
      isFeatured: false,
      isNew: false,
      categorySlug: "smartphones",
      brandSlug: "apple",
      model: "A2221",
      storage: "64 Go",
      ram: "4 Go",
      color: "Noir",
      warranty: "3 mois boutique",
      condition: "Très bon état (Occasion testée 30 points)",
      stock: 14,
      shortDesc: "Double capteur grand angle et ultra grand-angle, Face ID réactif, puce A13 Bionic.",
      description: "Idéal pour débuter dans l'écosystème Apple avec un petit budget. 100% fonctionnel, débloqué tout opérateur.",
      images: [
        "https://images.unsplash.com/photo-1574716187766-267954b9d031?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Samsung Galaxy S24 Ultra",
      slug: "samsung-galaxy-s24-ultra",
      sku: "SM-S928B-512",
      price: 890000,
      promoPrice: 850000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "samsung",
      model: "SM-S928B/DS",
      storage: "512 Go",
      ram: "12 Go",
      color: "Gris Titane",
      warranty: "24 mois Samsung",
      condition: "Neuf scellé",
      stock: 5,
      shortDesc: "Galaxy AI intégré, cadre en titane, stylet S-Pen inclus, capteur 200 Mpx et zoom 100x.",
      description: "Le roi d'Android disponible chez Fabiano Telecom. Traduction instantanée des appels, retouche photo intelligente assistée par IA, écran plat Dynamic AMOLED 2X 2600 nits anti-reflet Gorilla Armor.",
      images: [
        "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Samsung Galaxy S23 FE",
      slug: "samsung-galaxy-s23-fe",
      sku: "SM-S711B-128",
      price: 380000,
      promoPrice: 355000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "samsung",
      model: "SM-S711B/DS",
      storage: "128 Go",
      ram: "8 Go",
      color: "Menthe",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 9,
      shortDesc: "Expérience haut de gamme Galaxy S avec caméra de nuit 50 Mpx et résistance à l'eau IP68.",
      description: "La formule Fan Edition concentre l'excellence de Samsung : écran 120Hz lumineux, processeur rapide, photos nettes de jour comme de nuit.",
      images: [
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Samsung Galaxy A55 5G",
      slug: "samsung-galaxy-a55-5g",
      sku: "SM-A556B-256",
      price: 245000,
      promoPrice: 235000,
      isPromo: false,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "samsung",
      model: "SM-A556E/DS",
      storage: "256 Go",
      ram: "8 Go",
      color: "Bleu Marine Sombre",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 18,
      shortDesc: "Cadre métallique premium, écran Super AMOLED 120Hz, Knox Vault et batterie 5000 mAh.",
      description: "Le best-seller du milieu de gamme 2024. Sécurité Samsung Knox renforcée, 4 ans de mises à jour Android garanties.",
      images: [
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Samsung Galaxy A35 5G",
      slug: "samsung-galaxy-a35-5g",
      sku: "SM-A356B-128",
      price: 190000,
      promoPrice: 180000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "samsung",
      model: "SM-A356E/DS",
      storage: "128 Go",
      ram: "6 Go",
      color: "Lilas Awesome",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 11,
      shortDesc: "Écran Infinity-O 120Hz, capteur photo 50 Mpx avec stabilisation OIS et autonomie 2 jours.",
      description: "Superbe finition en verre, vidéo 4K nette, son stéréo Dolby Atmos et connexion 5G ultra-rapide.",
      images: [
        "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Samsung Galaxy A15 4G",
      slug: "samsung-galaxy-a15-4g",
      sku: "SM-A155F-128",
      price: 95000,
      promoPrice: 89000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "samsung",
      model: "SM-A155F/DS",
      storage: "128 Go",
      ram: "4 Go",
      color: "Noir Bleuâtre",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 25,
      shortDesc: "Écran Super AMOLED 90Hz lumineux, triple caméra 50 Mpx et batterie monstre 5000 mAh.",
      description: "Le smartphone Samsung le plus demandé au Cameroun sous la barre des 100 000 FCFA. Écran AMOLED sublime et autonomie redoutable.",
      images: [
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Tecno Camon 30 Pro 5G",
      slug: "tecno-camon-30-pro-5g",
      sku: "TEC-C30P-256",
      price: 215000,
      promoPrice: 205000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "tecno",
      model: "CL8",
      storage: "256 Go",
      ram: "12 Go (+12 Go Virtuelle)",
      color: "Noir Argenté",
      warranty: "13 mois Carlcare",
      condition: "Neuf scellé",
      stock: 14,
      shortDesc: "Puce Dimensity 8200 Ultra, capteur Sony IMX890 OIS 50 Mpx, charge ultra-rapide 70W.",
      description: "Le monstre photo de Tecno conçu pour l'Afrique ! Capteur Sony 50 Mpx à stabilisation optique, caméra selfie 50 Mpx avec suivi oculaire, haut-parleurs stéréo Dolby Atmos et design cuir végan.",
      images: [
        "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Tecno Spark 20 Pro+",
      slug: "tecno-spark-20-pro-plus",
      sku: "TEC-SP20PP-256",
      price: 135000,
      promoPrice: 129000,
      isPromo: false,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "tecno",
      model: "KJ7",
      storage: "256 Go",
      ram: "8 Go (+8 Go Virtuelle)",
      color: "Blanc Givré",
      warranty: "13 mois Carlcare",
      condition: "Neuf scellé",
      stock: 20,
      shortDesc: "Écran AMOLED incurvé 120Hz 6,78'', capteur 108 Mpx et processeur Helio G99 Ultimate.",
      description: "Design ultra mince incurvé digne d'un fleuron à prix très doux. Charge 33W et son DTS stéréo puissant.",
      images: [
        "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Tecno Phantom V Fold 5G",
      slug: "tecno-phantom-v-fold-5g",
      sku: "TEC-PH-VFOLD",
      price: 620000,
      promoPrice: 580000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "tecno",
      model: "AD10",
      storage: "512 Go",
      ram: "12 Go",
      color: "Noir Carbone",
      warranty: "13 mois Carlcare VIP",
      condition: "Neuf scellé",
      stock: 3,
      shortDesc: "Smartphone pliant écran géant 7,85'' 120Hz LTPO, 5 caméras et charge 45W.",
      description: "Le smartphone pliant le plus accessible et robuste du marché. Une véritable tablette de poche pour les chefs d'entreprise et passionnés de tech.",
      images: [
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Infinix Note 40 Pro 4G",
      slug: "infinix-note-40-pro",
      sku: "INF-N40P-256",
      price: 175000,
      promoPrice: 165000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "infinix",
      model: "X6850",
      storage: "256 Go",
      ram: "12 Go (+12 Go)",
      color: "Vert Vintage",
      warranty: "12 mois Carlcare",
      condition: "Neuf scellé",
      stock: 16,
      shortDesc: "Charge 70W filaire + Charge magnétique sans fil MagCharge 20W, écran AMOLED incurvé 120Hz.",
      description: "Révolution de la charge magnétique sans fil chez Infinix avec le pad MagCharge inclus dans la boîte !",
      images: [
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Infinix Hot 40 Pro",
      slug: "infinix-hot-40-pro",
      sku: "INF-H40P-256",
      price: 115000,
      promoPrice: 109000,
      isPromo: false,
      isFeatured: false,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "infinix",
      model: "X6837",
      storage: "256 Go",
      ram: "8 Go",
      color: "Bleu Horizon",
      warranty: "12 mois",
      condition: "Neuf scellé",
      stock: 22,
      shortDesc: "Puce gaming Helio G99, capteur 108 Mpx, Magic Ring interactif et écran FHD+ 120Hz.",
      description: "Le favori des gamers et jeunes professionnels pour sa fluidité et son immense mémoire 256 Go.",
      images: [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "itel S23+ Écran Incurvé",
      slug: "itel-s23-plus",
      sku: "ITEL-S23P-256",
      price: 89000,
      promoPrice: 84000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "itel",
      model: "S665L",
      storage: "256 Go",
      ram: "8 Go (+8 Go)",
      color: "Blanc Perle Étoilé",
      warranty: "12 mois Carlcare",
      condition: "Neuf scellé",
      stock: 25,
      shortDesc: "Écran AMOLED incurvé 3D 6,78'', capteur d'empreinte sous l'écran et 256 Go de stockage.",
      description: "Une prouesse technologique signée itel : écran incurvé AMOLED magnifique sous la barre des 90 000 FCFA.",
      images: [
        "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "itel A70",
      slug: "itel-a70",
      sku: "ITEL-A70-128",
      price: 55000,
      promoPrice: 50000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "itel",
      model: "A665L",
      storage: "128 Go",
      ram: "4 Go",
      color: "Or Brillant",
      warranty: "12 mois",
      condition: "Neuf scellé",
      stock: 30,
      shortDesc: "Écran Dynamic Bar 6,6'', batterie 5000 mAh Type-C et capteur d'empreinte digitale.",
      description: "Le smartphone 128 Go le plus économique du Cameroun. Idéal pour WhatsApp, Facebook et navigation quotidienne.",
      images: [
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Xiaomi Redmi Note 13 Pro 5G",
      slug: "xiaomi-redmi-note-13-pro-5g",
      sku: "RED-N13P-256",
      price: 195000,
      promoPrice: 185000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "redmi",
      model: "2312DRA50G",
      storage: "256 Go",
      ram: "8 Go",
      color: "Noir Minuit",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 13,
      shortDesc: "Appareil photo 200 Mpx avec OIS, écran AMOLED 1.5K 120Hz et charge turbo 67W.",
      description: "Détails photographiques exceptionnels grâce au capteur 200 Mpx. Charge 100% en seulement 44 minutes.",
      images: [
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Xiaomi Redmi 13C",
      slug: "xiaomi-redmi-13c",
      sku: "RED-13C-128",
      price: 75000,
      promoPrice: 70000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "smartphones",
      brandSlug: "redmi",
      model: "23100RN82L",
      storage: "128 Go",
      ram: "4 Go",
      color: "Vert Trèfle",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 28,
      shortDesc: "Écran fluide 90Hz de 6,74 pouces, triple caméra 50 Mpx IA et autonomie 5000 mAh.",
      description: "Fiable, performant et élégant. Vendu avec chargeur rapide et garantie officielle Xiaomi.",
      images: [
        "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Nokia 105 4G Double SIM",
      slug: "nokia-105-4g",
      sku: "NOK-105-4G",
      price: 185000 / 10, // 18 500 FCFA
      promoPrice: 17000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "telephones-touches",
      brandSlug: "nokia",
      model: "TA-1382",
      storage: "128 Mo",
      ram: "48 Mo",
      color: "Bleu Océan",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 45,
      shortDesc: "VoLTE 4G HD Voice, radio FM sans écouteurs filaires, lampe torche puissante et solidité légendaire Nokia.",
      description: "Le téléphone increvable parfait pour les appels professionnels, chantiers, zones rurales et batterie durant plus d'une semaine.",
      images: [
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80",
      ],
    },
  ];

  // 9. Produits : 20 Accessoires
  const accessories = [
    {
      name: "Apple AirPods Pro 2 (USB-C)",
      slug: "apple-airpods-pro-2-usbc",
      sku: "APP-PRO2-USBC",
      price: 175000,
      promoPrice: 165000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "ecouteurs-casques",
      brandSlug: "apple",
      warranty: "1 an constructeur",
      condition: "Neuf scellé",
      stock: 10,
      shortDesc: "Puce H2, réduction active du bruit 2x plus efficace, mode Transparence adaptative et boîtier MagSafe USB-C.",
      description: "La meilleure expérience audio nomade au monde. Détection de conversation, audio spatial personnalisé avec suivi dynamique des mouvements de tête.",
      images: [
        "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Oraimo FreePods 4 TWS ANC",
      slug: "oraimo-freepods-4-anc",
      sku: "ORA-FP4-BLK",
      price: 24000,
      promoPrice: 22000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "ecouteurs-casques",
      brandSlug: "oraimo",
      warranty: "1 an Carlcare",
      condition: "Neuf scellé",
      stock: 35,
      shortDesc: "Réduction active du bruit, application Oraimo Sound pour égaliseur personnalisé, 35h d'autonomie totale.",
      description: "L'écouteur sans fil préféré des Camerounais ! Basses profondes HavyBass et clarté d'appel exceptionnelle grâce à ses 4 micros intégrés.",
      images: [
        "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Oraimo BoomPop 2 Casque Bluetooth",
      slug: "oraimo-boompop-2",
      sku: "ORA-BP2-BLK",
      price: 22000,
      promoPrice: 19500,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "ecouteurs-casques",
      brandSlug: "oraimo",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 18,
      shortDesc: "Basses explosives, 60h d'autonomie continue, coussinets ultra confortables et entrée Jack auxiliaire.",
      description: "Le casque arceau Bluetooth ultime pour la musique, le sport et le télétravail.",
      images: [
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Samsung Chargeur Rapide 45W Type-C Original",
      slug: "samsung-chargeur-45w-type-c",
      sku: "SAM-CHG-45W",
      price: 18000,
      promoPrice: 16000,
      isPromo: false,
      isFeatured: true,
      isNew: true,
      categorySlug: "chargeurs-cables",
      brandSlug: "samsung",
      warranty: "6 mois",
      condition: "Neuf original",
      stock: 40,
      shortDesc: "Super Fast Charging 2.0 45W officiel Samsung avec câble 5A inclus dans la boîte.",
      description: "Indispensable pour recharger vos Galaxy S24 Ultra, S23 Ultra, A55 et tablettes à vitesse maximale en toute sécurité.",
      images: [
        "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Apple Adaptateur USB-C 20W Original",
      slug: "apple-adaptateur-usbc-20w",
      sku: "APP-CHG-20W",
      price: 16000,
      promoPrice: 14500,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "chargeurs-cables",
      brandSlug: "apple",
      warranty: "6 mois",
      condition: "Neuf original",
      stock: 50,
      shortDesc: "Adaptateur secteur USB-C 20W certifié Apple pour iPhone 11 à 15 Pro Max et iPad.",
      description: "Recharge 50% de la batterie de votre iPhone en 30 minutes sans risque de surchauffe.",
      images: [
        "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Anker Chargeur GaN 65W 3 Ports",
      slug: "anker-chargeur-gan-65w",
      sku: "ANK-735-65W",
      price: 28000,
      promoPrice: 25000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "chargeurs-cables",
      brandSlug: "anker",
      warranty: "1 an",
      condition: "Neuf original",
      stock: 12,
      shortDesc: "2 ports USB-C + 1 port USB-A. Charge simultanément votre ordinateur MacBook/PC et vos smartphones.",
      description: "Technologie GaNPrime compacte, efficace et anti-échauffement. Un seul chargeur pour tous vos appareils de voyage.",
      images: [
        "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Anker PowerCore 20 000 mAh Fast Charge",
      slug: "anker-powercore-20000",
      sku: "ANK-PB-20000",
      price: 32000,
      promoPrice: 29500,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "powerbanks-energie",
      brandSlug: "anker",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 20,
      shortDesc: "Powerbank Anker haute qualité 20000 mAh avec PowerIQ et protection multi-niveaux MultiProtect.",
      description: "Recharge un iPhone 5 fois ou un Samsung 4 fois. Idéal pour les voyages et les coupures d'électricité récurrentes.",
      images: [
        "https://images.unsplash.com/photo-1609592424364-c466488d578b?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Oraimo Toast 10 Byte 10 000 mAh Ultra Slim",
      slug: "oraimo-toast-10-byte",
      sku: "ORA-PB-10000",
      price: 13000,
      promoPrice: 11500,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "powerbanks-energie",
      brandSlug: "oraimo",
      warranty: "1 an Carlcare",
      condition: "Neuf scellé",
      stock: 40,
      shortDesc: "Batterie externe fine de poche, affichage LED de charge, double sortie USB 2.4A max.",
      description: "Se glisse facilement dans un sac à main ou une poche. Texture anti-rayures.",
      images: [
        "https://images.unsplash.com/photo-1609592424364-c466488d578b?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Oraimo Titan 30 000 mAh Monster Power",
      slug: "oraimo-titan-30000",
      sku: "ORA-PB-30000",
      price: 29000,
      promoPrice: 26500,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "powerbanks-energie",
      brandSlug: "oraimo",
      warranty: "1 an Carlcare",
      condition: "Neuf scellé",
      stock: 15,
      shortDesc: "30 000 mAh de puissance brute, lampe torche LED intégrée puissante et charge rapide 15W.",
      description: "La batterie externe ultime pour plusieurs jours d'autonomie complète sans secteur.",
      images: [
        "https://images.unsplash.com/photo-1609592424364-c466488d578b?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Coque Antichoc Silicone Apple iPhone 15 Pro Max",
      slug: "coque-silicone-iphone-15-pro-max",
      sku: "ACC-CSIL-15PM",
      price: 8000,
      promoPrice: 6500,
      isPromo: false,
      isFeatured: false,
      isNew: true,
      categorySlug: "coques-protections",
      brandSlug: "apple",
      warranty: "Garantie ajustement parfait",
      condition: "Neuf",
      stock: 60,
      shortDesc: "Doublure intérieure en microfibre douce, silicone soyeux au toucher et protection complète des caméras.",
      description: "Disponible en Noir, Bleu Nuit, Rouge et Vert Pin. Protection absolue contre les chutes.",
      images: [
        "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Coque MagSafe Transparente Renforcée iPhone 14 / 15",
      slug: "coque-magsafe-transparente",
      sku: "ACC-MAG-TRANS",
      price: 7500,
      promoPrice: 6000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "coques-protections",
      brandSlug: "apple",
      warranty: "Anti-jaunissement",
      condition: "Neuf",
      stock: 50,
      shortDesc: "Aimants N52 puissants pour chargeurs sans fil MagSafe et angles renforcés airbag.",
      description: "Mettez en valeur la vraie couleur de votre iPhone tout en le préservant des chocs.",
      images: [
        "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Verre Trempé 9D Anti-Espion Confidentialité",
      slug: "verre-trempe-9d-anti-espion",
      sku: "ACC-VT-SPY",
      price: 4000,
      promoPrice: 3500,
      isPromo: false,
      isFeatured: false,
      isNew: true,
      categorySlug: "coques-protections",
      brandSlug: "apple",
      warranty: "Pose offerte en boutique",
      condition: "Neuf",
      stock: 120,
      shortDesc: "Filtre polarisant 28° : votre écran n'est visible que face à vous. Protection totale des regards indiscrets.",
      description: "Parfait pour utiliser vos services bancaires et WhatsApp dans les taxis et lieux publics en toute sérénité. Pose offerte à la boutique Avenue Kennedy !",
      images: [
        "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Carte Mémoire MicroSD SanDisk Ultra 128 Go",
      slug: "sandisk-microsd-128go",
      sku: "SAN-MSD-128",
      price: 12000,
      promoPrice: 10500,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "cartes-memoire",
      brandSlug: "samsung",
      warranty: "5 ans SanDisk",
      condition: "Neuf original",
      stock: 45,
      shortDesc: "Vitesse de transfert jusqu'à 140 Mo/s, classe A1 pour chargement ultra rapide des applications.",
      description: "Certifiée authentique SanDisk. Idéale pour smartphones Tecno, Infinix, Samsung, caméras et enceintes.",
      images: [
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Carte Mémoire MicroSD SanDisk Extreme 256 Go 4K",
      slug: "sandisk-microsd-256go-4k",
      sku: "SAN-MSD-256",
      price: 25000,
      promoPrice: 22500,
      isPromo: false,
      isFeatured: false,
      isNew: true,
      categorySlug: "cartes-memoire",
      brandSlug: "samsung",
      warranty: "10 ans SanDisk",
      condition: "Neuf original",
      stock: 25,
      shortDesc: "Vitesse 190 Mo/s, classe V30 pour enregistrement vidéo 4K UHD continu sans saccades.",
      description: "Pour les vidéastes, photographes mobiles et utilisateurs exigeants ayant besoin d'un stockage massif.",
      images: [
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Support Téléphone Magnétique Voiture Grille d'Aération",
      slug: "support-voiture-magnetique",
      sku: "ACC-CAR-MAG",
      price: 6500,
      promoPrice: 5000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "accessoires-divers",
      brandSlug: "oraimo",
      warranty: "6 mois",
      condition: "Neuf",
      stock: 35,
      shortDesc: "Fixation solide sur grille d'aération, rotation 360°, 6 aimants néodyme ultra puissants.",
      description: "Maintient parfaitement votre smartphone même sur les routes cahoteuses. Plaques métalliques adhésives incluses.",
      images: [
        "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Trépied Perche Selfie Bluetooth avec Télécommande",
      slug: "trepied-perche-selfie-bluetooth",
      sku: "ACC-TRP-BT",
      price: 12500,
      promoPrice: 10000,
      isPromo: true,
      isFeatured: false,
      isNew: true,
      categorySlug: "accessoires-divers",
      brandSlug: "oraimo",
      warranty: "6 mois",
      condition: "Neuf",
      stock: 22,
      shortDesc: "Extensible jusqu'à 1m, pieds dépliables stables en trépied, télécommande Bluetooth sans fil amovible.",
      description: "L'accessoire indispensable pour vos créations de contenu TikTok, Facebook Reels et photos de famille.",
      images: [
        "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Câble Tressé Nylon Oraimo Type-C vers Lightning 1.5m",
      slug: "cable-oraimo-type-c-lightning",
      sku: "ORA-CAB-TCL",
      price: 4500,
      promoPrice: 3800,
      isPromo: false,
      isFeatured: false,
      isNew: true,
      categorySlug: "chargeurs-cables",
      brandSlug: "oraimo",
      warranty: "1 an Carlcare",
      condition: "Neuf scellé",
      stock: 75,
      shortDesc: "Câble blindé indéchirable testé à plus de 20 000 flexions, charge rapide PD 20W certifiée.",
      description: "Fini les câbles qui se cassent au bout de quelques semaines. Qualité éprouvée Oraimo.",
      images: [
        "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Câble 100W PD Type-C vers Type-C Ultra Rapide 2m",
      slug: "cable-100w-type-c-type-c",
      sku: "ANK-CAB-100W",
      price: 5500,
      promoPrice: 4900,
      isPromo: false,
      isFeatured: false,
      isNew: true,
      categorySlug: "chargeurs-cables",
      brandSlug: "anker",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 60,
      shortDesc: "Puce E-Marker intelligente, supporte jusqu'à 100W (20V/5A). Charge ordinateurs, tablettes et téléphones.",
      description: "Compatible avec MacBook, ordinateurs portables USB-C, Samsung S24 Ultra, iPad Pro.",
      images: [
        "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Écouteurs Filaire Samsung AKG Type-C Original",
      slug: "ecouteurs-samsung-akg-type-c",
      sku: "SAM-EAR-AKG",
      price: 6000,
      promoPrice: 5000,
      isPromo: false,
      isFeatured: false,
      isNew: true,
      categorySlug: "ecouteurs-casques",
      brandSlug: "samsung",
      warranty: "3 mois",
      condition: "Neuf original",
      stock: 40,
      shortDesc: "Son calibré AKG studio avec convertisseur DAC intégré et micro télécommande de volume.",
      description: "Branchement direct sur port Type-C de tous les téléphones modernes sans prise Jack.",
      images: [
        "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Mini Enceinte Bluetooth Portative Étanche Oraimo Wrap",
      slug: "mini-enceinte-oraimo-wrap",
      sku: "ORA-SPK-WRAP",
      price: 17000,
      promoPrice: 15000,
      isPromo: true,
      isFeatured: true,
      isNew: true,
      categorySlug: "accessoires-divers",
      brandSlug: "oraimo",
      warranty: "1 an",
      condition: "Neuf scellé",
      stock: 25,
      shortDesc: "Son immersif 360°, dragonne intégrée, norme IP67 étanche poussière et pluie, 10h d'écoute.",
      description: "L'enceinte de poche idéale pour vos pique-niques à Kribi, vos soirées entre amis et séances de sport.",
      images: [
        "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80",
      ],
    },
  ];

  const allItems = [...phones, ...accessories];
  for (const item of allItems) {
    const category = createdCategories[item.categorySlug];
    const brand = createdBrands[item.brandSlug];

    if (!category || !brand) continue;

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        price: item.price,
        promoPrice: item.promoPrice,
        isPromo: item.isPromo,
        isFeatured: item.isFeatured,
        isNew: item.isNew,
        description: item.description,
        shortDesc: item.shortDesc,
        condition: item.condition,
        warranty: item.warranty,
        stock: item.stock,
        color: item.color || null,
        storage: item.storage || null,
        ram: item.ram || null,
        model: item.model || null,
      },
      create: {
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        description: item.description,
        shortDesc: item.shortDesc,
        price: item.price,
        promoPrice: item.promoPrice,
        isPromo: item.isPromo,
        isFeatured: item.isFeatured,
        isNew: item.isNew,
        condition: item.condition,
        warranty: item.warranty,
        stock: item.stock,
        color: item.color || null,
        storage: item.storage || null,
        ram: item.ram || null,
        model: item.model || null,
        categoryId: category.id,
        brandId: brand.id,
      },
    });

    // Images
    for (let i = 0; i < item.images.length; i++) {
      const imgUrl = item.images[i];
      const existingImg = await prisma.productImage.findFirst({
        where: { productId: product.id, url: imgUrl },
      });
      if (!existingImg) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: imgUrl,
            altText: `${item.name} Fabiano Telecom`,
            isPrimary: i === 0,
            displayOrder: i,
          },
        });
      }
    }

    // Stock record
    await prisma.stock.upsert({
      where: { productId: product.id },
      update: { quantity: item.stock },
      create: { productId: product.id, quantity: item.stock, alertThreshold: 3 },
    });
  }
  console.log(`✅ ${allItems.length} produits (20 téléphones + 20 accessoires) insérés`);

  // 10. Paramètres de la boutique
  const settingsData = [
    { key: "SITE_NAME", value: "Fabiano Telecom", description: "Nom commercial officiel" },
    { key: "ADDRESS", value: "Avenue Kennedy, Yaoundé, Cameroun", description: "Adresse physique de la boutique" },
    { key: "WHATSAPP_NUMBER", value: "+237 6 95 35 66 40", description: "Numéro WhatsApp officiel" },
    { key: "PHONE_NUMBER", value: "+237 6 95 35 66 40", description: "Ligne téléphonique d'assistance" },
    { key: "EMAIL", value: "contact@fabianotelecom.cm", description: "E-mail de contact" },
    { key: "ANNOUNCEMENT_BAR", value: "🚚 Livraison express offerte à Yaoundé dès 100 000 FCFA d'achat ! Expédition sécurisée dans les 10 régions du Cameroun.", description: "Message d'annonce bandeau supérieur" },
    { key: "DEFAULT_SHIPPING_FEE", value: "1500", description: "Frais de livraison par défaut Yaoundé en FCFA" },
  ];

  for (const s of settingsData) {
    await prisma.settings.upsert({
      where: { key: s.key },
      update: { value: s.value, description: s.description },
      create: s,
    });
  }
  console.log("✅ Paramètres de la boutique enregistrés");

  // 11. Clients de démonstration et commandes exemples pour faire vivre le tableau de bord
  const demoCustomers = [
    {
      fullName: "Manga Jean-Pierre",
      phone: "+237 6 99 12 34 56",
      whatsapp: "+237 6 99 12 34 56",
      email: "jp.manga@gmail.com",
      city: "Yaoundé",
      district: "Bastos",
      address: "Face Ambassade de Belgique",
    },
    {
      fullName: "Nguemo Christian",
      phone: "+237 6 77 45 89 12",
      whatsapp: "+237 6 77 45 89 12",
      email: "c.nguemo@yahoo.fr",
      city: "Douala",
      district: "Bonapriso",
      address: "Rue Tokoto",
    },
    {
      fullName: "Fokam Diane",
      phone: "+237 6 94 88 77 66",
      whatsapp: "+237 6 94 88 77 66",
      email: "diane.fokam@hotmail.com",
      city: "Bafoussam",
      district: "Djeleng",
      address: "Carrefour Total",
    },
  ];

  const createdCustomers = [];
  for (const c of demoCustomers) {
    const cust = await prisma.customer.create({
      data: c,
    });
    createdCustomers.push(cust);
  }

  // Sample order 1: Yaoundé Livrée (iPhone 15 Pro Max)
  const p1 = await prisma.product.findUnique({ where: { slug: "apple-iphone-15-pro-max" } });
  if (p1) {
    const o1 = await prisma.order.create({
      data: {
        orderNumber: "FAB-241115-1001",
        customerId: createdCustomers[0].id,
        subtotal: p1.promoPrice || p1.price,
        shippingFee: 1500,
        discount: 0,
        totalAmount: (p1.promoPrice || p1.price) + 1500,
        status: "DELIVERED",
        paymentStatus: "PAID",
        paymentMethod: "MOMO",
        deliveryType: "YAOUNDE_DELIVERY",
        notes: "Livraison effectuée avec succès au bureau de Bastos.",
        items: {
          create: [
            {
              productId: p1.id,
              productName: p1.name,
              productPrice: p1.promoPrice || p1.price,
              quantity: 1,
              variantName: "256 Go - Titane Naturel",
              total: p1.promoPrice || p1.price,
            },
          ],
        },
        payments: {
          create: [
            {
              method: "MOMO",
              amount: (p1.promoPrice || p1.price) + 1500,
              status: "PAID",
              transactionRef: "MTN-TXN-984721837",
              payerPhone: "+237 6 99 12 34 56",
              verifiedBy: "Fabiano Admin",
              verifiedAt: new Date(),
            },
          ],
        },
        delivery: {
          create: {
            recipientName: createdCustomers[0].fullName,
            recipientPhone: createdCustomers[0].phone,
            city: "Yaoundé",
            district: "Bastos",
            fullAddress: "Face Ambassade de Belgique",
            trackingNumber: "EXP-YAO-042",
            status: "DELIVERED",
            deliveredAt: new Date(),
          },
        },
      },
    });
    console.log(`✅ Commande test livrée créée : ${o1.orderNumber}`);
  }

  // Sample order 2: Douala Expédiée (Samsung S24 Ultra + Coque)
  const p2 = await prisma.product.findUnique({ where: { slug: "samsung-galaxy-s24-ultra" } });
  const p3 = await prisma.product.findUnique({ where: { slug: "coque-silicone-iphone-15-pro-max" } });
  if (p2) {
    const totalOrder2 = (p2.promoPrice || p2.price) + 3000;
    const o2 = await prisma.order.create({
      data: {
        orderNumber: "FAB-241115-1002",
        customerId: createdCustomers[1].id,
        subtotal: p2.promoPrice || p2.price,
        shippingFee: 3000,
        discount: 0,
        totalAmount: totalOrder2,
        status: "SHIPPED",
        paymentStatus: "PAID",
        paymentMethod: "ORANGE_MONEY",
        deliveryType: "REGIONAL_SHIPPING",
        notes: "Colis scellé expédié par Buca Voyages Mvan.",
        items: {
          create: [
            {
              productId: p2.id,
              productName: p2.name,
              productPrice: p2.promoPrice || p2.price,
              quantity: 1,
              variantName: "512 Go - Gris Titane",
              total: p2.promoPrice || p2.price,
            },
          ],
        },
        payments: {
          create: [
            {
              method: "ORANGE_MONEY",
              amount: totalOrder2,
              status: "PAID",
              transactionRef: "OM-TXN-482019482",
              payerPhone: "+237 6 77 45 89 12",
              verifiedBy: "Fabiano Admin",
              verifiedAt: new Date(),
            },
          ],
        },
        delivery: {
          create: {
            recipientName: createdCustomers[1].fullName,
            recipientPhone: createdCustomers[1].phone,
            city: "Douala",
            district: "Bonapriso",
            fullAddress: "Agence Buca Voyages Akwa - Récupération par client",
            trackingNumber: "BUCA-DLA-8921",
            status: "SHIPPED",
            shippedAt: new Date(),
          },
        },
      },
    });
    console.log(`✅ Commande test expédiée créée : ${o2.orderNumber}`);
  }

  // Sample order 3: En attente (Tecno Camon 30 Pro)
  const p4 = await prisma.product.findUnique({ where: { slug: "tecno-camon-30-pro-5g" } });
  if (p4) {
    const o3 = await prisma.order.create({
      data: {
        orderNumber: "FAB-241115-1003",
        customerId: createdCustomers[2].id,
        subtotal: p4.promoPrice || p4.price,
        shippingFee: 3000,
        discount: 0,
        totalAmount: (p4.promoPrice || p4.price) + 3000,
        status: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod: "MOMO",
        deliveryType: "REGIONAL_SHIPPING",
        notes: "Attente confirmation paiement MoMo.",
        items: {
          create: [
            {
              productId: p4.id,
              productName: p4.name,
              productPrice: p4.promoPrice || p4.price,
              quantity: 1,
              variantName: "256 Go - Noir Argenté",
              total: p4.promoPrice || p4.price,
            },
          ],
        },
        delivery: {
          create: {
            recipientName: createdCustomers[2].fullName,
            recipientPhone: createdCustomers[2].phone,
            city: "Bafoussam",
            district: "Djeleng",
            fullAddress: "Carrefour Total",
            status: "PENDING",
          },
        },
      },
    });
    console.log(`✅ Commande test en attente créée : ${o3.orderNumber}`);
  }

  // 12. Avis clients réalistes
  if (p1) {
    await prisma.review.create({
      data: {
        productId: p1.id,
        authorName: "Arsène M.",
        rating: 5,
        comment: "iPhone 15 Pro Max reçu sous blister scellé avec facture en règle. Équipe très réactive sur WhatsApp. Je recommande Fabiano Telecom Avenue Kennedy les yeux fermés !",
        isVerifiedBuyer: true,
      },
    });
  }
  if (p2) {
    await prisma.review.create({
      data: {
        productId: p2.id,
        authorName: "Brice T.",
        rating: 5,
        comment: "Galaxy S24 Ultra incroyable. Expédié depuis Yaoundé jusqu'à Douala le lendemain via Buca Voyages. Emballage soigné avec scotch de sécurité.",
        isVerifiedBuyer: true,
      },
    });
  }

  // 13. Notifications initiales pour l'admin
  await prisma.notification.createMany({
    data: [
      {
        title: "Nouvelle commande reçue !",
        message: "Commande #FAB-241115-1003 reçue de Bafoussam (208 000 FCFA).",
        type: "NEW_ORDER",
        link: "/admin/commandes",
      },
      {
        title: "Alerte stock faible",
        message: "Il ne reste que 3 unités du Tecno Phantom V Fold en boutique.",
        type: "LOW_STOCK",
        link: "/admin/stocks",
      },
      {
        title: "Paiement Orange Money vérifié",
        message: "Paiement de 853 000 FCFA validé pour la commande #FAB-241115-1002.",
        type: "PAYMENT_CONFIRMATION",
        link: "/admin/paiements",
      },
    ],
  });

  console.log("🎉 Seed Fabiano Telecom terminé avec succès !");
}

main()
  .catch((e) => {
    console.error("❌ Erreur pendant le seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
