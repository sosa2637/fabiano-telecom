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

  console.log("Initialisation des catégories et marques Fabiano Telecom...");
  console.log("Aucun produit, prix, stock, client ou commande ne sera créé.");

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

  console.log(`Terminé : ${categoryCount} catégories et ${brandCount} marques disponibles.`);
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
