"use client";

import { useState } from "react";

type Result = {
  success?: boolean;
  databaseConnection?: string;
  tablesCount?: number;
  tables?: string[];
  expectedApplicationTablesPresent?: boolean;
  admin?: { exists: boolean; active?: boolean; role?: string | null };
  note?: string;
  error?: string;
};

export default function DatabaseDiagnosticPage() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function runDiagnostic() {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch("/api/internal/db-diagnostic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await response.json();
      setResult(data);
    } catch {
      setResult({ error: "Impossible de joindre le diagnostic. Réessayez." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-5 py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">Fabiano Telecom</p>
          <h1 className="mt-2 text-3xl font-bold">Diagnostic de la base de données</h1>
          <p className="mt-3 text-slate-300">Vérification temporaire en lecture seule. Aucun produit, compte, stock ou commande ne sera modifié.</p>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          <label htmlFor="diagnostic-token" className="block text-sm font-medium">Code de diagnostic temporaire</label>
          <input
            id="diagnostic-token"
            type="password"
            autoComplete="off"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            placeholder="Coller le code temporaire"
          />
          <button
            type="button"
            onClick={runDiagnostic}
            disabled={loading || !token.trim()}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Vérification en cours…" : "Lancer le diagnostic"}
          </button>
        </section>

        {result && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
            <h2 className="text-xl font-semibold">Résultat</h2>
            {result.error ? <p className="text-rose-300">{result.error}</p> : (
              <>
                <p>Connexion PostgreSQL : <strong>{result.databaseConnection}</strong></p>
                <p>Tables détectées : <strong>{result.tablesCount}</strong></p>
                <p>Tables User et Role présentes : <strong>{result.expectedApplicationTablesPresent ? "Oui" : "Non"}</strong></p>
                <div className="rounded-lg bg-slate-950 p-4">
                  <p className="font-semibold">Compte admin@fabianotelecom.cm</p>
                  <p>Existe : {result.admin?.exists ? "Oui" : "Non"}</p>
                  {result.admin?.exists && <>
                    <p>Actif : {result.admin.active ? "Oui" : "Non"}</p>
                    <p>Rôle : {result.admin.role || "Non défini"}</p>
                  </>}
                </div>
                <details>
                  <summary className="cursor-pointer text-blue-300">Afficher les tables détectées</summary>
                  <ul className="mt-3 list-inside list-disc text-sm text-slate-300">
                    {(result.tables || []).map((table) => <li key={table}>{table}</li>)}
                  </ul>
                </details>
                <p className="text-xs text-slate-400">{result.note}</p>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
