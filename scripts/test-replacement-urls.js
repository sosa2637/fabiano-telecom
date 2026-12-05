const { PrismaClient } = require("@prisma/client");
const https = require("https");

const prisma = new PrismaClient();

function checkUrl(url) {
  return new Promise((resolve) => {
    try {
      const u = new URL(url);
      const req = https.request(
        u,
        {
          method: "HEAD",
          timeout: 6000,
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36" },
        },
        (res) => {
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 400, status: res.statusCode });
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

// Candidates for replacement
const candidates = {
  // iPhone 15 Pro Max replacement
  iphone15promax: [
    "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1530319067432-f2a729c03db5?w=900&auto=format&fit=crop&q=80",
  ],
  // itel A70 (entry smartphone)
  itelA70: [
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=900&auto=format&fit=crop&q=80",
  ],
  // Anker PowerCore
  ankerPowerBank: [
    "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=900&auto=format&fit=crop&q=80",
  ],
  // Verre trempe screen protector
  screenProtector: [
    "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=900&auto=format&fit=crop&q=80",
  ],
  // Cable 100W PD
  cable100W: [
    "https://images.unsplash.com/photo-1588515724527-074a7a56616c?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=900&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1563770660941-20978e870e26?w=900&auto=format&fit=crop&q=80",
  ],
};

async function findReplacements() {
  console.log("Recherche des URLs de remplacement avec statut HTTP 200...");

  for (const [key, urls] of Object.entries(candidates)) {
    console.log(`\nTest pour ${key} :`);
    for (const u of urls) {
      const res = await checkUrl(u);
      console.log(`  - ${res.ok ? "SUCCESS (200)" : "FAIL (" + res.status + ")"} : ${u}`);
    }
  }
}

findReplacements();
