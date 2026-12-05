const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function cleanDemoData() {
  const args = process.argv.slice(2);
  const wipeProducts = args.includes("--all") || args.includes("--with-products");

  console.log("🧹 Démarrage du nettoyage des données de démonstration Fabiano Telecom...");

  try {
    // 1. Suppression des commandes et flux associés
    console.log("-> Suppression des paiements de test...");
    await prisma.payment.deleteMany({});

    console.log("-> Suppression des livraisons de test...");
    await prisma.delivery.deleteMany({});

    console.log("-> Suppression des articles de commande...");
    await prisma.orderItem.deleteMany({});

    console.log("-> Suppression des commandes de test...");
    await prisma.order.deleteMany({});

    console.log("-> Suppression des clients de test...");
    await prisma.customer.deleteMany({});

    console.log("-> Suppression des avis clients de test...");
    await prisma.review.deleteMany({});

    console.log("-> Suppression des mouvements de stock de test...");
    await prisma.stockMovement.deleteMany({});

    console.log("-> Suppression des logs d'audit temporaires...");
    await prisma.adminLog.deleteMany({});

    if (wipeProducts) {
      console.log("-> Suppression des images produits...");
      await prisma.productImage.deleteMany({});

      console.log("-> Suppression des variantes produits...");
      await prisma.productVariant.deleteMany({});

      console.log("-> Suppression des enregistrements de stock...");
      await prisma.stock.deleteMany({});

      console.log("-> Suppression du catalogue de produits de test...");
      await prisma.product.deleteMany({});
      console.log("✅ Catalogue de produits vidé pour importation de vos vrais articles.");
    } else {
      console.log("ℹ️  Les produits de test ont été conservés (utilisez --with-products pour les vider).");
    }

    console.log("\n=======================================================");
    console.log("✅ NETTOYAGE RÉUSSI AVEC SUCCÈS !");
    console.log("Les configurations essentielles restent intactes :");
    console.log("- Rôles administrateur");
    console.log("- Catégories et Marques");
    console.log("- Zones de livraison des 10 régions du Cameroun");
    console.log("- Agences de voyage (Buca, Touristique Express, Finexs...)");
    console.log("- Paramètres de la boutique Avenue Kennedy");
    console.log("=======================================================\n");
  } catch (error) {
    console.error("❌ Erreur lors du nettoyage :", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

cleanDemoData();
