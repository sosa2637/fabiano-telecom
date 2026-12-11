const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return null;
}

async function createAdmin() {
  console.log("🔐 Configuration sécurisée d'un compte Administrateur Fabiano Telecom...\n");

  const name =
    getArg("--name") ||
    process.env.ADMIN_NAME ||
    "Direction Fabiano Telecom";

  const email =
    getArg("--email") ||
    process.env.ADMIN_EMAIL;

  const password =
    getArg("--password") ||
    process.env.ADMIN_PASSWORD;

  const phone =
    getArg("--phone") ||
    process.env.ADMIN_PHONE ||
    "+237 6 95 35 66 40";

  if (!email || !password) {
    console.error("❌ ERREUR : Vous devez spécifier un email et un mot de passe.");
    console.log("\nUsage :");
    console.log('  node scripts/create-admin.js --email "admin@votredomaine.cm" --password "MotDePasseFort2024!" --name "Votre Nom"\n');
    console.log("Ou définir les variables d'environnement ADMIN_EMAIL et ADMIN_PASSWORD.\n");
    process.exit(1);
  }

  if (password.length < 12 || password.length > 128) {
    console.error("❌ ERREUR : Le mot de passe doit comporter entre 12 et 128 caractères pour la sécurité.");
    process.exit(1);
  }

  try {
    // 1. S'assurer que le rôle SUPER_ADMIN existe
    let superAdminRole = await prisma.role.findUnique({
      where: { name: "SUPER_ADMIN" },
    });

    if (!superAdminRole) {
      superAdminRole = await prisma.role.create({
        data: {
          name: "SUPER_ADMIN",
          description: "Accès total à toutes les fonctionnalités et paramètres du magasin.",
          permissions: "*",
        },
      });
    }

    // 2. Hachage sécurisé du mot de passe (12 salt rounds)
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Création ou mise à jour de l'utilisateur
    const user = await prisma.user.upsert({
      where: { email: email.toLowerCase().trim() },
      update: {
        name,
        password: hashedPassword,
        phone,
        roleId: superAdminRole.id,
        isActive: true,
      },
      create: {
        name,
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        phone,
        roleId: superAdminRole.id,
        isActive: true,
      },
    });

    await prisma.adminLog.create({
      data: {
        userId: user.id,
        action: "CREATE_ADMIN_CLI",
        entity: "User",
        entityId: user.id,
        details: `Création sécurisée du compte administrateur ${user.email} (${name})`,
      },
    });

    console.log("=======================================================");
    console.log("✅ ADMINISTRATEUR CONFIGURÉ AVEC SUCCÈS !");
    console.log(`- Nom        : ${user.name}`);
    console.log(`- Email      : ${user.email}`);
    console.log(`- Rôle       : SUPER_ADMIN`);
    console.log(`- Téléphone  : ${user.phone}`);
    console.log(`- Statut     : ACTIF (Connexion autorisée)`);
    console.log("=======================================================\n");
  } catch (error) {
    console.error("❌ Erreur lors de la configuration administrateur :", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
