import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();
    const { csvContent } = body;

    if (!csvContent || typeof csvContent !== "string") {
      return NextResponse.json(
        { error: "Contenu CSV manquant ou format invalide." },
        { status: 400 }
      );
    }

    const lines = csvContent
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .split("\n")
      .filter((l) => l.trim().length > 0);

    if (lines.length < 2) {
      return NextResponse.json(
        { error: "Le fichier CSV doit contenir au moins une ligne d'en-tête et une ligne de données." },
        { status: 400 }
      );
    }

    // Détecter le séparateur (; ou ,)
    const headerLine = lines[0];
    const separator = headerLine.includes(";") ? ";" : ",";
    const parseRow = (line: string) => {
      // Nettoyage des guillemets
      return line.split(separator).map((col) => col.trim().replace(/^["']|["']$/g, ""));
    };

    const headers = parseRow(headerLine).map((h) => h.toLowerCase());

    const nameIdx = headers.findIndex((h) => h.includes("nom"));
    const priceIdx = headers.findIndex((h) => h.includes("prix") && !h.includes("promo"));
    const promoIdx = headers.findIndex((h) => h.includes("promo"));
    const stockIdx = headers.findIndex((h) => h.includes("stock"));
    const catIdx = headers.findIndex((h) => h.includes("cat"));
    const brandIdx = headers.findIndex((h) => h.includes("marque"));
    const skuIdx = headers.findIndex((h) => h.includes("sku") || h.includes("réf"));
    const condIdx = headers.findIndex((h) => h.includes("état") || h.includes("condition"));

    if (nameIdx === -1 || priceIdx === -1) {
      return NextResponse.json(
        { error: "Le CSV doit obligatoirement comporter les colonnes 'Nom' et 'Prix'." },
        { status: 400 }
      );
    }

    let importedCount = 0;
    const errors: string[] = [];

    // Récupérer les catégories et marques existantes
    const [allCategories, allBrands] = await Promise.all([
      prisma.category.findMany(),
      prisma.brand.findMany(),
    ]);

    const defaultCategory =
      allCategories.find((c) => c.slug === "smartphones") || allCategories[0];
    const defaultBrand = allBrands[0];

    for (let i = 1; i < lines.length; i++) {
      try {
        const row = parseRow(lines[i]);
        const name = row[nameIdx];
        const priceRaw = row[priceIdx]?.replace(/\s/g, "").replace(",", ".");
        const price = parseFloat(priceRaw);

        if (!name || isNaN(price)) {
          errors.push(`Ligne ${i + 1} ignorée : Nom ou prix invalide.`);
          continue;
        }

        const promoPriceRaw = promoIdx !== -1 ? row[promoIdx]?.replace(/\s/g, "").replace(",", ".") : null;
        const promoPrice = promoPriceRaw && !isNaN(parseFloat(promoPriceRaw)) ? parseFloat(promoPriceRaw) : null;
        const stockRaw = stockIdx !== -1 ? parseInt(row[stockIdx], 10) : 5;
        const stock = isNaN(stockRaw) ? 5 : stockRaw;

        // Trouver ou créer la catégorie
        let categoryId = defaultCategory?.id;
        if (catIdx !== -1 && row[catIdx]) {
          const catName = row[catIdx].trim();
          let cat = allCategories.find((c) => c.name.toLowerCase() === catName.toLowerCase());
          if (!cat) {
            cat = await prisma.category.create({
              data: {
                name: catName,
                slug: slugify(catName),
                description: `Catégorie ${catName}`,
              },
            });
            allCategories.push(cat);
          }
          categoryId = cat.id;
        }

        // Trouver ou créer la marque
        let brandId = defaultBrand?.id;
        if (brandIdx !== -1 && row[brandIdx]) {
          const brandName = row[brandIdx].trim();
          let b = allBrands.find((br) => br.name.toLowerCase() === brandName.toLowerCase());
          if (!b) {
            b = await prisma.brand.create({
              data: {
                name: brandName,
                slug: slugify(brandName),
              },
            });
            allBrands.push(b);
          }
          brandId = b.id;
        }

        const sku =
          skuIdx !== -1 && row[skuIdx]
            ? row[skuIdx].trim()
            : "FAB-" + Math.floor(10000 + Math.random() * 90000);

        const condition = condIdx !== -1 && row[condIdx] ? row[condIdx].trim() : "Neuf";
        const slug = slugify(name) + "-" + Math.floor(100 + Math.random() * 900);

        await prisma.product.create({
          data: {
            name,
            slug,
            sku,
            price,
            promoPrice,
            isPromo: Boolean(promoPrice && promoPrice < price),
            stock,
            categoryId: categoryId!,
            brandId: brandId!,
            condition,
            description: name,
            stocks: {
              create: {
                quantity: stock,
                alertThreshold: 3,
              },
            },
          },
        });

        importedCount++;
      } catch (err: any) {
        errors.push(`Erreur ligne ${i + 1} : ${err.message}`);
      }
    }

    await logAdminAction(
      admin.userId,
      "IMPORT_PRODUCTS_CSV",
      "Product",
      null,
      `Importation réussie de ${importedCount} produits depuis un fichier CSV`
    );

    return NextResponse.json({
      success: true,
      importedCount,
      errors,
    });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    console.error("Import products CSV error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'importation du catalogue CSV." },
      { status: 500 }
    );
  }
}
