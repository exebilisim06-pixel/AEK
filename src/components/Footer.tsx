/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mail, Phone, MapPin, Globe, ArrowUp, Facebook, Instagram, Linkedin, Twitter, Youtube, MessageSquare } from 'lucide-react';
import { Settings } from '../types';

interface FooterProps {
  settings: Settings | null;
  setView: (view: string) => void;
}

export default function Footer({ settings, setView }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageLinkClick = (slug: string) => {
    setView(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-stone-950 text-stone-400 pt-16 pb-8 border-t border-stone-900 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Col */}
          <div>
            <h4 className="font-serif text-2xl font-bold text-amber-500 mb-6 flex items-center gap-2">
              <span>{settings?.CompanyName || 'AEK Yayıncılık'}</span>
            </h4>
            <p className="text-stone-500 text-sm leading-relaxed mb-6">
              Akademik derinliğe, bilimsel disipline ve edebi zarafete önem veren prestijli yayınevi. Geleceğin kütüphanelerini dünün birikimi ve bugünün araştırmalarıyla inşa ediyoruz.
            </p>
            <div className="flex items-center gap-3">
              {settings?.Facebook && (
                <a href={settings.Facebook} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center hover:bg-amber-500 hover:text-stone-950 hover:border-amber-500 transition-all duration-300">
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings?.Instagram && (
                <a href={settings.Instagram} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center hover:bg-amber-500 hover:text-stone-950 hover:border-amber-500 transition-all duration-300">
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {settings?.LinkedIn && (
                <a href={settings.LinkedIn} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center hover:bg-amber-500 hover:text-stone-950 hover:border-amber-500 transition-all duration-300">
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {settings?.Twitter && (
                <a href={settings.Twitter} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center hover:bg-amber-500 hover:text-stone-950 hover:border-amber-500 transition-all duration-300">
                  <Twitter className="h-4 w-4" />
                </a>
              )}
              {settings?.Youtube && (
                <a href={settings.Youtube} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center hover:bg-amber-500 hover:text-stone-950 hover:border-amber-500 transition-all duration-300">
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Institutional Col */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-stone-200 mb-6 uppercase tracking-wider border-l-2 border-amber-500 pl-3">
              Kurumsal
            </h4>
            <ul className="space-y-4">
              <li>
                <button onClick={() => handlePageLinkClick('hakkimizda')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  Hakkımızda
                </button>
              </li>
              <li>
                <button onClick={() => handlePageLinkClick('yayin-ilkeleri')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  Yayın İlkeleri & Hakem Süreci
                </button>
              </li>
              <li>
                <button onClick={() => handlePageLinkClick('kitaplar')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  Kitap Kataloğu
                </button>
              </li>
              <li>
                <button onClick={() => handlePageLinkClick('yazarlar')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  Değerli Yazarımız
                </button>
              </li>
              <li>
                <button onClick={() => handlePageLinkClick('iletisim')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  Yayın Başvurusu & İletişim
                </button>
              </li>
            </ul>
          </div>

          {/* Legal Pages Col */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-stone-200 mb-6 uppercase tracking-wider border-l-2 border-amber-500 pl-3">
              Yasal Politika
            </h4>
            <ul className="space-y-4">
              <li>
                <button onClick={() => handlePageLinkClick('kvkk')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  KVKK Aydınlatma Metni
                </button>
              </li>
              <li>
                <button onClick={() => handlePageLinkClick('gizlilik-politikasi')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  Gizlilik Sözleşmesi
                </button>
              </li>
              <li>
                <button onClick={() => handlePageLinkClick('cerez-politikasi')} className="hover:text-amber-400 transition-colors duration-200 text-left focus:outline-none cursor-pointer">
                  Çerez Politikası
                </button>
              </li>
              <li>
                <div className="mt-4 p-4 rounded bg-stone-900/60 border border-stone-900">
                  <span className="block text-stone-300 font-medium text-xs mb-1">Çalışma Saatlerimiz:</span>
                  <span className="block text-stone-500 text-xs font-mono">Pzt - Cuma: 09:00 - 17:30</span>
                  <span className="block text-stone-500 text-xs font-mono">Cmt - Pzr: Kapalı</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-stone-200 mb-6 uppercase tracking-wider border-l-2 border-amber-500 pl-3">
              İletişim Bilgileri
            </h4>
            <ul className="space-y-4 text-sm leading-relaxed text-stone-400">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <span>{settings?.Address || 'Ankara, Türkiye'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-amber-500 shrink-0" />
                <span>{settings?.Phone || '+90 (312) 432 10 55'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-amber-500 shrink-0" />
                <a href={`mailto:${settings?.Email}`} className="hover:text-amber-400 transition-colors">{settings?.Email || 'info@aekyayincilik.com'}</a>
              </li>
              {settings?.WhatsApp && (
                <li className="pt-2">
                  <a 
                    href={settings.WhatsApp} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-emerald-600/15 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-600/30 hover:text-emerald-300 transition-colors font-medium text-xs"
                  >
                    <MessageSquare className="h-4 w-4 fill-emerald-400/10" />
                    <span>WhatsApp Destek Hattı</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

        </div>

        {/* Divider & Copyright */}
        <div className="pt-8 border-t border-stone-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-stone-600 font-mono">
            © {currentYear} {settings?.CompanyName || 'AEK Yayıncılık'}. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-stone-600 font-mono">
              Designed for Academic Distinction
            </span>
            <button 
              id="back-to-top"
              onClick={scrollToTop} 
              className="h-8 w-8 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-amber-500 hover:border-amber-500 transition-all duration-300 cursor-pointer"
              title="Yukarı Çık"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
