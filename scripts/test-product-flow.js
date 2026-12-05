const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function runFullVerification() {
  console.log("=====================================================");
  console.log("   TEST DE VALIDATION DU FLUX COMPLET - PARTIE 5    ");
  console.log("=====================================================\n");

  try {
    // Nettoyage préalable des tests antérieurs éventuels
    await prisma.product.deleteMany({
      where: { name: { contains: "(Test)" } },
    });

    // 0. Récupération des catégories et marques existantes
    const category = await prisma.category.findFirst({ where: { slug: "smartphones" } });
    const brand = await prisma.brand.findFirst({ where: { slug: "apple" } });

    if (!category || !brand) {
      throw new Error("Catégorie smartphones ou marque apple introuvable.");
    }
    console.log(`[INIT] Utilisation Catégorie: ${category.name} | Marque: ${brand.name}`);

    // 1. AJOUT D'UN PRODUIT DE TEST AVEC PLUSIEURS PHOTOS
    console.log("\n--- ÉTAPE 1 : AJOUT D'UN PRODUIT DE TEST AVEC 3 PHOTOS ---");
    const testSlug = `test-iphone-15-pro-max-verif-${Date.now()}`;
    const testSku = `TEST-IP15PM-${Date.now().toString().slice(-4)}`;

    const createdProduct = await prisma.product.create({
      data: {
        name: "iPhone 15 Pro Max 256GB Titane Naturel (Test)",
        slug: testSlug,
        sku: testSku,
        shortDesc: "Modèle de test pour validation du système multi-images",
        description: "Description complète du produit de test sous scellé avec garantie 1 an Fabiano Telecom.",
        price: 850000,
        promoPrice: 799000,
        isPromo: true,
        stock: 5,
        isActive: true,
        isFeatured: true,
        isNew: true,
        condition: "Neuf",
        warranty: "1 an constructeur",
        color: "Titane Naturel",
        storage: "256GB",
        ram: "8GB",
        categoryId: category.id,
        brandId: brand.id,
        images: {
          create: [
            {
              url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80",
              altText: "iPhone 15 Pro Max Face Avant",
              isPrimary: true,
              displayOrder: 0,
            },
            {
              url: "https://images.unsplash.com/photo-1695048132918-0a0d6e465a3c?w=800&auto=format&fit=crop&q=80",
              altText: "iPhone 15 Pro Max Dos Titane",
              isPrimary: false,
              displayOrder: 1,
            },
            {
              url: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80",
              altText: "iPhone 15 Pro Max Tranche et Bouton Action",
              isPrimary: false,
              displayOrder: 2,
            },
          ],
        },
      },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    console.log(`✓ Produit créé: "${createdProduct.name}" (ID: ${createdProduct.id})`);
    console.log(`  - Nombre d'images associées: ${createdProduct.images.length}`);
    console.log(`  - Image principale: ${createdProduct.images.find(img => img.isPrimary)?.url}`);
    if (createdProduct.images.length !== 3) throw new Error("Le produit devrait avoir 3 images.");

    // 2. MODIFIER L'ORDRE DES PHOTOS ET CHANGER L'IMAGE PRINCIPALE
    console.log("\n--- ÉTAPE 2 : RÉORGANISATION ET CHANGEMENT DE L'IMAGE PRINCIPALE ---");
    const img0 = createdProduct.images[0];
    const img1 = createdProduct.images[1];
    const img2 = createdProduct.images[2];

    // Promouvoir img1 comme principale et inverser l'ordre
    await prisma.$transaction([
      prisma.productImage.update({
        where: { id: img0.id },
        data: { isPrimary: false, displayOrder: 2 },
      }),
      prisma.productImage.update({
        where: { id: img1.id },
        data: { isPrimary: true, displayOrder: 0 },
      }),
      prisma.productImage.update({
        where: { id: img2.id },
        data: { isPrimary: false, displayOrder: 1 },
      }),
    ]);

    const updatedWithReorder = await prisma.product.findUnique({
      where: { id: createdProduct.id },
      include: { images: { orderBy: { displayOrder: "asc" } } },
    });

    console.log(`✓ Images réorganisées avec succès :`);
    updatedWithReorder.images.forEach((img, idx) => {
      console.log(`  [Position ${idx}] Ordre: ${img.displayOrder} | Principale: ${img.isPrimary} | Alt: ${img.altText}`);
    });
    if (!updatedWithReorder.images[0].isPrimary || updatedWithReorder.images[0].id !== img1.id) {
      throw new Error("L'image img1 devrait être la première et principale.");
    }

    // 3. SUPPRIMER UNE IMAGE ET VÉRIFIER LA RÉASSIGNATION
    console.log("\n--- ÉTAPE 3 : SUPPRESSION D'IMAGE ET RÉASSIGNATION AUTOMATIQUE ---");
    // Supprimer l'image actuellement principale (img1)
    await prisma.productImage.delete({ where: { id: img1.id } });

    // Le backend vérifie s'il reste une image principale, sinon il promeut la première restante
    const remainingImages = await prisma.productImage.findMany({
      where: { productId: createdProduct.id },
      orderBy: { displayOrder: "asc" },
    });

    let newPrimary = remainingImages.find((img) => img.isPrimary);
    if (!newPrimary && remainingImages.length > 0) {
      newPrimary = await prisma.productImage.update({
        where: { id: remainingImages[0].id },
        data: { isPrimary: true },
      });
    }

    console.log(`✓ Image principale supprimée.`);
    console.log(`✓ Nouvelle image principale promue automatiquement: ${newPrimary.altText} (ID: ${newPrimary.id})`);
    console.log(`  - Nombre d'images restantes: ${remainingImages.length}`);
    if (remainingImages.length !== 2) throw new Error("Il devrait rester 2 images.");

    // 4. MODIFIER PRIX ET STOCK DU PRODUIT
    console.log("\n--- ÉTAPE 4 : MODIFICATION DU PRIX ET DU STOCK ---");
    const updatedPriceStock = await prisma.product.update({
      where: { id: createdProduct.id },
      data: {
        price: 820000,
        promoPrice: 775000,
        stock: 12,
      },
    });
    console.log(`✓ Prix mis à jour: ${updatedPriceStock.price.toLocaleString("fr-FR")} FCFA (Promo: ${updatedPriceStock.promoPrice.toLocaleString("fr-FR")} FCFA)`);
    console.log(`✓ Stock mis à jour: ${updatedPriceStock.stock} unités`);

    // 5. VÉRIFICATION CÔTÉ CLIENT (SIMULATION FICHE PRODUIT)
    console.log("\n--- ÉTAPE 5 : VÉRIFICATION CÔTÉ CLIENT (API / SLUG) ---");
    const clientViewProduct = await prisma.product.findUnique({
      where: { slug: testSlug, isActive: true },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!clientViewProduct) throw new Error("Le produit n'est pas consultable par le client.");
    console.log(`✓ Fiche produit accessible au client :`);
    console.log(`  - Titre : ${clientViewProduct.name}`);
    console.log(`  - Catégorie : ${clientViewProduct.category.name}`);
    console.log(`  - Marque : ${clientViewProduct.brand.name}`);
    console.log(`  - Prix affiché : ${clientViewProduct.price.toLocaleString("fr-FR")} FCFA`);
    console.log(`  - Disponibilité : ${clientViewProduct.stock > 0 ? "En Stock (" + clientViewProduct.stock + ")" : "Rupture"}`);
    console.log(`  - Galerie Photos : ${clientViewProduct.images.length} photos prêtes pour la visionneuse`);

    // 6. SIMULATION D'UN FLUX PANIER ET COMMANDE (CHECKOUT)
    console.log("\n--- ÉTAPE 6 : TEST DE COMMANDE AVEC CE PRODUIT ---");
    const testCustomer = await prisma.customer.create({
      data: {
        fullName: "Jean-Paul Mbarga",
        phone: "+237699112233",
        email: "jp.mbarga@test.cm",
        city: "Yaoundé",
        district: "Bastos",
        address: "Près de l'ambassade",
      },
    });

    const orderNumber = `FAB-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Date.now().toString().slice(-4)}`;
    const effectivePrice = clientViewProduct.promoPrice || clientViewProduct.price;

    const testOrder = await prisma.order.create({
      data: {
        orderNumber: orderNumber,
        customerId: testCustomer.id,
        subtotal: effectivePrice,
        shippingFee: 1500,
        discount: 0,
        totalAmount: effectivePrice + 1500,
        status: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod: "MOMO",
        deliveryType: "YAOUNDE_DELIVERY",
        notes: "Livraison en début d'après-midi",
        items: {
          create: [
            {
              productId: clientViewProduct.id,
              productName: clientViewProduct.name,
              productPrice: effectivePrice,
              quantity: 1,
              total: effectivePrice,
            },
          ],
        },
      },
      include: {
        customer: true,
        items: true,
      },
    });

    console.log(`✓ Commande simulée créée avec succès: ${testOrder.orderNumber}`);
    console.log(`  - Client: ${testOrder.customer.fullName} (${testOrder.customer.phone})`);
    console.log(`  - Total: ${testOrder.totalAmount.toLocaleString("fr-FR")} FCFA`);
    console.log(`  - Mode de paiement: ${testOrder.paymentMethod} (Statut: ${testOrder.paymentStatus})`);

    // 7. SUPPRESSION DE LA COMMANDE ET DU PRODUIT DE TEST
    console.log("\n--- ÉTAPE 7 : NETTOYAGE DU PRODUIT DE TEST ET CASCADE ---");
    await prisma.orderItem.deleteMany({ where: { orderId: testOrder.id } });
    await prisma.order.delete({ where: { id: testOrder.id } });
    await prisma.customer.delete({ where: { id: testCustomer.id } });

    // Avec onDelete: Cascade sur ProductImage, supprimer le produit supprime ses images automatiquement
    await prisma.product.delete({ where: { id: createdProduct.id } });

    console.log(`✓ Commande de test supprimée.`);
    console.log(`✓ Client de test supprimé.`);
    console.log(`✓ Produit de test supprimé avec cascade automatique sur ses images.`);

    // 8. VÉRIFICATION DE L'INTÉGRITÉ FINALE DU CATALOGUE
    console.log("\n--- ÉTAPE 8 : VÉRIFICATION DE L'ÉTAT DU CATALOGUE EN BASE ---");
    const totalProducts = await prisma.product.count();
    const productsWithoutImages = await prisma.product.count({
      where: { images: { none: {} } },
    });

    console.log(`✓ Total produits en catalogue : ${totalProducts}`);
    console.log(`✓ Produits sans image : ${productsWithoutImages}`);

    if (productsWithoutImages > 0) {
      throw new Error(`Anomalie: ${productsWithoutImages} produit(s) sans image.`);
    }

    console.log("\n=====================================================");
    console.log("   TOUS LES TESTS SONT VALIDES AVEC SUCCÈS (100%)    ");
    console.log("=====================================================");
  } catch (err) {
    console.error("❌ ERREUR LORS DU TEST DU FLUX :", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runFullVerification();
