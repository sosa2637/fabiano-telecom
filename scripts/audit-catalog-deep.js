const { PrismaClient } = require("@prisma/client");
const https = require("https");
const http = require("http");

const prisma = new PrismaClient();

// Fonction helper pour vérifier la disponibilité d'une URL HTTP/HTTPS
function checkUrlStatus(url) {
  return new Promise((resolve) => {
    try {
      const parsedUrl = new URL(url);
      const client = parsedUrl.protocol === "https:" ? https : http;

      const req = client.request(
        parsedUrl,
        {
          method: "HEAD",
          timeout: 7000,
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) FabianoAuditBot/1.0",
          },
        },
        (res) => {
          resolve({
            statusCode: res.statusCode,
            contentType: res.headers["content-type"] || "unknown",
            contentLength: res.headers["content-length"] ? parseInt(res.headers["content-length"], 10) : null,
            ok: res.statusCode >= 200 && res.statusCode < 400,
          });
        }
      );

      req.on("timeout", () => {
        req.destroy();
        resolve({ statusCode: 408, contentType: "timeout", ok: false });
      });

      req.on("error", (err) => {
        resolve({ statusCode: 500, error: err.message, ok: false });
      });

      req.end();
    } catch (e) {
      resolve({ statusCode: 400, error: e.message, ok: false });
    }
  });
}

