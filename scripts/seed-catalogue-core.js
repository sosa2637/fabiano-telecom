const { PrismaClient } = require("@prisma/client");
const catalogue = require("../data/catalogue-reference-marche-cameroun.json");

const prisma = new PrismaClient();

async function main() {
  const categories = Array.isArray(catalogue.categories) ? catalogue.categories : [];
  const brandsBySlug = new Map();

  for (const product of catalogue.products || []) {
    const brand = product?.brand;
    if (brand?.name && brand?.slug) brandsBySlug.set(brand.slug, brand);
  }

  console.log("Initialisation des rôles, catégories et marques Fabiano Telecom...");
  console.log("Aucun produit, prix, stock, client ou commande ne sera créé.");

  const roles = [
    { name: "SUPER_ADMIN", description: "Accès total à la gestion de la boutique." },
    { name: "STOCK_MANAGER", description: "Gestion des produits, images et stocks." },
    { name: "SELLER", description: "Gestion des clients et des commandes." },
    { name: "DELIVERY_PERSON", description: "Suivi des livraisons et expéditions." },
  ];
  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }

  for (let index = 0; index < categories.length; index += 1) {
    const category = categories[index];
    if (!category?.name || !category?.slug) continue;

    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, displayOrder: index + 1 },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.universe ? `Univers : ${category.universe}` : null,
        displayOrder: index + 1,
        isFeatured: false,
      },
    });
  }

  for (const brand of brandsBySlug.values()) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name },
      create: {
        name: brand.name,
        slug: brand.slug,
        isPopular: false,
      },
    });
  }

  const [categoryCount, brandCount] = await Promise.all([
    prisma.category.count(),
    prisma.brand.count(),
  ]);

  const roleCount = await prisma.role.count();
  console.log(`Terminé : ${roleCount} rôles, ${categoryCount} catégories et ${brandCount} marques disponibles.`);
  console.log("Les prix et stocks réels restent à saisir dans l'administration.");
}

main()
  .catch((error) => {
    console.error("Erreur initialisation catalogue :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
