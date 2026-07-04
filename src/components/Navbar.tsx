/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Menu, X, BookOpen, Settings as SettingsIcon, Landmark } from 'lucide-react';
import { Settings } from '../types';

interface NavbarProps {
  currentView: string;
  setView: (view: string) => void;
  settings: Settings | null;
  adminLoggedIn: boolean;
}

export default function Navbar({ currentView, setView, settings, adminLoggedIn }: NavbarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const navItems = [
    { name: 'Ana Sayfa', view: 'home' },
    { name: 'Hakkımızda', view: 'hakkimizda' },
    { name: 'Kitaplarımız', view: 'kitaplar' },
    { name: 'Yazarlarımız', view: 'yazarlar' },
    { name: 'Makaleler', view: 'makaleler' },
    { name: 'Duyurular & Haberler', view: 'duyurular' },
    { name: 'İletişim', view: 'iletisim' },
  ];

  const handleNavClick = (view: string) => {
    setView(view);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#050505]/90 text-white backdrop-blur-md border-b border-white/10 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo / Brand */}
          <button 
            id="nav-logo-btn"
            onClick={() => handleNavClick('home')} 
            className="flex items-center gap-4 group cursor-pointer focus:outline-none"
          >
            <div className="flex items-center justify-center w-14 h-14 rounded-none bg-amber-500 overflow-hidden shadow-xl">
              {settings?.Logo && /^(https?:\/\/)/i.test(settings.Logo) ? (
                <img
                  src={settings.Logo}
                  alt={settings?.CompanyName || 'AEK'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-black font-black uppercase text-sm">AEK</span>
              )}
            </div>
            <div className="relative text-left">
              <span className="block text-xl sm:text-2xl font-black tracking-tighter uppercase text-white group-hover:text-amber-500 transition-colors">
                Aek Yayıncılık
              </span>
            </div>
          </button>

          {/* Desktop Navigation Menu */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  id={`nav-item-desktop-${item.view}`}
                  key={item.view}
                  onClick={() => handleNavClick(item.view)}
                  className={`text-[11px] uppercase tracking-[0.2em] font-medium transition-colors duration-300 cursor-pointer ${
                    isActive 
                      ? 'text-amber-500 font-bold' 
                      : 'text-white/70 hover:text-amber-500'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-stone-400 hover:text-amber-500 hover:bg-[#111] focus:outline-none transition-colors duration-300 cursor-pointer"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="md:hidden bg-[#0a0a0a] border-t border-white/5 py-4 px-6 shadow-2xl">
          <div className="space-y-3">
            {navItems.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  id={`nav-item-mobile-${item.view}`}
                  key={item.view}
                  onClick={() => handleNavClick(item.view)}
                  className={`w-full text-left py-2 text-xs uppercase tracking-[0.15em] font-medium transition-colors cursor-pointer block ${
                    isActive 
                      ? 'text-amber-500 font-bold' 
                      : 'text-stone-300 hover:text-amber-500'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
