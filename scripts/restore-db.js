const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const backupFile = process.argv[2];

if (!backupFile) {
  console.log("Usage: node scripts/restore-db.js <chemin_du_fichier_de_sauvegarde>");
  process.exit(1);
}

if (!fs.existsSync(backupFile)) {
  console.error(`❌ Fichier introuvable : ${backupFile}`);
  process.exit(1);
}

const dbUrl = process.env.DATABASE_URL || "file:./dev.db";

console.log(`♻️ Restauration de la base de données Fabiano Telecom depuis ${backupFile}...\n`);

if (dbUrl.startsWith("file:")) {
  const destDb = path.join(__dirname, "..", "prisma", "dev.db");
  fs.copyFileSync(backupFile, destDb);
  console.log(`✅ Base de données locale SQLite restaurée avec succès.`);
} else if (dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://")) {
  try {
    console.log(`-> Exécution de psql pour restaurer sur PostgreSQL...`);
    execSync(`psql "${dbUrl}" -f "${backupFile}"`, { stdio: "inherit" });
    console.log(`✅ Restauration PostgreSQL réussie avec succès !`);
  } catch (err) {
    console.error("❌ Erreur lors de la restauration :", err.message);
  }
}
