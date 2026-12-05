"use client";

import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export default function FloatingWhatsApp() {
  const [isOpen, setIsOpen] = useState(false);

  const defaultMessage = encodeURIComponent(
    "Bonjour Fabiano Telecom, je visite votre site internet et j'aimerais avoir plus de renseignements sur vos téléphones et accessoires disponibles à Yaoundé."
  );

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Tooltip / Popup */}
      {isOpen && (
        <div className="mb-3 w-72 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-slate-900/10 transition-all duration-200">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <div className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Fabiano Telecom</p>
                <p className="text-xs text-slate-500">Avenue Kennedy, Yaoundé</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 transition"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="my-3 text-xs leading-relaxed text-slate-600">
            Bonjour ! Une question sur un modèle, un prix en FCFA ou une livraison dans votre région ? Discutez directement avec notre équipe commerciale.
          </p>
          <a
            href={`https://wa.me/${SITE_INFO.whatsappNumber}?text=${defaultMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center space-x-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#128C7E] transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Ouvrir WhatsApp (+237)</span>
          </a>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="whatsapp-float-btn group flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl hover:bg-[#128C7E] hover:scale-105 transition-all duration-300 focus:outline-none"
        aria-label="Contacter Fabiano Telecom sur WhatsApp"
        title="Discuter sur WhatsApp (+237 6 95 35 66 40)"
      >
        <MessageCircle className="h-7 w-7 transition-transform group-hover:rotate-12" />
      </button>
    </div>
  );
}
