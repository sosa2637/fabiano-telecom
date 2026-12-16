import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import PrismaStudioClient from "@/components/admin/PrismaStudioClient";

export const dynamic = "force-dynamic";

export default async function AdminDatabasePage() {
  const admin = await getSessionAdmin();

  if (!admin) redirect("/admin/login");
  if (admin.role !== "SUPER_ADMIN") redirect("/admin");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Outils avancés</p>
        <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Base de données</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-500">
          Explore et administre les tables PostgreSQL de Fabiano Telecom depuis ton espace sécurisé.
        </p>
      </div>
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong>Zone sensible :</strong> les modifications effectuées ici agissent directement sur la base de données de production.
        Ne supprime pas et ne modifie pas les données sans sauvegarde préalable.
      </div>
      <PrismaStudioClient />
    </div>
  );
}
