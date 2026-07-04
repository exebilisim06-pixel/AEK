/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Hash, BookOpen, Download, ChevronLeft, ChevronRight, Check, MessageCircle } from 'lucide-react';
import { Book } from '../types';

interface BookDetailsModalProps {
  book: (Book & { CategoryName?: string; AuthorName?: string; AuthorBiography?: string }) | null;
  onClose: () => void;
}

export default function BookDetailsModal({ book, onClose }: BookDetailsModalProps) {
  const [activeTab, setActiveTab] = React.useState<'summary' | 'preview' | 'author'>('summary');
  const [previewPage, setPreviewPage] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    // Lock background scroll when open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  if (!book) return null;

  // Simulated high-fidelity preview pages for AEK's books
  const getPreviewPages = () => {
    return [
      {
        title: "KÜNYE & İÇİNDEKİLER",
        content: `
          <div class="space-y-4 text-white/80">
            <div class="text-center pb-4 border-b border-white/10">
              <h4 class="font-serif text-lg font-bold text-white uppercase">${book.Title}</h4>
              <p class="text-xs font-mono text-amber-500">Yazar: ${book.AuthorName}</p>
              <p class="text-xs font-mono text-white/40">AEK YAYINCILIK - Akademik Yayınlar Serisi</p>
            </div>
            <div>
              <p class="font-bold text-sm text-white uppercase tracking-wider mb-2">Yayın Hakları</p>
              <p class="text-xs leading-relaxed text-white/50">Bu kitabın her türlü yayın hakkı AEK Yayıncılık Ltd. Şti.'ye aittir. Tanıtım amaçlı kısa alıntılar dışında yazılı izin olmaksızın çoğaltılamaz.</p>
            </div>
            <div>
              <p class="font-bold text-sm text-white uppercase tracking-wider mb-2">İÇİNDEKİLER</p>
              <ul class="text-xs space-y-1 font-mono">
                <li class="flex justify-between"><span>Önsöz ve Teşekkür</span><span class="text-amber-500">vii</span></li>
                <li class="flex justify-between"><span>GİRİŞ: Teorik Çerçeve ve Metot</span><span class="text-amber-500">1</span></li>
                <li class="flex justify-between"><span>BÖLÜM 1: Kurumsal Yapılar ve Başlangıç</span><span class="text-amber-500">15</span></li>
                <li class="flex justify-between"><span>BÖLÜM 2: Değişim Dinamikleri ve Sancılar</span><span class="text-amber-500">45</span></li>
                <li class="flex justify-between"><span>BÖLÜM 3: Sonuç ve Genel Değerlendirme</span><span class="text-amber-500">85</span></li>
                <li class="flex justify-between"><span>Kaynakça</span><span class="text-amber-500">112</span></li>
              </ul>
            </div>
          </div>
        `
      },
      {
        title: "GİRİŞ & PRENSİPLER",
        content: `
          <div class="space-y-3 text-white/80 text-xs leading-relaxed">
            <h5 class="font-serif text-sm font-bold text-white uppercase border-b border-white/10 pb-1">Teorik Çerçeve ve Metot</h5>
            <p>Elinizdeki bu çalışma, ele aldığı konuyu sadece tarihsel verilerin kuru bir dökümü olarak değil; sosyolojik ve felsefi arka planları da göz önünde bulunduran çok katmanlı bir metodoloji ile incelemektedir.</p>
            <p>Modern literatürde sıkça karşımıza çıkan yöntemsel indirgemeciliğin aksine, burada disiplinlerarası bir sentez hedeflenmiştir. Bu doğrultuda, arşiv belgelerinin birincil analizleri, dönemin sosyo-ekonomik göstergeleriyle harmanlanmış, toplumsal yapının dönüşüm evreleri nedensellik ilişkileri içerisinde sunulmuştur.</p>
            <p>Çalışmamızın temel iddiası, kurumsal dönüşümlerin sadece yukarıdan aşağıya yasal düzenlemelerle değil, aşağıdan yukarıya toplumsal talepler ve yapısal krizlerle şekillendiğidir.</p>
          </div>
        `
      },
      {
        title: "BÖLÜM 1: TARİHSEL ZEMİN",
        content: `
          <div class="space-y-3 text-white/80 text-xs leading-relaxed">
            <h5 class="font-serif text-sm font-bold text-white uppercase border-b border-white/10 pb-1">Bölüm I: Dönüşümün İlk Evreleri</h5>
            <p>Söz konusu dönemin yapısal krizleri, kendisini ilk olarak iktisadi mülkiyet ve bürokratik hiyerarşi alanlarında hissettirmiştir. Klasik dengelerin sarsılması, yeni aktörlerin sahneye çıkmasını kaçınılmaz kılmıştır.</p>
            <p>Bu bağlamda, merkez ile çevre arasındaki gerilim hatları incelendiğinde, yerel otoritelerin güç kazanma arzusu ve merkezi yönetimin mutlak kontrol mekanizmalarını sürdürme çabası arasındaki diyalektik, sonraki yüzyılların anayasal gelişmelerine de zemin hazırlamıştır.</p>
            <p>Dolayısıyla kurumsal analiz, sadece resmi yazışmaları değil, toplumsal sınıfların kendi aralarındaki güç dengelerini de okumayı gerektirmektedir.</p>
          </div>
        `
      }
    ];
  };

  const previewPages = getPreviewPages();

  const handleCopyIsbn = () => {
    navigator.clipboard.writeText(book.ISBN);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBuyBook = () => {
    const message = `Merhaba, AEK Yayıncılık'ta yayınlanan "${book.Title}" kitabını satın almak istiyorum. Yazar: ${book.AuthorName || 'Belirtilmemiş'}, ISBN: ${book.ISBN}`;
    const whatsappUrl = `https://wa.me/905352384680?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPreview = () => {
    const text = `AEK YAYINCILIK - ÖN OKUMA TASLAĞI\n\nKitap: ${book.Title}\nYazar: ${book.AuthorName}\nISBN: ${book.ISBN}\n\nBu taslak tanıtım ve ön okuma amacıyla hazırlanmıştır. Tüm hakları saklıdır.`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${book.Title.replace(/\s+/g, '_')}_on_okuma.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/90 backdrop-blur-md font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.3 }}
        className="relative bg-[#0a0a0a] w-full max-w-4xl rounded-none shadow-2xl overflow-hidden border border-white/10 flex flex-col md:flex-row max-h-[90vh]"
      >
        {/* Close Button */}
        <button
          id="modal-close-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-30 h-10 w-10 rounded-none bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-all cursor-pointer focus:outline-none border border-white/10"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Side: Cover Image and key stats */}
        <div className="w-full md:w-1/3 bg-[#111111] p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/5 shrink-0">
          <div className="w-48 aspect-[3/4] shadow-2xl rounded-none overflow-hidden relative border border-white/10">
            <img 
              src={book.CoverImage || 'https://placehold.co/360x480/111111/ffffff'} 
              alt={book.Title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const fallback = 'https://placehold.co/360x480/111111/ffffff';
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }}
            />
            {/* Book spine simulation */}
            <div className="absolute top-0 bottom-0 left-0 w-3 bg-linear-to-r from-black/60 via-white/5 to-transparent" />
          </div>

          <div className="w-full mt-8 space-y-4 text-xs font-mono text-white/50">
            <div className="flex items-center gap-2 pb-2.5 border-b border-white/5">
              <Hash className="h-4 w-4 text-amber-500" />
              <span>ISBN: {book.ISBN}</span>
              <button 
                id="modal-isbn-copy-btn"
                onClick={handleCopyIsbn} 
                className="ml-auto text-amber-500 hover:text-amber-400 focus:outline-none cursor-pointer"
                title="ISBN Kopyala"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <span className="text-[10px] underline uppercase tracking-wider font-bold">Kopyala</span>}
              </button>
            </div>
            <div className="flex items-center gap-2 pb-2.5 border-b border-white/5">
              <Calendar className="h-4 w-4 text-amber-500" />
              <span>Yayın Tarihi: {new Date(book.PublishDate).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-amber-500" />
              <span>Kategori: {book.CategoryName}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Tabbed info panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs bar */}
          <div className="flex bg-[#0f0f0f] border-b border-white/5 px-6 pt-4">
            <button
              id="modal-tab-summary"
              onClick={() => setActiveTab('summary')}
              className={`pb-3 text-xs uppercase tracking-widest font-extrabold border-b-2 px-3 transition-all cursor-pointer focus:outline-none ${
                activeTab === 'summary' 
                  ? 'border-amber-500 text-amber-500' 
                  : 'border-transparent text-white/40 hover:text-white'
              }`}
            >
              Tanıtım Bülteni
            </button>
            <button
              id="modal-tab-preview"
              onClick={() => setActiveTab('preview')}
              className={`pb-3 text-xs uppercase tracking-widest font-extrabold border-b-2 px-3 transition-all cursor-pointer focus:outline-none ${
                activeTab === 'preview' 
                  ? 'border-amber-500 text-amber-500' 
                  : 'border-transparent text-white/40 hover:text-white'
              }`}
            >
              Ön Okuma Kitapçığı
            </button>
            <button
              id="modal-tab-author"
              onClick={() => setActiveTab('author')}
              className={`pb-3 text-xs uppercase tracking-widest font-extrabold border-b-2 px-3 transition-all cursor-pointer focus:outline-none ${
                activeTab === 'author' 
                  ? 'border-amber-500 text-amber-500' 
                  : 'border-transparent text-white/40 hover:text-white'
              }`}
            >
              Yazar Hakkında
            </button>
          </div>

          {/* Scrollable content area */}
          <div className="flex-1 p-8 overflow-y-auto max-h-[50vh] md:max-h-[60vh] min-h-[300px]">
            <AnimatePresence mode="wait">
              {activeTab === 'summary' && (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, x: 5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="pb-4 border-b border-white/5">
                    <span className="text-xs font-mono uppercase tracking-[0.2em] text-amber-500 font-bold">{book.CategoryName}</span>
                    <h2 className="font-serif text-3xl font-bold text-white mt-2 uppercase tracking-tight">{book.Title}</h2>
                    <p className="text-white/60 font-serif italic text-sm mt-0.5">Yazar: {book.AuthorName}</p>
                  </div>
                  <button
                    id="modal-buy-book-btn"
                    onClick={handleBuyBook}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] uppercase tracking-wider font-extrabold rounded-none cursor-pointer transition-all"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp ile Satın Al</span>
                  </button>
                  <div className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {book.Description}
                  </div>
                </motion.div>
              )}

              {activeTab === 'preview' && (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, x: 5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 flex flex-col h-full"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-white/5">
                    <div>
                      <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-white">Sanal Okuyucu</h4>
                      <p className="text-white/40 text-[10px] font-mono">Sayfa {previewPage + 1} / {previewPages.length}</p>
                    </div>
                    <button
                      id="modal-pdf-download-btn"
                      onClick={handleDownloadPreview}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black text-[10px] uppercase tracking-wider font-extrabold rounded-none cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Taslağı İndir</span>
                    </button>
                  </div>

                  {/* Simulated Paper Book Sheet */}
                  <div className="flex-1 bg-[#111111] border border-white/5 rounded-none p-6 min-h-[220px] shadow-2xl relative flex flex-col justify-between">
                    <div className="text-[9px] text-white/30 font-mono tracking-[0.2em] mb-4 flex items-center justify-between uppercase">
                      <span>AEK YAYINCILIK</span>
                      <span>{previewPages[previewPage].title}</span>
                    </div>

                    <div 
                      className="prose prose-invert prose-xs max-w-none flex-1"
                      dangerouslySetInnerHTML={{ __html: previewPages[previewPage].content }}
                    />

                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
                      <button
                        id="modal-pdf-prev-btn"
                        onClick={() => setPreviewPage(prev => Math.max(0, prev - 1))}
                        disabled={previewPage === 0}
                        className="p-1.5 rounded-none bg-white/5 hover:bg-white/10 disabled:opacity-30 text-white transition-all cursor-pointer border border-white/10"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <span className="text-[9px] font-mono uppercase tracking-wider text-white/30 font-bold">Önizleme Sayfası</span>
                      <button
                        id="modal-pdf-next-btn"
                        onClick={() => setPreviewPage(prev => Math.min(previewPages.length - 1, prev + 1))}
                        disabled={previewPage === previewPages.length - 1}
                        className="p-1.5 rounded-none bg-white/5 hover:bg-white/10 disabled:opacity-30 text-white transition-all cursor-pointer border border-white/10"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'author' && (
                <motion.div
                  key="author"
                  initial={{ opacity: 0, x: 5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <h4 className="font-serif text-xl font-bold text-white border-b border-white/5 pb-2 uppercase tracking-wide">
                    {book.AuthorName}
                  </h4>
                  <div className="text-white/80 text-sm leading-relaxed font-sans whitespace-pre-wrap">
                    {book.AuthorBiography || "Bu yazarımızın biyografisi henüz eklenmemiştir."}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
