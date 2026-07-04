/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { Settings } from '../types';

interface ContactFormProps {
  settings: Settings | null;
}

export default function ContactForm({ settings }: ContactFormProps) {
  const [formData, setFormData] = React.useState({
    Name: '',
    Email: '',
    Phone: '',
    Subject: 'Genel Bilgi Talebi',
    Message: ''
  });

  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.Name || !formData.Email || !formData.Message) {
      setError('Lütfen tüm zorunlu (*) alanları doldurunuz.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API_BASE}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Mesaj iletilemedi.');
      }

      setSuccess(true);
      setFormData({
        Name: '',
        Email: '',
        Phone: '',
        Subject: 'Genel Bilgi Talebi',
        Message: ''
      });
    } catch (err: any) {
      setError(err.message || 'Bağlantı hatası oluştu, lütfen daha sonra tekrar deneyiniz.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start font-sans">
      {/* Contact Details Col */}
      <div className="lg:col-span-5 bg-[#111111] text-white p-8 sm:p-10 rounded-none shadow-2xl border border-white/5 flex flex-col justify-between h-full">
        <div>
          <h3 className="font-serif text-2xl font-bold text-amber-500 mb-4 uppercase tracking-wider">
            İletişim Ofisimiz
          </h3>
          <p className="text-white/60 text-sm leading-relaxed mb-8">
            Akademik yayın başvuruları, toplu kitap alımları, imza günü iş birlikleri ve diğer tüm kurumsal talepleriniz için bizimle iletişime geçebilirsiniz. Editör ekibimiz en kısa sürede dönüş sağlayacaktır.
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-none bg-[#0a0a0a] flex items-center justify-center border border-white/10 shrink-0">
                <MapPin className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <span className="block text-xs font-mono text-amber-500/50 uppercase tracking-widest font-bold">Yazışma Adresi</span>
                <span className="text-white/80 text-sm leading-relaxed mt-1 block font-medium">
                  {settings?.Address || 'Kızılay Mah. Atatürk Bulvarı No: 124, Çankaya / Ankara'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-none bg-[#0a0a0a] flex items-center justify-center border border-white/10 shrink-0">
                <Phone className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <span className="block text-xs font-mono text-amber-500/50 uppercase tracking-widest font-bold">Telefon</span>
                <span className="text-white/80 text-sm mt-1 block font-mono font-medium">
                  {settings?.Phone || '+90 (312) 432 10 55'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-none bg-[#0a0a0a] flex items-center justify-center border border-white/10 shrink-0">
                <Mail className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <span className="block text-xs font-mono text-amber-500/50 uppercase tracking-widest font-bold">E-Posta</span>
                <a href={`mailto:${settings?.Email}`} className="text-white/80 text-sm hover:text-amber-500 transition-colors mt-1 block font-mono font-medium">
                  {settings?.Email || 'info@aekyayincilik.com'}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Embedded Map */}
        <div className="mt-10 overflow-hidden rounded-none h-48 border border-white/10 relative shadow-2xl">
          <iframe
            src={settings?.GoogleMap || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1m2!1s0x14d34f1ec5a452bf%3A0x868aa808be389b7!2zS8SxesSxbGF5LCBDaGFua2F5YS9BbmthcmEsIFR1cmtleQ!5e0!3m2!1sen!2sus!4v1620000000000"}
            className="w-full h-full border-none grayscale invert contrast-125 opacity-75 hover:grayscale-0 hover:invert-0 hover:opacity-100 transition-all duration-500"
            allowFullScreen={false}
            loading="lazy"
            title="Google Maps Location"
          ></iframe>
        </div>
      </div>

      {/* Interactive Form Col */}
      <div className="lg:col-span-7 bg-[#111111] p-8 sm:p-10 rounded-none shadow-2xl border border-white/5 text-white">
        <h3 className="font-serif text-2xl font-bold text-white mb-2 uppercase tracking-wider">
          Bize Yazın
        </h3>
        <p className="text-white/40 text-sm mb-8">
          Formu eksiksiz doldurarak yayın öneri taslaklarınızı veya genel sorularınızı iletebilirsiniz. * İşaretli alanlar zorunludur.
        </p>

        {success ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="h-16 w-16 rounded-none bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </div>
            <h4 className="font-serif text-xl font-bold text-white uppercase tracking-wider">Mesajınız Gönderildi!</h4>
            <p className="text-white/60 text-sm max-w-md">
              AEK Yayıncılık olarak talebinizi başarıyla teslim aldık. Gerekli ön inceleme yapıldıktan sonra sizinle e-posta adresiniz üzerinden irtibata geçeceğiz. İlginiz için teşekkür ederiz.
            </p>
            <button
              id="contact-reset-btn"
              onClick={() => setSuccess(false)}
              className="mt-6 px-6 py-2.5 border border-white/10 rounded-none text-xs font-bold uppercase tracking-widest text-amber-500 hover:text-amber-400 hover:border-amber-500 transition-all cursor-pointer bg-white/5"
            >
              Yeni Mesaj Gönder
            </button>
          </div>
        ) : (
          <form id="contact-message-form" onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 rounded-none bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 text-xs font-bold uppercase tracking-wider">
                <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-white/50">Ad Soyad <span className="text-amber-500">*</span></label>
                <input
                  id="contact-name-input"
                  type="text"
                  name="Name"
                  value={formData.Name}
                  onChange={handleChange}
                  required
                  placeholder="Ahmet Yılmaz"
                  className="w-full px-4 py-3 rounded-none border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:border-amber-500 font-medium text-xs uppercase placeholder:text-white/20 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-white/50">E-Posta Adresi <span className="text-amber-500">*</span></label>
                <input
                  id="contact-email-input"
                  type="email"
                  name="Email"
                  value={formData.Email}
                  onChange={handleChange}
                  required
                  placeholder="ahmet@example.com"
                  className="w-full px-4 py-3 rounded-none border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:border-amber-500 font-mono text-xs placeholder:text-white/20 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-white/50">Telefon Numarası</label>
                <input
                  id="contact-phone-input"
                  type="tel"
                  name="Phone"
                  value={formData.Phone}
                  onChange={handleChange}
                  placeholder="0532 123 45 67"
                  className="w-full px-4 py-3 rounded-none border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:border-amber-500 font-mono text-xs placeholder:text-white/20 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-white/50">İletişim Konusu <span className="text-amber-500">*</span></label>
                <select
                  id="contact-subject-select"
                  name="Subject"
                  value={formData.Subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-none border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:border-amber-500 text-xs font-bold uppercase cursor-pointer transition-all"
                >
                  <option className="bg-[#111111]" value="Genel Bilgi Talebi">Genel Bilgi Talebi</option>
                  <option className="bg-[#111111]" value="Akademik Kitap Başvurusu">Akademik Kitap Başvurusu</option>
                  <option className="bg-[#111111]" value="Toplu Kitap Alımı / Sipariş">Toplu Kitap Alımı / Sipariş</option>
                  <option className="bg-[#111111]" value="Telif Hakları & Lisanslar">Telif Hakları & Lisanslar</option>
                  <option className="bg-[#111111]" value="Diğer Kurumsal Konular">Diğer Kurumsal Konular</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-white/50">Mesajınız <span className="text-amber-500">*</span></label>
              <textarea
                id="contact-message-input"
                name="Message"
                value={formData.Message}
                onChange={handleChange}
                required
                rows={6}
                placeholder="Öneri dosyası başlığınızı veya talebinizi detaylandırarak yazınız..."
                className="w-full px-4 py-3 rounded-none border border-white/10 bg-[#0a0a0a] text-white focus:outline-none focus:border-amber-500 text-xs placeholder:text-white/20 transition-all resize-none"
              ></textarea>
            </div>

            <button
              id="contact-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-widest rounded-none shadow-2xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{loading ? 'Gönderiliyor...' : 'Gönder'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
