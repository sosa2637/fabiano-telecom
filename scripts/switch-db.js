const fs = require("fs");
const path = require("path");

const schemaPath = path.join(__dirname, "..", "prisma", "schema.prisma");

const target = process.argv[2] ? process.argv[2].toLowerCase() : null;

if (!target || !["sqlite", "postgres", "postgresql"].includes(target)) {
  console.log("Usage: node scripts/switch-db.js [sqlite|postgresql]");
  process.exit(1);
}

let content = fs.readFileSync(schemaPath, "utf-8");

if (target === "sqlite") {
  content = content.replace(
    /datasource db {[\s\S]*?}/,
    `datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}`
  );
  console.log("✅ Prisma configuré pour SQLite (Développement Local).");
} else {
  content = content.replace(
    /datasource db {[\s\S]*?}/,
    `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}`
  );
  console.log("✅ Prisma configuré pour PostgreSQL (Production Vercel / Neon / Supabase).");
}

fs.writeFileSync(schemaPath, content, "utf-8");
console.log("Fichier prisma/schema.prisma mis à jour avec succès.");
