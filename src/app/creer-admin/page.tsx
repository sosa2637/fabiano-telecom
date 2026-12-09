"use client";

import { useState } from "react";

export default function AdminBootstrapPage() {
  const [token, setToken] = useState("");
  const [name, setName] = useState("Direction Fabiano Telecom");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    if (password.length < 12) { setMessage("Le mot de passe doit contenir au moins 12 caractères."); return; }
    if (password !== confirmation) { setMessage("Les deux mots de passe ne correspondent pas."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/internal/admin-bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, name, password }),
      });
      const data = await response.json();
      setSuccess(response.ok && data.success === true);
      setMessage(data.message || data.error || "Réponse inattendue.");
      if (response.ok) { setToken(""); setPassword(""); setConfirmation(""); }
    } catch {
      setMessage("Impossible de joindre le serveur. Réessaie.");
    } finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">Fabiano Telecom · Configuration initiale</p>
          <h1 className="mt-2 text-3xl font-bold">Créer le compte administrateur</h1>
          <p className="mt-3 text-slate-300">Cette opération crée uniquement le compte SUPER_ADMIN. Elle ne modifie aucun produit, stock ou commande. Le formulaire est à usage unique.</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div>
            <label htmlFor="bootstrap-token" className="mb-2 block text-sm font-medium">Code temporaire</label>
            <input id="bootstrap-token" type="password" autoComplete="off" required value={token} onChange={e => setToken(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" />
          </div>
          <div>
            <label htmlFor="admin-name" className="mb-2 block text-sm font-medium">Nom affiché</label>
            <input id="admin-name" value={name} onChange={e => setName(e.target.value)} maxLength={100} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm font-medium">Nouveau mot de passe (12 caractères minimum)</label>
            <input id="admin-password" type="password" autoComplete="new-password" required minLength={12} value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" />
          </div>
          <div>
            <label htmlFor="admin-confirm" className="mb-2 block text-sm font-medium">Confirmer le mot de passe</label>
            <input id="admin-confirm" type="password" autoComplete="new-password" required minLength={12} value={confirmation} onChange={e => setConfirmation(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" />
          </div>
          <button disabled={loading || success} className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold disabled:opacity-50">
            {loading ? "Création en cours…" : "Créer mon compte administrateur"}
          </button>
          {message && <p role="status" className={success ? "rounded-lg bg-emerald-950 p-4 text-emerald-300" : "rounded-lg bg-rose-950 p-4 text-rose-300"}>{message}</p>}
        </form>
        <p className="text-xs text-slate-500">Le mot de passe est haché côté serveur avec bcrypt. Il n'est pas enregistré en clair ni affiché dans les journaux.</p>
      </div>
    </main>
  );
}
