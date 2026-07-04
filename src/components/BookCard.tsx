/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, FileText, ChevronRight, MessageCircle } from 'lucide-react';
import { Book } from '../types';

interface BookCardProps {
  book: Book & { CategoryName?: string; AuthorName?: string; AuthorBiography?: string };
  onViewDetails: (bookId: number) => void;
}

const BookCard: React.FC<BookCardProps> = ({ book, onViewDetails }) => {
  const handleBuyBook = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const message = `Merhaba, AEK Yayıncılık'ta yayınlanan "${book.Title}" kitabını satın almak istiyorum. ISBN: ${book.ISBN}`;
    const whatsappUrl = `https://wa.me/905352384680?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -6 }}
      className="bg-[#111111] rounded-none border border-white/5 overflow-hidden shadow-2xl transition-all duration-300 flex flex-col h-full group"
    >
      {/* Cover Image Area with Overlay */}
      <div className="relative aspect-[3/4] bg-black overflow-hidden shrink-0 flex items-center justify-center p-6 border-b border-white/5">
        <div className="absolute inset-0 bg-radial-to-b from-transparent to-black/80 group-hover:opacity-0 transition-opacity duration-300" />
        
        {/* Book shadow depth simulation */}
        <div className="relative z-10 w-full h-full max-w-[170px] max-h-[220px] transition-transform duration-500 group-hover:scale-105 shadow-2xl rounded-none">
          <img
            src={book.CoverImage || 'https://placehold.co/360x480/111111/ffffff'}
            alt={book.Title}
            className="w-full h-full object-cover rounded-none pointer-events-none"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const fallback = 'https://placehold.co/360x480/111111/ffffff';
              if (e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
          />
          {/* Virtual book spine highlight */}
          <div className="absolute top-0 bottom-0 left-0 w-2.5 bg-linear-to-r from-black/50 via-white/5 to-transparent" />
        </div>

        {/* Floating Category Badge */}
        {book.CategoryName && (
          <span className="absolute top-3 left-3 z-20 px-2.5 py-1 bg-amber-500 text-black text-[9px] uppercase font-mono tracking-[0.15em] font-bold">
            {book.CategoryName}
          </span>
        )}

        {/* Hover Quick Action Panel */}
        <div className="absolute inset-0 bg-black/90 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 p-4">
          <button
            id={`book-quick-view-btn-${book.Id}`}
            onClick={() => onViewDetails(book.Id)}
            className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-black rounded-none text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>Detayları İncele</span>
          </button>
          
          {book.PDFPreview && (
            <button
              id={`book-quick-pdf-btn-${book.Id}`}
              onClick={() => onViewDetails(book.Id)}
              className="w-full py-3 px-4 bg-transparent border border-white/10 text-white hover:text-amber-500 hover:border-amber-500 rounded-none text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              <span>Ön Okuma PDF</span>
            </button>
          )}

          <button
            id={`book-quick-buy-btn-${book.Id}`}
            onClick={handleBuyBook}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-none text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Satın Al</span>
          </button>
        </div>
      </div>

      {/* Book Metadata details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <span className="block text-amber-500 text-[10px] font-mono tracking-widest uppercase font-bold">
            {book.AuthorName || 'Yükleniyor...'}
          </span>
          <h3 className="font-serif text-lg font-bold text-white leading-tight group-hover:text-amber-500 transition-colors duration-300 line-clamp-2 uppercase tracking-tight">
            {book.Title}
          </h3>
        </div>

        <div className="pt-4 border-t border-white/5 mt-4 flex items-center justify-between">
          <span className="text-[10px] text-white/40 font-mono">
            ISBN: {book.ISBN.split('-').slice(2).join('-') || book.ISBN}
          </span>
          <button
            id={`book-card-link-btn-${book.Id}`}
            onClick={() => onViewDetails(book.Id)}
            className="text-xs font-bold tracking-widest uppercase text-amber-500 group-hover:text-amber-400 flex items-center gap-1 cursor-pointer focus:outline-none"
          >
            <span>İncele</span>
            <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default BookCard;