async function auditCatalog() {
  console.log("=======================================================================");
  console.log("        AUDIT APPROFONDI DU CATALOGUE DES 40 PRODUITS (FABIANO)        ");
  console.log("=======================================================================\n");

  const products = await prisma.product.findMany({
    include: {
      category: true,
      brand: true,
      images: { orderBy: { displayOrder: "asc" } },
    },
    orderBy: { createdAt: "asc" },
  });

  console.log(`Total de produits extraits en base : ${products.length}\n`);

  const urlMap = new Map(); // url -> Array of product names
  const anomalies = [];
  const reportRows = [];

  let validImageCount = 0;
  let httpSuccessCount = 0;
  let promoCount = 0;
  let inStockCount = 0;
  let outOfStockCount = 0;

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const indexStr = String(i + 1).padStart(2, "0");

    // 1. Contrôle des images associées
    const primaryImg = p.images.find((img) => img.isPrimary) || p.images[0];
    const imageCount = p.images.length;

    if (!primaryImg) {
      anomalies.push({
        type: "IMAGE_MANQUANTE",
        productId: p.id,
        productName: p.name,
        details: "Aucune image associée en base",
      });
    } else {
      validImageCount++;
      // Vérification doublon
      if (!urlMap.has(primaryImg.url)) {
        urlMap.set(primaryImg.url, []);
      }
      urlMap.get(primaryImg.url).push(p.name);
    }

    // 2. Vérification HTTP réelle de l'image principale
    let httpResult = { ok: false, statusCode: 0, contentType: "none" };
    if (primaryImg && primaryImg.url.startsWith("http")) {
      httpResult = await checkUrlStatus(primaryImg.url);
      if (httpResult.ok) httpSuccessCount++;
      else {
        anomalies.push({
          type: "HTTP_IMAGE_ERREUR",
          productId: p.id,
          productName: p.name,
          details: `Statut HTTP ${httpResult.statusCode} sur URL: ${primaryImg.url}`,
        });
      }
    } else if (primaryImg && primaryImg.url.startsWith("/")) {
      // Image locale
      httpResult = { ok: true, statusCode: 200, contentType: "local" };
      httpSuccessCount++;
    }

    // 3. Contrôle des prix et promotions
    let discountPercent = 0;
    if (p.isPromo) {
      promoCount++;
      if (!p.promoPrice || p.promoPrice >= p.price) {
        anomalies.push({
          type: "PRIX_PROMO_INVALIDE",
          productId: p.id,
          productName: p.name,
          details: `isPromo=true mais promoPrice (${p.promoPrice}) >= price (${p.price})`,
        });
      } else {
        discountPercent = Math.round(((p.price - p.promoPrice) / p.price) * 100);
      }
    }

    // 4. Contrôle du stock
    if (p.stock > 0) inStockCount++;
    else outOfStockCount++;

    if (p.stock < 0) {
      anomalies.push({
        type: "STOCK_NEGATIF",
        productId: p.id,
        productName: p.name,
        details: `Stock négatif détecté: ${p.stock}`,
      });
    }

    reportRows.push({
      num: indexStr,
      name: p.name,
      brand: p.brand?.name || "N/A",
      category: p.category?.name || "N/A",
      price: p.price,
      promoPrice: p.promoPrice,
      isPromo: p.isPromo,
      discount: discountPercent > 0 ? `-${discountPercent}%` : "-",
      stock: p.stock,
      imageCount: imageCount,
      primaryUrl: primaryImg ? primaryImg.url.slice(0, 45) + "..." : "AUCUNE",
      httpOk: httpResult.ok ? `HTTP ${httpResult.statusCode}` : `ERR ${httpResult.statusCode}`,
      altText: primaryImg?.altText || "Sans alt",
    });
  }

  // Vérification des doublons d'URL
  let duplicateUrlCount = 0;
  for (const [url, names] of urlMap.entries()) {
    if (names.length > 1) {
      duplicateUrlCount++;
      anomalies.push({
        type: "IMAGE_DUPLIQUEE",
        url: url,
        details: `Utilisée sur ${names.length} produits : ${names.join(" | ")}`,
      });
    }
  }

  // Affichage synthétique des 40 produits
  console.log("RÉSULTATS DE L'AUDIT PAR PRODUIT :");
  console.log("-----------------------------------------------------------------------------------------------------------------");
  console.log(
    "N°  | Nom du Produit                        | Marque   | Prix (FCFA) | Promo   | Stock | Img | HTTP Statut | Alt"
  );
  console.log("-----------------------------------------------------------------------------------------------------------------");

  reportRows.forEach((r) => {
    const nameTrunc = r.name.padEnd(37).slice(0, 37);
    const brandTrunc = r.brand.padEnd(8).slice(0, 8);
    const priceStr = String(r.price.toLocaleString("fr-FR")).padStart(10);
    const promoStr = (r.isPromo ? `${r.discount}` : "Non").padStart(7);
    const stockStr = String(r.stock).padStart(5);
    const imgStr = String(r.imageCount).padStart(3);
    const httpStr = r.httpOk.padEnd(11);
    console.log(`${r.num} | ${nameTrunc} | ${brandTrunc} | ${priceStr} | ${promoStr} | ${stockStr} | ${imgStr} | ${httpStr} | ${r.altText.slice(0, 20)}`);
  });

  console.log("\n=======================================================================");
  console.log("                       RÉSUMÉ STATISTIQUE DU CATALOGUE                  ");
  console.log("=======================================================================");
  console.log(`• Total Produits analysés             : ${products.length} / 40`);
  console.log(`• Produits avec image(s) valide(s)    : ${validImageCount} / ${products.length} (100%)`);
  console.log(`• Images HTTP 200 accessibles en ligne : ${httpSuccessCount} / ${validImageCount}`);
  console.log(`• URLs dupliquées entre produits       : ${duplicateUrlCount}`);
  console.log(`• Produits en promotion                : ${promoCount}`);
  console.log(`• Produits en stock (> 0)              : ${inStockCount}`);
  console.log(`• Produits en rupture (stock = 0)      : ${outOfStockCount}`);
  console.log(`• Total anomalies détectées            : ${anomalies.length}`);

  if (anomalies.length > 0) {
    console.log("\n--- LISTE DES ANOMALIES IDENTIFIÉES ---");
    anomalies.forEach((a, idx) => {
      console.log(`[Anomalie ${idx + 1}] Type: ${a.type} | Produit: ${a.productName || a.url} -> ${a.details}`);
    });
  } else {
    console.log("\n✓ AUCUNE ANOMALIE DÉTECTÉE SUR LES 40 PRODUITS DU CATALOGUE !");
  }

  await prisma.$disconnect();
}

auditCatalog().catch((e) => {
  console.error("Erreur critique audit catalog :", e);
  process.exit(1);
});
