"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Smartphone,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Layers,
  CreditCard,
  Truck,
  Users,
  Tag,
  Settings,
  ShieldAlert,
  BarChart3,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
  Database,
} from "lucide-react";

const NAV_ITEMS = [
  { name: "Tableau de Bord", href: "/admin", icon: LayoutDashboard },
  { name: "Gestion Produits", href: "/admin/produits", icon: Smartphone },
  { name: "Réseau partenaires", href: "/admin/partenaires", icon: Users },
  { name: "Commandes", href: "/admin/commandes", icon: ShoppingBag },
  { name: "Stocks & Mouvements", href: "/admin/stocks", icon: Layers },
  { name: "Paiements MoMo & OM", href: "/admin/paiements", icon: CreditCard },
  { name: "Livraisons & Zones", href: "/admin/livraisons", icon: Truck },
  { name: "Clients", href: "/admin/clients", icon: Users },
  { name: "Codes Promo", href: "/admin/promotions", icon: Tag },
  { name: "Contenu & Réglages", href: "/admin/contenu", icon: Settings },
  { name: "Administrateurs & Rôles", href: "/admin/utilisateurs", icon: ShieldAlert },
  { name: "Rapports & Ventes", href: "/admin/rapports", icon: BarChart3 },
  { name: "Base de données", href: "/admin/database", icon: Database },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<{ name: string; role: string; email: string } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleNavItems = NAV_ITEMS.filter((item) => item.href !== "/admin/database" || adminUser?.role === "SUPER_ADMIN");

  // If we are on the login page, render children directly without the layout
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) return;

    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (!res.ok || !data.authenticated) {
          router.push("/admin/login");
        } else {
          setAdminUser(data.user);
        }
      } catch (e) {
        router.push("/admin/login");
      }
    }
    checkAuth();
  }, [pathname, isLoginPage, router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      console.error("Logout failed", e);
    }
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex flex-col justify-between w-64 bg-slate-950 text-slate-300 border-r border-slate-900 min-h-screen p-4 flex-shrink-0">
        <div className="space-y-6">
          {/* Logo */}
          <Link href="/admin" className="flex items-center space-x-3 px-2 py-1">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-md">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-black text-white tracking-tight flex items-center">
                FABIANO<span className="text-orange-500 ml-1">ADMIN</span>
              </span>
              <span className="block text-[9px] font-semibold text-slate-400 tracking-wider uppercase">
                Avenue Kennedy, Yaoundé
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin info & Logout */}
        <div className="pt-4 border-t border-slate-900 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-white text-xs font-medium transition"
          >
            <span className="flex items-center space-x-2">
              <ExternalLink className="h-3.5 w-3.5 text-blue-400" />
              <span>Voir la boutique</span>
            </span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
              Client
            </span>
          </Link>

          <div className="flex items-center justify-between px-2 pt-1">
            <div className="truncate">
              <p className="text-xs font-bold text-white truncate">
                {adminUser?.name || "Administrateur"}
              </p>
              <p className="text-[10px] text-orange-400 font-semibold truncate">
                {adminUser?.role || "SUPER_ADMIN"}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 transition"
              title="Déconnexion"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE TOPBAR */}
      <div className="lg:hidden bg-slate-950 text-white p-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <Smartphone className="h-4 w-4" />
          </div>
          <span className="font-bold text-sm tracking-tight">Fabiano Admin</span>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg bg-slate-800 text-slate-300"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm">
          <div className="fixed inset-y-0 left-0 w-3/4 max-w-xs bg-slate-950 p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                <span className="font-bold text-white text-sm">Menu Administration</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {visibleNavItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-900 hover:text-white"
                  >
                    <item.icon className="h-4 w-4 text-blue-400" />
                    <span>{item.name}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-900 space-y-2">
              <Link
                href="/"
                target="_blank"
                className="block text-center py-2 rounded-xl bg-slate-900 text-xs text-slate-300 font-medium"
              >
                Ouvrir la boutique client ↗
              </Link>
              <button
                onClick={handleLogout}
                className="w-full py-2 rounded-xl bg-rose-950/60 text-rose-300 text-xs font-bold"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
