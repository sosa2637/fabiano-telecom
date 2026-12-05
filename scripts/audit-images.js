const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function audit() {
  const products = await prisma.product.findMany({
    include: { images: true, category: true, brand: true },
    orderBy: { createdAt: "asc" },
  });

  console.log(`Total de produits analysés : ${products.length}\n`);

  const urlUsage = new Map();
  const productsWithoutImages = [];
  const productsWithBadImages = [];

  for (const p of products) {
    if (!p.images || p.images.length === 0) {
      productsWithoutImages.push(p);
      continue;
    }

    p.images.forEach((img) => {
      if (!urlUsage.has(img.url)) {
        urlUsage.set(img.url, []);
      }
      urlUsage.get(img.url).push({
        name: p.name,
        sku: p.sku,
        category: p.category.name,
      });
    });
  }

  console.log(`Produits sans image : ${productsWithoutImages.length}`);
  console.log(`Nombre total d'URLs d'images distinctes : ${urlUsage.size}\n`);

  console.log("--- Images dupliquées sur plusieurs produits distincts ---");
  let duplicateCount = 0;
  for (const [url, usages] of urlUsage.entries()) {
    if (usages.length > 1) {
      duplicateCount++;
      console.log(`\nURL réutilisée ${usages.length} fois :`);
      console.log(`  ${url.substring(0, 90)}...`);
      usages.forEach((u) => console.log(`  - [${u.category}] ${u.name} (${u.sku})`));
    }
  }

  console.log(`\nTotal d'URLs dupliquées : ${duplicateCount}`);
}

audit()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
