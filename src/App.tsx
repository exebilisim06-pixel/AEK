/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Mail, Phone, MapPin, Search, Calendar, ChevronRight, 
  Sparkles, ShieldAlert, KeyRound, ArrowRight, Library, Feather, 
  HelpCircle, Scale, Scroll, Eye, BookMarked, Quote
} from 'lucide-react';

import { Book, Author, Category, News, Announcement, SliderItem, GalleryItem, Settings } from './types';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroSlider from './components/HeroSlider';
import BookCard from './components/BookCard';
import BookDetailsModal from './components/BookDetailsModal';
import ContactForm from './components/ContactForm';
import AdminPanel from './components/AdminPanel';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  // Routing & Dialog view states
  const [view, setView] = React.useState<string>(() => {
    const p = window.location.pathname;
    if (p === '/yonetici' || p === '/admin') return 'admin';
    const cleanPath = p.replace(/\/+$/, '').substring(1);
    const validViews = ['kitaplar', 'yazarlar', 'duyurular', 'makaleler', 'iletisim', 'hakkimizda', 'yayin-ilkeleri', 'kvkk', 'gizlilik-politikasi', 'cerez-politikasi'];
    if (validViews.includes(cleanPath)) return cleanPath;
    return 'home';
  });
  const [selectedBookId, setSelectedBookId] = React.useState<number | null>(null);

  // Synchronize state view to browser URL pathname
  React.useEffect(() => {
    const currentPath = window.location.pathname;
    const targetPath = view === 'home' ? '/' : `/${view === 'admin' ? 'yonetici' : view}`;
    if (currentPath !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  }, [view]);

  // Listen to browser back/forward buttons
  React.useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname;
      if (p === '/yonetici' || p === '/admin') {
        setView('admin');
      } else if (p === '/' || p === '') {
        setView('home');
      } else {
        const cleanPath = p.replace(/\/+$/, '').substring(1);
        setView(cleanPath);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Database models fetched dynamically
  const [books, setBooks] = React.useState<(Book & { CategoryName?: string; AuthorName?: string; AuthorBiography?: string })[]>([]);
  const [authors, setAuthors] = React.useState<Author[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [news, setNews] = React.useState<News[]>([]);
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [slider, setSlider] = React.useState<SliderItem[]>([]);
  const [gallery, setGallery] = React.useState<GalleryItem[]>([]);
  const [settings, setSettings] = React.useState<Settings | null>(null);

  // Interaction search states
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<number | null>(null);
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [galleryCategory, setGalleryCategory] = React.useState<string>('all');

  // Admin session authentication states
  const [adminToken, setAdminToken] = React.useState<string | null>(localStorage.getItem('aek_admin_token'));
  const [adminUser, setAdminUser] = React.useState<{ Id: number; Name: string; Email: string; Role: string } | null>(null);
  const [loginEmail, setLoginEmail] = React.useState('');
  const [loginPassword, setLoginPassword] = React.useState('');
  const [loginError, setLoginError] = React.useState<string | null>(null);
  const [loginLoading, setLoginLoading] = React.useState(false);

  // Global initial loaders
  React.useEffect(() => {
    fetchGlobalData();
  }, []);

  React.useEffect(() => {
    if (adminToken) {
      validateAdminSession(adminToken);
    } else {
      setAdminUser(null);
    }
  }, [adminToken]);

  const fetchGlobalData = async () => {
    try {
      const [booksRes, authorsRes, categoriesRes, newsRes, annRes, sliderRes, galleryRes, settingsRes] = await Promise.all([
        fetch(`${API_BASE}/api/books`),
        fetch(`${API_BASE}/api/authors`),
        fetch(`${API_BASE}/api/categories`),
        fetch(`${API_BASE}/api/news`),
        fetch(`${API_BASE}/api/announcements`),
        fetch(`${API_BASE}/api/sliders`),
        fetch(`${API_BASE}/api/gallery`),
        fetch(`${API_BASE}/api/settings`)
      ]);

      if (booksRes.ok) setBooks(await booksRes.json());
      if (authorsRes.ok) setAuthors(await authorsRes.json());
      if (categoriesRes.ok) setCategories(await categoriesRes.json());
      if (newsRes.ok) setNews(await newsRes.json());
      if (annRes.ok) setAnnouncements(await annRes.json());
      if (sliderRes.ok) setSlider(await sliderRes.json());
      if (galleryRes.ok) setGallery(await galleryRes.json());
      if (settingsRes.ok) setSettings(await settingsRes.json());
    } catch (err) {
      console.error('Error fetching portal data:', err);
    }
  };

  const validateAdminSession = async (token: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/session`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.Email) {
        setAdminUser(data);
      } else {
        // Clear stale credentials
        handleLogout();
      }
    } catch {
      handleLogout();
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Giriş yapılamadı.');
      }

      localStorage.setItem('aek_admin_token', data.token);
      setAdminToken(data.token);
      setLoginEmail('');
      setLoginPassword('');
    } catch (err: any) {
      setLoginError(err.message || 'E-posta veya şifre hatalı.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('aek_admin_token');
    setAdminToken(null);
    setAdminUser(null);
    setView('home');
  };

  // Filtered books search computation
  const filteredBooks = books.filter(b => {
    const matchesCategory = selectedCategoryId ? b.CategoryId === selectedCategoryId : true;
    const matchesSearch = b.Title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (b.AuthorName && b.AuthorName.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          b.ISBN.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const featuredBooks = books.filter(b => b.Featured);

  const getSelectedBookDetails = () => {
    if (!selectedBookId) return null;
    const b = books.find(item => item.Id === selectedBookId);
    if (!b) return null;
    const authorObj = authors.find(a => a.Id === b.AuthorId);
    return {
      ...b,
      AuthorBiography: authorObj?.Biography || 'Biyografi bulunamadı.'
    };
  };

  // If administrator is authenticated and active, render the dedicated admin dashboard alone without public headers & footers
  if (view === 'admin' && adminUser) {
    return (
      <AdminPanel 
        token={adminToken || ''} 
        onLogout={handleLogout} 
        user={adminUser}
        onSettingsUpdate={fetchGlobalData}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-white font-sans antialiased selection:bg-amber-500 selection:text-black">
      
      {/* Dynamic Navigation Bar Component */}
      <Navbar 
        currentView={view} 
        setView={setView} 
        settings={settings} 
        adminLoggedIn={!!adminUser} 
      />

      {/* Main Body content with Page Views switches */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          
          {/* --- VIEW: HOME PAGE --- */}
          {view === 'home' && (
            <motion.div
              key="home-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-16 pb-16"
            >
              {/* Premium Hero Slider SliderItem Carousel */}
              <HeroSlider slides={slider} setView={setView} />

              {/* Dynamic Scrolling Headlines / Announcements strip */}
              {announcements.length > 0 && (
                <div className="bg-[#0c0c0c] text-amber-500 py-3.5 border-y border-white/5 font-mono text-[11px] font-semibold tracking-wider overflow-hidden">
                  <div className="max-w-7xl mx-auto px-4 flex items-center gap-6">
                    <span className="bg-amber-500 text-black px-2.5 py-0.5 rounded-none text-[9px] uppercase font-black shrink-0 animate-pulse">
                      DUYURU
                    </span>
                    <marquee className="cursor-pointer" scrollamount="4">
                      {announcements.map((ann, idx) => (
                        <span key={ann.Id} className="mr-16">
                          ✦ {ann.Title}: {ann.Content} ({ann.EndDate} tarihine kadar geçerlidir)
                        </span>
                      ))}
                    </marquee>
                  </div>
                </div>
              )}

              {/* Editorial / Corporate Core Pitch block */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-5 space-y-6">
                    <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold block">
                      Köklerimiz ve Vizyonumuz
                    </span>
                    <h2 className="font-serif text-4xl sm:text-5xl font-light text-white leading-[1.1] tracking-tighter uppercase">
                      Geleceğin <span className="font-serif italic text-amber-500">Klasiklerini</span>, Akademik Titizlikle Hazırlıyoruz
                    </h2>
                    <p className="text-white/60 text-sm leading-relaxed font-sans">
                      AEK Yayıncılık olarak, kurumsal yayınevi geleneğimizin ışığında; sosyoloji, tarih, felsefe ve hukuk felsefesi başta olmak üzere akademik derinliği yüksek yayınlar üretmekteyiz. Her bir eseri birincil arşiv analizleri, hakem kurulu denetimleri ve editoryal süreçlerden geçirerek kütüphanenize kazandırıyoruz.
                    </p>
                    <div className="pt-2">
                      <button
                        id="home-learn-more-btn"
                        onClick={() => setView('hakkimizda')}
                        className="inline-flex items-center gap-2 text-white hover:text-amber-500 font-extrabold text-xs uppercase tracking-widest group cursor-pointer focus:outline-none border-b border-white/20 pb-1 hover:border-amber-500 transition-all"
                      >
                        <span>Yayın İlkelerimizi Keşfedin</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform text-amber-500" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="p-8 bg-[#111111] rounded-none border border-white/5 shadow-2xl space-y-4 hover:border-amber-500/20 transition-all duration-300">
                      <div className="h-10 w-10 bg-amber-500/10 text-amber-500 rounded-none flex items-center justify-center">
                        <Library className="h-5 w-5" />
                      </div>
                      <h4 className="font-serif font-bold text-white text-lg uppercase tracking-tight">Hakemli Yayın Süreci</h4>
                      <p className="text-white/50 text-xs leading-relaxed">Akademik eserlerimiz, alanında yetkin üniversite akademisyenlerinden oluşan yayın kurulumuz ve kör hakem süreciyle değerlendirilir.</p>
                    </div>

                    <div className="p-8 bg-[#111111] rounded-none border border-white/5 shadow-2xl space-y-4 hover:border-amber-500/20 transition-all duration-300">
                      <div className="h-10 w-10 bg-amber-500/10 text-amber-500 rounded-none flex items-center justify-center">
                        <Feather className="h-5 w-5" />
                      </div>
                      <h4 className="font-serif font-bold text-white text-lg uppercase tracking-tight">Prestijli Tasarım</h4>
                      <p className="text-white/50 text-xs leading-relaxed">Eserlerin cilt kalitesinden mizanpajına, kapak tasarımından kâğıt kalitesine kadar her detay kurumsal kimliğimize yakışır şekilde tasarlanır.</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Staggered Featured Books Catalog shelf */}
              <section className="bg-[#0a0a0a] py-20 border-y border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-xl mx-auto mb-16">
                    <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold">Seçkin Yayınlarımız</span>
                    <h2 className="font-serif text-4xl font-light text-white uppercase tracking-tighter mt-3">Öne Çıkan Eserler</h2>
                    <p className="text-white/50 text-xs mt-3 leading-relaxed">Yayın kurulumuz tarafından titizlikle seçilen, son dönemin en çok ses getiren akademik ve edebi başlıkları.</p>
                  </div>

                  {featuredBooks.length === 0 ? (
                    <div className="text-center py-12 border border-white/5 bg-[#111111]/40 rounded-none max-w-md mx-auto">
                      <p className="text-stone-500 text-xs font-mono">Henüz öne çıkan bir eser eklenmemiştir.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                      {featuredBooks.slice(0, 4).map((book) => (
                        <BookCard
                          key={book.Id}
                          book={book}
                          onViewDetails={(id) => setSelectedBookId(id)}
                        />
                      ))}
                    </div>
                  )}

                  <div className="text-center mt-16">
                    <button
                      id="home-view-all-books-btn"
                      onClick={() => setView('kitaplar')}
                      className="inline-flex items-center justify-center px-8 py-4 bg-amber-500 text-black font-extrabold text-xs uppercase tracking-widest rounded-none hover:bg-amber-400 hover:scale-105 hover:shadow-[0_10px_30px_rgba(245,158,11,0.2)] transition-all cursor-pointer focus:outline-none"
                    >
                      Tüm Kataloğu Gör
                    </button>
                  </div>
                </div>
              </section>

              {/* Circular Authors Carousel / Segment list */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="text-center max-w-xl mx-auto mb-16">
                  <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold">Geniş Akademisyen Kadromuz</span>
                  <h2 className="font-serif text-4xl font-light text-white uppercase tracking-tighter mt-3">Değerli Yazarımız</h2>
                </div>

                {authors.length === 0 ? (
                  <div className="text-center py-12 border border-white/5 bg-[#111111]/40 rounded-none max-w-md mx-auto">
                    <p className="text-stone-500 text-xs font-mono">Değerli yazarımızın bilgileri yakında eklenecektir.</p>
                  </div>
                ) : (
                  <div className={`grid grid-cols-1 ${authors.length === 1 ? 'sm:grid-cols-1' : authors.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-8 justify-center`}>
                    {authors.slice(0, 3).map((author) => {
                      const authorBooksCount = books.filter(b => b.AuthorId === author.Id).length;
                      return (
                        <div key={author.Id} className="bg-[#111111] p-8 rounded-none border border-white/5 text-center flex flex-col items-center justify-between shadow-2xl hover:border-amber-500/20 transition-all duration-300">
                          <div className="space-y-5 flex flex-col items-center">
                            <img 
                              src={author.Photo} 
                              alt={author.Name} 
                              className="h-24 w-24 rounded-full object-cover border-2 border-amber-500 shadow-2xl"
                            />
                            <div>
                              <h4 className="font-serif font-bold text-white text-lg uppercase tracking-tight">{author.Name}</h4>
                              <span className="text-[9px] font-mono text-amber-500 block uppercase mt-1 tracking-widest font-semibold">{authorBooksCount} Eser Yayınlandı</span>
                            </div>
                            <p className="text-white/50 text-xs leading-relaxed line-clamp-3">
                              {author.Biography}
                            </p>
                          </div>
                          <button
                            id={`author-details-btn-${author.Id}`}
                            onClick={() => setView('yazarlar')}
                            className="mt-6 text-[10px] uppercase tracking-widest font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1.5 cursor-pointer focus:outline-none border-b border-transparent hover:border-amber-400 pb-0.5 transition-all"
                          >
                            <span>Biyografiyi Oku</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

            </motion.div>
          )}

          {/* --- VIEW: ABOUT US --- */}
          {view === 'hakkimizda' && (
            <motion.div
              key="about-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="max-w-4xl mx-auto px-4 py-16 space-y-12"
            >
              <div className="text-center space-y-3">
                <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold block">AEK Yayıncılık</span>
                <h1 className="font-serif text-4xl sm:text-5xl font-light text-white uppercase tracking-tighter">Kurumsal Profil & Tarihçe</h1>
                <p className="text-white/50 text-sm max-w-lg mx-auto">Yayınevimiz geçmişin birikimini ve bugünün bilimsel üretimlerini geleceğe taşımak amacıyla kurulmuş bağımsız akademik bir kuruluştur.</p>
              </div>

              <div className="max-w-none text-white/70 text-sm leading-relaxed space-y-8 font-sans">
                <p>
                  AEK Yayıncılık, temelleri atıldığı ilk günden itibaren bilimsel etik kurallara bağlılık, özgün ve nitelikli içerik üretimi, küresel standartlarda editoryal titizlik prensipleriyle hareket etmiştir. Sosyoloji, Tarih, Felsefe, Kamu Yönetimi, Hukuk, Siyaset Bilimi ve İktisat başta olmak üzere sosyal bilimlerin her dalında prestijli telif ve tercüme eserleri Türkçe literatüre kazandırmayı milli ve akademik bir görev bilmekteyiz.
                </p>
                
                <div className="p-8 bg-[#111111] rounded-none border border-white/5 flex gap-5 my-10">
                  <Quote className="h-10 w-10 text-amber-500 shrink-0 opacity-50" />
                  <p className="font-serif italic text-white/90 text-sm leading-relaxed">
                    "Bir toplumun entelektüel seviyesi, kütüphanelerindeki akademik çalışmaların bağımsızlığı ve derinliği ile ölçülür. AEK olarak, bu bağımsızlığın ve derinliğin güvenilir bir taşıyıcısı olmanın haklı gururunu taşıyoruz."
                  </p>
                </div>

                <div className="space-y-4">
                  <h3 className="font-serif text-xl font-bold text-white uppercase tracking-wider border-l-2 border-amber-500 pl-3">Misyonumuz</h3>
                  <p>
                    Üniversitelerimizin, araştırma enstitülerimizin ve bağımsız bilim insanlarımızın gerçekleştirdiği nitelikli araştırmaları, geniş kitlelerle buluşturarak toplumsal aydınlanmaya katkı sağlamak. Akademik kariyerinin başındaki genç araştırmacılardan kıdemli profesörlere kadar geniş bir yazar yelpazesine, fikirlerini özgürce ve bilimsel disiplinle sunabilecekleri güvenilir bir zemin sunmak.
                  </p>
                </div>

                <div className="space-y-4">
                  <h3 className="font-serif text-xl font-bold text-white uppercase tracking-wider border-l-2 border-amber-500 pl-3">Vizyonumuz</h3>
                  <p>
                    Gerek yurt içinde gerekse uluslararası alanda akademik prestijiyle tanınan, referans gösterilen bir yayın markası haline gelmek. Teknolojinin getirdiği imkanlarla dijital yayıncılık, e-kitap ve sesli kitap alanlarında da öncü adımlar atarak bilgiyi her an, herkes için erişilebilir kılmak.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* --- VIEW: BOOKS CATALOG --- */}
          {view === 'kitaplar' && (
            <motion.div
              key="books-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
            >
              <div className="flex flex-col md:flex-row items-start justify-between gap-6 pb-6 border-b border-white/10 mb-8">
                <div>
                  <h1 className="font-serif text-3xl font-light text-white uppercase tracking-tighter">Kitap Kataloğu</h1>
                  <p className="text-white/50 text-xs mt-1">Eserleri filtreleyin, arama yapın ve ön okuma kitapçıklarını ücretsiz indirin.</p>
                </div>

                {/* Real-time search query bar */}
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                  <input
                    id="catalog-search-input"
                    type="text"
                    placeholder="Kitap başlığı, yazar veya ISBN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 rounded-none border border-white/10 bg-[#111111] text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Sidebar filter options plus book results container */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left side category filter list */}
                <div className="lg:col-span-3 space-y-4">
                  <div className="bg-[#111111] rounded-none border border-white/5 p-5 shadow-2xl">
                    <h3 className="font-serif text-xs font-bold text-white pb-3 border-b border-white/5 uppercase tracking-[0.2em]">
                      Kategoriler
                    </h3>
                    <div className="mt-4 space-y-1">
                      <button
                        id="category-filter-all"
                        onClick={() => setSelectedCategoryId(null)}
                        className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                          selectedCategoryId === null 
                            ? 'bg-amber-500 text-black font-black' 
                            : 'text-white/70 hover:bg-white/5 hover:text-amber-500'
                        }`}
                      >
                        Tüm Kategoriler ({books.length})
                      </button>
                      {categories.map((cat) => {
                        const count = books.filter(b => b.CategoryId === cat.Id).length;
                        return (
                          <button
                            id={`category-filter-${cat.Id}`}
                            key={cat.Id}
                            onClick={() => setSelectedCategoryId(cat.Id)}
                            className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-between cursor-pointer ${
                              selectedCategoryId === cat.Id 
                                ? 'bg-amber-500 text-black font-black' 
                                : 'text-white/70 hover:bg-white/5 hover:text-amber-500'
                            }`}
                          >
                            <span>{cat.Name}</span>
                            <span className="text-[10px] opacity-60 font-mono">({count})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right side books display list */}
                <div className="lg:col-span-9">
                  {filteredBooks.length === 0 ? (
                    <div className="py-24 text-center space-y-4 bg-[#111111] rounded-none border border-white/5 shadow-2xl">
                      <HelpCircle className="h-10 w-10 text-white/20 mx-auto" />
                      <h4 className="font-serif text-lg font-bold text-white uppercase tracking-tight">Hiçbir Eser Bulunamadı</h4>
                      <p className="text-white/40 text-xs max-w-sm mx-auto leading-relaxed">Aradığınız kriterlere uygun bir yayın bulunmamaktadır. Lütfen anahtar kelimeyi değiştirmeyi veya filtreyi sıfırlamayı deneyin.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {filteredBooks.map((book) => (
                        <BookCard
                          key={book.Id}
                          book={book}
                          onViewDetails={(id) => setSelectedBookId(id)}
                        />
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {/* --- VIEW: AUTHORS LIST --- */}
          {view === 'yazarlar' && (
            <motion.div
              key="authors-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto px-4 py-12 space-y-12"
            >
              <div className="text-center space-y-3">
                <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold block">Yayın Kadromuz</span>
                <h1 className="font-serif text-4xl sm:text-5xl font-light text-white uppercase tracking-tighter">Değerli Yazarlarımız</h1>
                <p className="text-white/50 text-sm max-w-md mx-auto">Akademik çalışmalarıyla yayınevimize ve literatüre can veren değerli bilim insanları ve araştırmacılar.</p>
              </div>

              {authors.length === 0 ? (
                <div className="py-24 text-center space-y-4 bg-[#111111] rounded-none border border-white/5 shadow-2xl max-w-md mx-auto">
                  <HelpCircle className="h-10 w-10 text-white/20 mx-auto" />
                  <h4 className="font-serif text-lg font-bold text-white uppercase tracking-tight">Yazar Bulunamadı</h4>
                  <p className="text-white/40 text-xs max-w-sm mx-auto leading-relaxed">Yayınevimize kayıtlı yazar bilgisi bulunmamaktadır.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {authors.map((author) => {
                    const authorBooks = books.filter(b => b.AuthorId === author.Id);
                    return (
                      <div key={author.Id} className="bg-[#111111] rounded-none border border-white/5 p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row gap-8 items-start">
                        <img 
                          src={author.Photo} 
                          alt={author.Name} 
                          className="h-28 w-28 rounded-none object-cover border border-white/10 shadow-2xl shrink-0 mx-auto sm:mx-0"
                        />
                        <div className="space-y-4 flex-1 text-center sm:text-left">
                          <div>
                            <h3 className="font-serif text-2xl font-bold text-white uppercase tracking-tight">{author.Name}</h3>
                            <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest block mt-1">Akademisyen & Yazar</span>
                          </div>
                          <p className="text-white/70 text-xs leading-relaxed whitespace-pre-wrap">
                            {author.Biography}
                          </p>
                          
                          {authorBooks.length > 0 && (
                            <div className="pt-4 border-t border-white/5">
                              <span className="block text-[9px] font-mono text-white/40 uppercase mb-2.5 tracking-wider">Yayınlanmış Eserleri:</span>
                              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                                {authorBooks.map(b => (
                                  <button
                                    id={`author-book-link-${b.Id}`}
                                    key={b.Id}
                                    onClick={() => setSelectedBookId(b.Id)}
                                    className="px-3 py-1.5 rounded-none bg-white/5 border border-white/10 hover:bg-amber-500 hover:text-black hover:border-amber-500 text-[10px] font-bold text-white/80 transition-all cursor-pointer"
                                  >
                                    {b.Title}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* --- VIEW: ANNOUNCEMENTS & NEWS LIST --- */}
          {view === 'duyurular' && (
            <motion.div
              key="duyurular-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-5xl mx-auto px-4 py-12 space-y-12"
            >
              <div className="text-center space-y-3">
                <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold block">Haberleşme & Basın</span>
                <h1 className="font-serif text-4xl sm:text-5xl font-light text-white uppercase tracking-tighter">Duyuru ve Haberler</h1>
                <p className="text-white/50 text-sm max-w-md mx-auto">Yayınevimiz hakkındaki en son gelişmeler, etkinlik takvimleri ve fuar duyuruları.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* News segment */}
                <div className="lg:col-span-8 space-y-8">
                  <h3 className="font-serif text-lg font-bold text-white pb-2 border-b border-white/10 uppercase tracking-wider">
                    Basın Bültenleri & Yayın Haberleri
                  </h3>
                  {news.length === 0 ? (
                    <p className="text-white/40 font-mono text-xs">Aktif haber bülteni bulunmamaktadır.</p>
                  ) : (
                    <div className="space-y-6">
                      {news.map((item) => (
                        <div key={item.Id} className="bg-[#111111] rounded-none border border-white/5 overflow-hidden shadow-2xl flex flex-col sm:flex-row">
                          <img src={item.CoverImage} alt={item.Title} className="w-full sm:w-44 aspect-video sm:aspect-square object-cover" />
                          <div className="p-6 flex-1 space-y-3">
                            <span className="block text-[10px] font-mono text-amber-500">{new Date(item.PublishDate).toLocaleDateString('tr-TR')}</span>
                            <h4 className="font-serif font-bold text-white text-lg leading-tight uppercase tracking-tight">{item.Title}</h4>
                            <p className="text-white/60 text-xs leading-relaxed line-clamp-2">{item.Summary}</p>
                            {item.Content && (
                              <div 
                                className="text-white/80 text-xs leading-relaxed font-sans line-clamp-3 bg-white/5 p-3 rounded-none border border-white/5"
                                dangerouslySetInnerHTML={{ __html: item.Content }}
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sidebar announcements list */}
                <div className="lg:col-span-4 space-y-6">
                  <h3 className="font-serif text-lg font-bold text-white pb-2 border-b border-white/10 uppercase tracking-wider">
                    Güncel Duyurular
                  </h3>
                  {announcements.length === 0 ? (
                    <p className="text-white/40 font-mono text-xs">Yayında aktif duyuru bulunmamaktadır.</p>
                  ) : (
                    <div className="space-y-4">
                      {announcements.map((ann) => (
                        <div key={ann.Id} className="p-5 bg-[#111111] border border-white/5 rounded-none shadow-2xl space-y-3">
                          <span className="text-[9px] font-mono text-amber-500 font-bold uppercase tracking-widest flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>Son Gün: {ann.EndDate}</span>
                          </span>
                          <h4 className="font-serif font-bold text-white text-sm leading-snug uppercase tracking-tight">{ann.Title}</h4>
                          <p className="text-white/60 text-xs leading-relaxed">{ann.Content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {view === 'makaleler' && (
            <motion.div
              key="makaleler-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="max-w-6xl mx-auto px-4 py-12 space-y-12"
            >
              <div className="text-center space-y-3">
                <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold block">AEK Yayıncılık Makaleleri</span>
                <h1 className="font-serif text-4xl sm:text-5xl font-light text-white uppercase tracking-tighter">Akademik Makaleler</h1>
                <p className="text-white/50 text-sm max-w-md mx-auto">Yayınevimizin yayın dünyası ve akademik bakış açısını derinlemesine aktardığımız makaleler.</p>
              </div>

              {news.length === 0 ? (
                <div className="py-24 text-center bg-[#111111] border border-white/10 rounded-none shadow-2xl">
                  <p className="text-white/40 text-xs font-mono">Henüz makale eklenmemiştir. Lütfen daha sonra tekrar kontrol edin.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-8">
                  {news.map((article) => (
                    <article key={article.Id} className="bg-[#111111] rounded-none border border-white/5 overflow-hidden shadow-2xl">
                      <div className="overflow-hidden">
                        <img src={article.CoverImage} alt={article.Title} className="w-full h-56 object-cover" />
                      </div>
                      <div className="p-6 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <span className="text-[10px] font-mono text-amber-500 uppercase tracking-[0.3em]">{new Date(article.PublishDate).toLocaleDateString('tr-TR')}</span>
                          <span className="text-[10px] font-mono text-white/50 uppercase tracking-[0.3em]">Makaleler</span>
                        </div>
                        <h2 className="font-serif text-2xl font-bold text-white uppercase tracking-tight">{article.Title}</h2>
                        <p className="text-white/60 text-sm leading-relaxed line-clamp-3">{article.Summary}</p>
                        {article.Content && (
                          <div className="text-white/80 text-sm leading-relaxed font-sans prose prose-invert max-w-none"
                            dangerouslySetInnerHTML={{ __html: article.Content }}
                          />
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* --- VIEW: CONTACT PAGE --- */}
          {view === 'iletisim' && (
            <motion.div
              key="iletisim-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="max-w-6xl mx-auto px-4 py-16 space-y-12"
            >
              <div className="text-center space-y-3">
                <span className="text-amber-500 font-mono text-xs uppercase tracking-[0.3em] font-bold block">İrtibat ve Başvuru</span>
                <h1 className="font-serif text-4xl sm:text-5xl font-light text-white uppercase tracking-tighter">Bizimle İletişime Geçin</h1>
                <p className="text-white/50 text-sm max-w-md mx-auto">Duygu, düşünce, öneri dosyalarınız ve yayın başvurularınız için her zaman açığız.</p>
              </div>

              {/* Dynamic ContactForm component */}
              <ContactForm settings={settings} />
            </motion.div>
          )}

          {/* --- VIEW: KVKK POLICY --- */}
          {view === 'kvkk' && (
            <motion.div
              key="kvkk-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-3xl mx-auto px-4 py-16 space-y-8"
            >
              <h1 className="font-serif text-3xl font-light text-white uppercase tracking-tighter border-b border-white/10 pb-4">KVKK Aydınlatma Metni</h1>
              <div className="text-white/70 text-xs leading-relaxed space-y-6 font-sans">
                <p>AEK Yayıncılık olarak kişisel verilerinizin güvenliğine büyük önem veriyoruz. 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında veri sorumlusu sıfatıyla, ziyaretçilerimizin, yazarlarımızın ve iş ortaklarımızın kişisel verilerini yasal sınırlar dahilinde işlemekteyiz.</p>
                <p>Kişisel verileriniz, yayınevimiz tarafından sunulan akademik hizmetlerin, basılı ve dijital eser dağıtım süreçlerinin yürütülmesi, iletişim formları vasıtasıyla gelen taleplerin yanıtlanması ve yasal yükümlülüklerin yerine getirilmesi amacıyla kaydedilmektedir.</p>
                <p>Veri sahibi olarak KVKK'nın 11. maddesinde belirtilen haklarınızı (verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini talep etme, silinmesini isteme vb.) kullanmak üzere info@aekyayincilik.com adresi üzerinden bizimle irtibata geçebilirsiniz.</p>
              </div>
            </motion.div>
          )}

          {/* --- VIEW: GİZLİLİK POLİTİKASI --- */}
          {view === 'gizlilik-politikasi' && (
            <motion.div
              key="gizlilik-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-3xl mx-auto px-4 py-16 space-y-6"
            >
              <h1 className="font-serif text-3xl font-light text-white uppercase tracking-tighter border-b border-white/10 pb-4">Gizlilik Sözleşmesi</h1>
              <div className="text-white/70 text-xs leading-relaxed space-y-6 font-sans">
                <p>Bu gizlilik politikası, AEK Yayıncılık web portalını kullanan tüm okurların ve yazarların verilerinin gizliliğini korumak amacıyla hazırlanmıştır.</p>
                <p>Web sitemiz üzerinden paylaştığınız ad, soyad, e-posta, telefon ve mesaj içerikleri kesinlikle üçüncü şahıs veya reklam şirketleriyle paylaşılmaz. Bilgiler sadece yayın ön başvuruları veya sorulan sorulara yanıt verilmesi amacıyla sunucularımızda güvenle saklanır.</p>
              </div>
            </motion.div>
          )}

          {/* --- VIEW: ÇEREZ POLİTİKASI --- */}
          {view === 'cerez-politikasi' && (
            <motion.div
              key="cerez-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-3xl mx-auto px-4 py-16 space-y-6"
            >
              <h1 className="font-serif text-3xl font-light text-white uppercase tracking-tighter border-b border-white/10 pb-4">Çerez Politikası</h1>
              <div className="text-white/70 text-xs leading-relaxed space-y-6 font-sans">
                <p>AEK Yayıncılık web portalında, kullanıcı deneyimini artırmak, site trafiğini analiz etmek ve tercihlerinizi hatırlamak amacıyla çerezler (cookies) kullanılmaktadır.</p>
                <p>Sitemizi kullanmaya devam ederek çerezlerin cihazınızda saklanmasını kabul etmiş olursunuz. Çerez ayarlarını internet tarayıcınızın ayarlar menüsünden her zaman değiştirebilirsiniz.</p>
              </div>
            </motion.div>
          )}

          {/* --- VIEW: YAYIN İLKELERİ --- */}
          {view === 'yayin-ilkeleri' && (
            <motion.div
              key="ilkeler-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-3xl mx-auto px-4 py-16 space-y-8"
            >
              <h1 className="font-serif text-3xl font-light text-white uppercase tracking-tighter border-b border-white/10 pb-4">Yayın İlkeleri & Hakem Süreci</h1>
              <div className="text-white/70 text-xs leading-relaxed space-y-6 font-sans">
                <p>AEK Yayıncılık, akademik yayıncılıkta yüksek kalite ve uluslararası indeksleme kriterlerini benimsemiştir. Bu doğrultuda tüm yayın başvurularımız aşağıdaki aşamalardan geçmektedir:</p>
                <ol className="list-decimal pl-5 space-y-3 font-semibold text-white">
                  <li>Ön Editoryal Kontrol (Biçimsel ve intihal denetimi)</li>
                  <li>Yayın Kurulu İncelemesi (Bilimsel derinlik ve yöntem kontrolü)</li>
                  <li>Çift Kör Hakem Süreci (Konu uzmanı en az iki hakem değerlendirmesi)</li>
                  <li>Son Okuma & Mizanpaj (Türk Dil Kurumu kuralları uyumluluğu ve estetik kapak mizanpajı)</li>
                </ol>
                <p className="pt-4 border-t border-white/5">Bu titiz süreç, basılan her eserin kütüphanenizde hak ettiği kalıcı yeri almasını garanti eder.</p>
              </div>
            </motion.div>
          )}

          {/* --- VIEW: ADMIN CMS AREA --- */}
          {view === 'admin' && (
            <motion.div
              key="admin-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full animate-fade-in"
            >
              {adminUser ? (
                /* Authenticated CMS Dashboard component rendering */
                <AdminPanel 
                  token={adminToken || ''} 
                  onLogout={handleLogout} 
                  user={adminUser}
                  onSettingsUpdate={fetchGlobalData}
                />
              ) : (
                /* Administrator Login screen */
                <div className="min-h-[75vh] flex items-center justify-center bg-[#050505] p-4 font-sans text-xs">
                  <div className="bg-[#111111] rounded-none shadow-2xl border border-white/5 p-8 w-full max-w-sm space-y-6">
                    <div className="text-center space-y-2">
                      <div className="h-12 w-12 rounded-none bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
                        <KeyRound className="h-6 w-6 stroke-[2.2]" />
                      </div>
                      <h2 className="font-serif text-xl font-bold text-white uppercase tracking-tight">Yönetici Girişi</h2>
                      <p className="text-amber-500 text-[9px] font-mono uppercase tracking-[0.2em] font-semibold">Geliştirici & Editör Kimlik Doğrulama</p>
                    </div>

                    {loginError && (
                      <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-200 font-semibold flex items-center gap-2 rounded-none">
                        <ShieldAlert className="h-4.5 w-4.5 text-red-500 shrink-0" />
                        <span>{loginError}</span>
                      </div>
                    )}

                    <form id="admin-login-form" onSubmit={handleLoginSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <label className="font-bold text-white/70 font-mono text-[10px] uppercase tracking-wider block">Kullanıcı Adı</label>
                        <input
                          id="login-email-input"
                          type="text"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="admin"
                          className="w-full px-4 py-3 rounded-none border border-white/10 bg-[#050505] text-white focus:outline-none focus:border-amber-500 font-mono text-xs"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="font-bold text-white/70 font-mono text-[10px] uppercase tracking-wider block">Güvenlik Parolası</label>
                        <input
                          id="login-password-input"
                          type="password"
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-3 rounded-none border border-white/10 bg-[#050505] text-white focus:outline-none focus:border-amber-500 font-mono text-xs"
                        />
                      </div>

                      <button
                        id="login-submit-btn"
                        type="submit"
                        disabled={loginLoading}
                        className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-none shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 tracking-widest uppercase text-[10px]"
                      >
                        {loginLoading && <div className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>}
                        <span>{loginLoading ? 'Yetkilendiriliyor...' : 'Giriş Yap'}</span>
                      </button>
                    </form>

                    <div className="text-center pt-2">
                      <button
                        id="login-back-home-btn"
                        onClick={() => setView('home')}
                        className="text-white/40 hover:text-white font-mono text-[10px] uppercase tracking-wider underline cursor-pointer focus:outline-none"
                      >
                        ← Ana Sayfaya Geri Dön
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Global Book Details Overlay Modal Dialog */}
      <AnimatePresence>
        {selectedBookId && (
          <BookDetailsModal 
            book={getSelectedBookDetails()} 
            onClose={() => setSelectedBookId(null)} 
          />
        )}
      </AnimatePresence>

      {/* Corporate rich footer component */}
      <Footer settings={settings} setView={setView} />

    </div>
  );
}
