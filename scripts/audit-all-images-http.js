const { PrismaClient } = require("@prisma/client");
const https = require("https");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

function checkUrl(url) {
  return new Promise((resolve) => {
    try {
      const u = new URL(url);
      const req = https.request(
        u,
        {
          method: "HEAD",
          timeout: 8000,
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0" },
        },
        (res) => {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 400,
            status: res.statusCode,
            contentType: res.headers["content-type"],
          });
        }
      );
      req.on("timeout", () => {
        req.destroy();
        resolve({ ok: false, status: 408 });
      });
      req.on("error", (e) => resolve({ ok: false, status: 500, err: e.message }));
      req.end();
    } catch (e) {
      resolve({ ok: false, status: 400 });
    }
  });
}

async function run() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
      brand: true,
      images: { orderBy: { displayOrder: "asc" } },
    },
    orderBy: { createdAt: "asc" },
  });

  console.log(`Total products: ${products.length}`);
  let totalImages = 0;
  let broken = 0;
  const allImgs = [];

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    for (const img of p.images) {
      totalImages++;
      const res = img.url.startsWith("http")
        ? await checkUrl(img.url)
        : { ok: fs.existsSync(path.join(process.cwd(), "public", img.url)), status: 200 };
      if (!res.ok) broken++;
      allImgs.push({
        idx: i + 1,
        sku: p.sku,
        name: p.name,
        category: p.category?.name,
        isPrimary: img.isPrimary,
        status: res.status,
        ok: res.ok,
        url: img.url,
        alt: img.altText,
      });
    }
  }

  console.log(`Total images: ${totalImages} | Broken: ${broken}`);
  allImgs.forEach((x) => {
    if (!x.ok) {
      console.log(`BROKEN [${x.idx}] ${x.name} (${x.sku}) primary=${x.isPrimary} HTTP=${x.status} -> ${x.url}`);
    }
  });

  await prisma.$disconnect();
}

run();
