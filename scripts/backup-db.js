const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const backupDir = path.join(__dirname, "..", "backups");
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const dbUrl = process.env.DATABASE_URL || "file:./dev.db";

console.log("📦 Démarrage de la sauvegarde de la base de données Fabiano Telecom...\n");

if (dbUrl.startsWith("file:")) {
  // Sauvegarde SQLite
  const sourceDb = path.join(__dirname, "..", "prisma", "dev.db");
  const destDb = path.join(backupDir, `sqlite-fabiano-backup-${timestamp}.db`);

  if (fs.existsSync(sourceDb)) {
    fs.copyFileSync(sourceDb, destDb);
    console.log(`✅ Sauvegarde SQLite effectuée avec succès dans :`);
    console.log(`   ${destDb}`);
  } else {
    console.log("⚠️ Fichier SQLite dev.db non trouvé.");
  }
} else if (dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://")) {
  // Sauvegarde PostgreSQL via pg_dump
  const destSql = path.join(backupDir, `postgres-fabiano-backup-${timestamp}.sql`);
  console.log(`-> Exécution de pg_dump vers ${destSql}...`);

  try {
    execSync(`pg_dump "${dbUrl}" -F p -b -v -f "${destSql}"`, { stdio: "inherit" });
    console.log(`\n✅ Sauvegarde PostgreSQL terminée avec succès :`);
    console.log(`   ${destSql}`);
  } catch (err) {
    console.error("❌ Erreur lors de l'exécution de pg_dump :", err.message);
    console.log("Astuce : assurez-vous que pg_dump est installé et accessible dans votre PATH.");
  }
} else {
  console.log("Format de DATABASE_URL non reconnu pour la sauvegarde automatique.");
}
