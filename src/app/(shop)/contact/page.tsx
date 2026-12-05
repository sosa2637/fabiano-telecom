"use client";

import React, { useState } from "react";
import {
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  Clock,
  Send,
  CheckCircle,
  Smartphone,
  Navigation,
} from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = encodeURIComponent(
      `Bonjour Fabiano Telecom,\n\nMessage de contact depuis le site :\n👤 Nom : ${name}\n📞 Téléphone : ${phone}\n📌 Objet : ${subject}\n\n💬 Message :\n${message}`
    );
    window.open(`https://wa.me/${SITE_INFO.whatsappNumber}?text=${text}`, "_blank");
    setSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Title */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Rencontrez-nous à Yaoundé
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Boutique Fabiano Telecom & Contact
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Venez essayer vos smartphones et accessoires directement à notre boutique physique sur l'Avenue Kennedy ou contactez notre service commercial 7j/7.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Contact Info & Boutique Photo */}
        <div className="lg:col-span-5 space-y-6">
          {/* Boutique Real Photo Card */}
          <div className="rounded-3xl overflow-hidden bg-slate-900 shadow-xl border border-slate-800 relative group">
            <img
              src="/images/boutique-fabiano.jpg"
              alt="Boutique Fabiano Telecom Avenue Kennedy Yaoundé"
              className="w-full h-64 object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
            <div className="p-4 bg-slate-900 text-white space-y-1">
              <p className="font-bold text-sm flex items-center space-x-1.5">
                <MapPin className="h-4 w-4 text-orange-500" />
                <span>Boutique Fabiano Telecom - Avenue Kennedy</span>
              </p>
              <p className="text-xs text-slate-400">
                Centre commercial Avenue Kennedy, en face des grands opérateurs, Yaoundé.
              </p>
            </div>
          </div>

          {/* Contact Details List */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
              Coordonnées Officielles
            </h2>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-orange-100 text-orange-600 flex-shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Adresse physique</p>
                <p className="text-slate-600">Avenue Kennedy, Yaoundé, Cameroun</p>
                <p className="text-[11px] text-slate-400">Repère : En plein cœur de l'avenue commerçante</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600 flex-shrink-0">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">WhatsApp Officiel</p>
                <a
                  href={SITE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 font-bold hover:underline"
                >
                  +237 6 95 35 66 40
                </a>
                <p className="text-[11px] text-slate-400">Réponse immédiate en journée</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-600 flex-shrink-0">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Ligne directe appels</p>
                <a href="tel:+237695356640" className="text-blue-600 font-bold hover:underline">
                  +237 6 95 35 66 40
                </a>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-purple-100 text-purple-600 flex-shrink-0">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Adresse e-mail</p>
                <p className="text-slate-600">contact@fabianotelecom.cm</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-600 flex-shrink-0">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </div>
              <div>
                <p className="font-bold text-slate-900">Page Facebook Officielle</p>
                <a
                  href={SITE_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 font-bold hover:underline"
                >
                  Fabiano Telecom sur Facebook
                </a>
                <p className="text-[11px] text-slate-400">Actualités, arrivages & promotions</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-600 flex-shrink-0">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Horaires d'ouverture</p>
                <p className="text-slate-600">Lundi - Samedi : 08h00 - 19h30</p>
                <p className="text-slate-600">Dimanche : 11h00 - 17h00</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact Form & Map */}
        <div className="lg:col-span-7 space-y-6">
          {/* Interactive Form */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-5">
            <h2 className="text-lg font-bold text-slate-900">
              Envoyez-nous un Message Direct
            </h2>
            <p className="text-xs text-slate-500">
              Remplissez le formulaire ci-dessous pour nous envoyer votre demande. Elle sera directement transmise à notre service client sur WhatsApp.
            </p>

            {sent && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span>Message ouvert sur WhatsApp avec succès !</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Votre Nom complet *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jean-Pierre"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Numéro de Téléphone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="695 35 66 40"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Objet de votre demande *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ex: Renseignement prix iPhone 15 ou expédition Bafoussam"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Votre Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Décrivez votre besoin en détail..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 shadow-lg transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Envoyer instantanément sur WhatsApp</span>
              </button>
            </form>
          </div>

          {/* Map Preview / Location Box */}
          <div className="rounded-3xl bg-slate-900 text-white p-6 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs uppercase tracking-wider text-orange-400 flex items-center space-x-1.5">
                <Navigation className="h-4 w-4" />
                <span>Localisation Avenue Kennedy</span>
              </span>
              <a
                href="https://maps.google.com/?q=Avenue+Kennedy+Yaounde+Cameroun"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-blue-400 hover:underline"
              >
                Ouvrir dans Google Maps →
              </a>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              L'Avenue Kennedy est l'artère centrale de la téléphonie et de la haute technologie au centre-ville de Yaoundé. Notre boutique est facilement accessible en taxi ou à pied depuis la Poste Centrale et le Boulevard du 20 Mai.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
