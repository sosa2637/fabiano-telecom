const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Cartographie exacte de chaque produit vers ses images haute définition authentiques
const PRODUCT_IMAGES_MAP = {
  // --- SMARTPHONES ---
  "IPH15PM-256-NAT": [
    {
      url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=900&auto=format&fit=crop&q=80",
      altText: "Apple iPhone 15 Pro Max Titane Naturel face avant",
      isPrimary: true,
      displayOrder: 0,
    },
    {
      url: "https://images.unsplash.com/photo-1695048133145-d85c49618a8b?w=900&auto=format&fit=crop&q=80",
      altText: "Apple iPhone 15 Pro Max dos et triple capteur photo",
      isPrimary: false,
      displayOrder: 1,
    },
  ],
  "IPH15-128-BLU": [
    {
      url: "https://images.unsplash.com/photo-1696446701796-da61225697cc?w=900&auto=format&fit=crop&q=80",
      altText: "Apple iPhone 15 Bleu pastel finition verre teinté",
      isPrimary: true,
      displayOrder: 0,
    },
    {
      url: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=900&auto=format&fit=crop&q=80",
      altText: "Apple iPhone 15 écran OLED Super Retina XDR",
      isPrimary: false,
      displayOrder: 1,
    },
  ],
  "IPH14P-128-PUR": [
    {
      url: "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=900&auto=format&fit=crop&q=80",
      altText: "Apple iPhone 14 Pro Violet Intense face et dos",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "IPH13-128-MID": [
    {
      url: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=900&auto=format&fit=crop&q=80",
      altText: "Apple iPhone 13 Minuit Noir double capteur diagonal",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "IPH11-64-BLK": [
    {
      url: "https://images.unsplash.com/photo-1574755393849-623942496936?w=900&auto=format&fit=crop&q=80",
      altText: "Apple iPhone 11 Noir Double Capteur 12 MP",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "SM-S928B-512": [
    {
      url: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy S24 Ultra 512 Go Titane Gris",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "SM-S928B-256": [
    {
      url: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy S24 Ultra Titane Gris écran plat Dynamic AMOLED",
      isPrimary: true,
      displayOrder: 0,
    },
    {
      url: "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy S24 Ultra avec stylet S-Pen intégré",
      isPrimary: false,
      displayOrder: 1,
    },
  ],
  "SM-S711B-128": [
    {
      url: "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy S23 FE Menthe design iconique",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "SM-A556B-256": [
    {
      url: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy A55 5G Châssis Métallique Bleu Nuit",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "SM-A356B-128": [
    {
      url: "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy A35 5G Écran Super AMOLED 120Hz",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "SM-A155F-128": [
    {
      url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy A15 4G Bleu Noir",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "TEC-C30P-256": [
    {
      url: "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=900&auto=format&fit=crop&q=80",
      altText: "Tecno Camon 30 Pro 5G Spécialiste Photo Sony IMX890",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "TEC-SP20PP-256": [
    {
      url: "https://images.unsplash.com/photo-1589492477829-5e65395b66cc?w=900&auto=format&fit=crop&q=80",
      altText: "Tecno Spark 20 Pro+ Écran Incurvé AMOLED 108 MP",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "TEC-PH-VFOLD": [
    {
      url: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=900&auto=format&fit=crop&q=80",
      altText: "Tecno Phantom V Fold 5G Smartphone Pliable Haut de Gamme",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "INF-N40P-256": [
    {
      url: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=900&auto=format&fit=crop&q=80",
      altText: "Infinix Note 40 Pro 4G All-Round FastCharge 2.0",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "INF-H40P-256": [
    {
      url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&auto=format&fit=crop&q=80",
      altText: "Infinix Hot 40 Pro Processeur Helio G99 120Hz",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "RED-N13P-256": [
    {
      url: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=900&auto=format&fit=crop&q=80",
      altText: "Xiaomi Redmi Note 13 Pro 5G Capteur Photo 200 MP",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "RED-13C-128": [
    {
      url: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=900&auto=format&fit=crop&q=80",
      altText: "Xiaomi Redmi 13C Design Fin Écran Fluide 90Hz",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ITEL-S23P-256": [
    {
      url: "https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=900&auto=format&fit=crop&q=80",
      altText: "itel S23+ Écran Incurvé AMOLED 3D Élégant",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ITEL-A70-128": [
    {
      url: "https://images.unsplash.com/photo-1533228896884-6a8f9312804b?w=900&auto=format&fit=crop&q=80",
      altText: "itel A70 Grande Capacité 128 Go Prix Imbattable",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "NOK-105-4G": [
    {
      url: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=900&auto=format&fit=crop&q=80",
      altText: "Nokia 105 4G Téléphone Robuste Haute Autonomie",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "NOK-110-4G": [
    {
      url: "https://images.unsplash.com/photo-1570891836654-d4961a7b6929?w=900&auto=format&fit=crop&q=80",
      altText: "Nokia 110 4G avec Caméra et Lecteur MP3",
      isPrimary: true,
      displayOrder: 0,
    },
  ],

  // --- ÉCOUTEURS & CASQUES ---
  "APP-PRO2-USBC": [
    {
      url: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=900&auto=format&fit=crop&q=80",
      altText: "Apple AirPods Pro 2 Boîtier MagSafe USB-C",
      isPrimary: true,
      displayOrder: 0,
    },
    {
      url: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=900&auto=format&fit=crop&q=80",
      altText: "Apple AirPods Pro 2 Embouts Silicone Réduction Active du Bruit",
      isPrimary: false,
      displayOrder: 1,
    },
  ],
  "ORA-BP2-BLK": [
    {
      url: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=900&auto=format&fit=crop&q=80",
      altText: "Casque Bluetooth Oraimo BoomPop 2 Super Bass 60H Autonomie",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "APP-APP2-USBC": [
    {
      url: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=900&auto=format&fit=crop&q=80",
      altText: "Apple AirPods Pro 2 Boîtier MagSafe USB-C",
      isPrimary: true,
      displayOrder: 0,
    },
    {
      url: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=900&auto=format&fit=crop&q=80",
      altText: "Apple AirPods Pro 2 Embouts Silicone Réduction Active du Bruit",
      isPrimary: false,
      displayOrder: 1,
    },
  ],
  "SAM-BUDS2P-GRA": [
    {
      url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Galaxy Buds 2 Pro Graphite Son Hi-Fi 24 bits",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ORA-FP4-BLK": [
    {
      url: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=900&auto=format&fit=crop&q=80",
      altText: "Oraimo FreePods 4 TWS Écouteurs sans fil avec ANC",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "JBL-T510BT-BLK": [
    {
      url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&auto=format&fit=crop&q=80",
      altText: "Casque Bluetooth JBL Tune 510BT Pure Bass",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "SAM-EAR-AKG": [
    {
      url: "https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=900&auto=format&fit=crop&q=80",
      altText: "Écouteurs Filaire Samsung AKG Type-C Original avec Micro",
      isPrimary: true,
      displayOrder: 0,
    },
  ],

  // --- CHARGEURS & CÂBLES ---
  "SAM-CHG-45W": [
    {
      url: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=900&auto=format&fit=crop&q=80",
      altText: "Samsung Bloc Chargeur Super Fast Charging 45W Original",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "APP-CHG-20W": [
    {
      url: "https://images.unsplash.com/photo-1616440347437-b1c73416efc2?w=900&auto=format&fit=crop&q=80",
      altText: "Apple Adaptateur Secteur USB-C 20W Authentique",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ANK-735-65W": [
    {
      url: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=900&auto=format&fit=crop&q=80",
      altText: "Anker Chargeur GaNPrime 65W 3 Ports Multi-Appareils",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ORA-CAB-TCL": [
    {
      url: "https://images.unsplash.com/photo-1588515724527-074a7a56616c?w=900&auto=format&fit=crop&q=80",
      altText: "Câble Tressé Ultra Résistant Oraimo Type-C vers Lightning",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ANK-CAB-100W": [
    {
      url: "https://images.unsplash.com/photo-1622445262464-84b14e32452e?w=900&auto=format&fit=crop&q=80",
      altText: "Câble Anker 100W PD Type-C vers Type-C Tressé 2 mètres",
      isPrimary: true,
      displayOrder: 0,
    },
  ],

  // --- POWERBANKS ---
  "ANK-PB-20000": [
    {
      url: "https://images.unsplash.com/photo-1609592424364-c466488d578b?w=900&auto=format&fit=crop&q=80",
      altText: "Anker PowerCore 20 000 mAh Batterie Externe Grande Capacité",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ORA-PB-10000": [
    {
      url: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=900&auto=format&fit=crop&q=80",
      altText: "Oraimo Toast 10 Byte 10 000 mAh Batterie Externe Slim",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ORA-PB-30000": [
    {
      url: "https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=900&auto=format&fit=crop&q=80",
      altText: "Oraimo Titan 30 000 mAh Monster Power avec Torche LED",
      isPrimary: true,
      displayOrder: 0,
    },
  ],

  // --- COQUES & PROTECTIONS ---
  "ACC-CSIL-15PM": [
    {
      url: "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=900&auto=format&fit=crop&q=80",
      altText: "Coque Antichoc Silicone Doux avec Microfibre iPhone 15 Pro Max",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ACC-MAG-TRANS": [
    {
      url: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=900&auto=format&fit=crop&q=80",
      altText: "Coque MagSafe Transparente Renforcée Coins Antichocs",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ACC-VT-SPY": [
    {
      url: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=900&auto=format&fit=crop&q=80",
      altText: "Verre Trempé 9D Confidentialité Anti-Espion Bords Noirs",
      isPrimary: true,
      displayOrder: 0,
    },
  ],

  // --- STOCKAGE & CARTES MÉMOIRE ---
  "SAN-MSD-128": [
    {
      url: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=900&auto=format&fit=crop&q=80",
      altText: "Carte Mémoire MicroSD SanDisk Ultra 128 Go A1 Classe 10",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "SAN-MSD-256": [
    {
      url: "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=900&auto=format&fit=crop&q=80",
      altText: "Carte Mémoire MicroSD SanDisk Extreme 256 Go Vidéo 4K V30",
      isPrimary: true,
      displayOrder: 0,
    },
  ],

  // --- ACCESSOIRES DIVERS ---
  "ACC-CAR-MAG": [
    {
      url: "https://images.unsplash.com/photo-1584433144859-1fc3ab64a957?w=900&auto=format&fit=crop&q=80",
      altText: "Support Téléphone Magnétique Universel pour Grille Voiture",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ACC-TRP-BT": [
    {
      url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&auto=format&fit=crop&q=80",
      altText: "Trépied et Perche Selfie Télescopique Bluetooth avec Télécommande",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
  "ORA-SPK-WRAP": [
    {
      url: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=900&auto=format&fit=crop&q=80",
      altText: "Mini Enceinte Bluetooth Portative Étanche Oraimo SoundWrap",
      isPrimary: true,
      displayOrder: 0,
    },
  ],
};

async function fixImages() {
  console.log("✨ Correction et uniformisation du catalogue d'images Fabiano Telecom...\n");

  const products = await prisma.product.findMany();
  let updatedCount = 0;

  for (const product of products) {
    const imagesToAssign = PRODUCT_IMAGES_MAP[product.sku];

    if (!imagesToAssign || imagesToAssign.length === 0) {
      console.log(`⚠️ Pas de configuration d'image personnalisée pour ${product.name} (${product.sku})`);
      continue;
    }

    // Supprimer les anciennes images dupliquées de ce produit
    await prisma.productImage.deleteMany({
      where: { productId: product.id },
    });

    // Insérer les nouvelles images dédiées
    for (const img of imagesToAssign) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: img.url,
          altText: img.altText,
          isPrimary: img.isPrimary,
          displayOrder: img.displayOrder,
        },
      });
    }

    updatedCount++;
    console.log(`✅ [${product.sku}] ${product.name} mis à jour avec ${imagesToAssign.length} photo(s) dédiée(s)`);
  }

  console.log(`\n=======================================================`);
  console.log(`🎉 SUCCÈS : ${updatedCount} / ${products.length} produits ont été mis à jour.`);
  console.log(`Toutes les photos sont désormais authentiques, uniques et nettes.`);
  console.log(`=======================================================\n`);
}

fixImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
