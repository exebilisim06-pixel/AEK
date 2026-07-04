/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, BookOpen, Tags, Users, Image as ImageIcon, 
  FileText, Megaphone, Newspaper, Mail, Settings as SettingsIcon, 
  Shield, Activity, Plus, Edit2, Trash2, LogOut, UploadCloud, 
  Check, Eye, Sparkles, AlertCircle, BookCheck, ShieldAlert, X
} from 'lucide-react';
import { 
  Book, Author, Category, News, Announcement, 
  SliderItem, Page, ContactMessage, GalleryItem, 
  Testimonial, Partner, Settings, AdminLog, Admin 
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '';

interface AdminPanelProps {
  token: string;
  onLogout: () => void;
  user: { Id: number; Name: string; Email: string; Role: string } | null;
  onSettingsUpdate: () => void;
}

type TabType = 
  | 'dashboard' | 'books' | 'categories' | 'authors' 
  | 'slider' | 'gallery' | 'pages' | 'announcements' 
  | 'news' | 'messages' | 'settings' | 'admins' 
  | 'roles' | 'logs';

export default function AdminPanel({ token, onLogout, user, onSettingsUpdate }: AdminPanelProps) {
  const [activeTab, setActiveTab] = React.useState<TabType>('dashboard');
  
  // Datasets states
  const [books, setBooks] = React.useState<any[]>([]);
  const [authors, setAuthors] = React.useState<Author[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [slider, setSlider] = React.useState<SliderItem[]>([]);
  const [gallery, setGallery] = React.useState<GalleryItem[]>([]);
  const [pages, setPages] = React.useState<Page[]>([]);
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [news, setNews] = React.useState<News[]>([]);
  const [messages, setMessages] = React.useState<ContactMessage[]>([]);
  const [adminUsers, setAdminUsers] = React.useState<any[]>([]);
  const [logs, setLogs] = React.useState<AdminLog[]>([]);
  const [siteSettings, setSiteSettings] = React.useState<Settings | null>(null);

  // Loading & Action states
  const [loading, setLoading] = React.useState(true);
  const [actionLoading, setActionLoading] = React.useState(false);
  const [feedbackMsg, setFeedbackMsg] = React.useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [aiPrompt, setAiPrompt] = React.useState('');
  const [aiResult, setAiResult] = React.useState('');
  const [aiType, setAiType] = React.useState<'summary' | 'seo'>('summary');
  const [aiLoading, setAiLoading] = React.useState(false);

  // Modal / Form Editor states
  const [activeModal, setActiveModal] = React.useState<'create' | 'edit' | 'view' | null>(null);
  const [selectedItem, setSelectedItem] = React.useState<any | null>(null);
  const [formFields, setFormFields] = React.useState<any>({});
  
  // Custom WYSIWYG Editor text state helper
  const [editorText, setEditorText] = React.useState('');

  // Delete confirmation modal state helper
  const [deleteConfirm, setDeleteConfirm] = React.useState<{ id: number; name: string } | null>(null);

  // Fetch all datasets on mount or tab change
  React.useEffect(() => {
    fetchAllData();
  }, [activeTab]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Base public endpoints
      const [booksRes, authorsRes, catRes, slidesRes, gallRes, pagesRes, annRes, newsRes, settingsRes] = await Promise.all([
        fetch(`${API_BASE}/api/books`),
        fetch(`${API_BASE}/api/authors`),
        fetch(`${API_BASE}/api/categories`),
        fetch(`${API_BASE}/api/sliders`),
        fetch(`${API_BASE}/api/gallery`),
        fetch(`${API_BASE}/api/pages`),
        fetch(`${API_BASE}/api/announcements`),
        fetch(`${API_BASE}/api/news`),
        fetch(`${API_BASE}/api/settings`)
      ]);

      setBooks(await booksRes.json());
      setAuthors(await authorsRes.json());
      setCategories(await catRes.json());
      setSlider(await slidesRes.json());
      setGallery(await gallRes.json());
      setPages(await pagesRes.json());
      setAnnouncements(await annRes.json());
      setNews(await newsRes.json());
      setSiteSettings(await settingsRes.json());

      // Admin restricted endpoints
      if (activeTab === 'messages' || activeTab === 'dashboard') {
        const msgRes = await fetch(`${API_BASE}/api/messages`, { headers });
        if (msgRes.ok) setMessages(await msgRes.json());
      }
      
      if (activeTab === 'logs' || activeTab === 'dashboard') {
        const logRes = await fetch(`${API_BASE}/api/logs`, { headers });
        if (logRes.ok) setLogs(await logRes.json());
      }

      if (activeTab === 'admins') {
        const admRes = await fetch(`${API_BASE}/api/admins`, { headers });
        if (admRes.ok) setAdminUsers(await admRes.json());
      }

    } catch (err) {
      console.error("Error fetching admin panel data", err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Generic File Uploader helper for forms (Cover Images & PDF Previews)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read file as Base64 first
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        const res = await fetch(`${API_BASE}/api/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            filename: file.name,
            base64Data,
            type: file.type
          })
        });
        const data = await res.json();
        if (res.ok && data.url) {
          setFormFields((prev: any) => ({ ...prev, [fieldName]: data.url }));
          showToast('success', `${file.name} başarıyla sunucuya yüklendi.`);
        } else {
          showToast('error', data.error || 'Yükleme başarısız.');
        }
      } catch (err) {
        showToast('error', 'Dosya yükleme ağ hatası.');
      }
    };
    reader.readAsDataURL(file);
  };

  // AI Content assistant query to Gemini model
  const handleAiCopilot = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiResult('');
    try {
      const res = await fetch(`${API_BASE}/api/ai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: aiPrompt, type: aiType })
      });
      const data = await res.json();
      if (res.ok && data.text) {
        setAiResult(data.text);
      } else {
        setAiResult(`AI Hatası: ${data.error || 'İçerik üretilemedi.'}`);
      }
    } catch (err) {
      setAiResult('AI servisiyle bağlantı kurulamadı.');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiResultToForm = (fieldName: string) => {
    if (!aiResult) return;
    setFormFields((prev: any) => ({ ...prev, [fieldName]: aiResult }));
    setEditorText(aiResult);
    showToast('success', 'Yapay zeka içeriği başarıyla form alanına uygulandı!');
  };

  // CRUD API submissions handler
  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    
    // Append editor text into correct HTML field if exists
    let bodyData = { ...formFields };
    if (editorText) {
      if (activeTab === 'pages') bodyData.Content = editorText;
      if (activeTab === 'news') bodyData.Content = editorText;
      if (activeTab === 'announcements') bodyData.Content = editorText;
    }

    try {
      let endpoint = `${API_BASE}/api/${activeTab === 'slider' ? 'sliders' : activeTab}`;
      let method = 'POST';
      let headers: any = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      };

      if (activeModal === 'edit' && selectedItem) {
        endpoint += `/${selectedItem.Id}`;
        method = 'PUT';
      }

      // Special endpoint for general settings
      if (activeTab === 'settings') {
        endpoint = `${API_BASE}/api/settings`;
        method = 'POST';
      }

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(bodyData)
      });

      const data = await res.json();
      if (res.ok) {
        showToast('success', 'Değişiklikler başarıyla kaydedildi.');
        setActiveModal(null);
        setSelectedItem(null);
        setFormFields({});
        setEditorText('');
        onSettingsUpdate();
        fetchAllData();
      } else {
        showToast('error', data.error || 'İşlem başarısız oldu.');
      }
    } catch (err) {
      showToast('error', 'Ağ hatası, işlem yapılamadı.');
    } finally {
      setActionLoading(false);
    }
  };

  // Handles entity removal
  const handleDeleteItem = async (id: number) => {
    setActionLoading(true);
    try {
      const endpoint = `${API_BASE}/api/${activeTab === 'slider' ? 'sliders' : activeTab}/${id}`;
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        showToast('success', 'Öge başarıyla silindi.');
        setDeleteConfirm(null);
        onSettingsUpdate();
        fetchAllData();
      } else {
        showToast('error', data.error || 'Silme işlemi engellendi.');
      }
    } catch (err) {
      showToast('error', 'Silme işlemi sırasında ağ hatası oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setSelectedItem(null);
    setFormFields({});
    setEditorText('');
    
    // Set default keys for tab entities
    if (activeTab === 'books') {
      setFormFields({
        Title: '', AuthorId: authors[0]?.Id || 1, ISBN: '', 
        CategoryId: categories[0]?.Id || 1, PublishDate: new Date().toISOString().split('T')[0], 
        Description: '', CoverImage: '', 
        PDFPreview: '', Featured: false, Active: true
      });
    } else if (activeTab === 'categories') {
      setFormFields({ Name: '', Slug: '' });
    } else if (activeTab === 'authors') {
      setFormFields({ Name: '', Biography: '', Photo: '', SocialLinks: { Twitter: '', LinkedIn: '', Website: '' } });
    } else if (activeTab === 'slider') {
      setFormFields({ Title: '', Subtitle: '', ButtonText: '', ButtonLink: '', Image: '', SortOrder: 1 });
    } else if (activeTab === 'gallery') {
      setFormFields({ Image: '', Title: '', Category: '' });
    } else if (activeTab === 'pages') {
      setFormFields({ Title: '', Slug: '', Content: '', SeoTitle: '', SeoDescription: '' });
    } else if (activeTab === 'announcements') {
      setFormFields({ Title: '', Content: '', StartDate: new Date().toISOString().split('T')[0], EndDate: '' });
    } else if (activeTab === 'news') {
      setFormFields({ Title: '', Slug: '', Summary: '', Content: '', CoverImage: '', PublishDate: new Date().toISOString().split('T')[0] });
    } else if (activeTab === 'admins') {
      setFormFields({ Name: '', Email: '', Password: '', Role: 'Editor', IsActive: true });
    }

    setActiveModal('create');
  };

  const handleOpenEditModal = (item: any) => {
    setSelectedItem(item);
    setFormFields({ ...item });
    if (item.Content) {
      setEditorText(item.Content);
    } else {
      setEditorText('');
    }
    setActiveModal('edit');
  };

  const handleMarkMessageRead = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/messages/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('success', 'Mesaj okundu olarak işaretlendi.');
        fetchAllData();
      }
    } catch {}
  };

  // Verification roles restriction list
  const sidebarTabs: { id: TabType; name: string; icon: any; roles?: string[] }[] = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'books', name: 'Kitap Yönetimi', icon: BookOpen },
    { id: 'categories', name: 'Kategori Yönetimi', icon: Tags },
    { id: 'authors', name: 'Yazar Yönetimi', icon: Users },
    { id: 'slider', name: 'Slider Yönetimi', icon: ImageIcon },
    { id: 'pages', name: 'Sayfa Yönetimi', icon: FileText },
    { id: 'announcements', name: 'Duyuru Yönetimi', icon: Megaphone },
    { id: 'news', name: 'Makaleler', icon: Newspaper },
    { id: 'messages', name: 'Mesaj Yönetimi', icon: Mail },
    { id: 'settings', name: 'Site Ayarları', icon: SettingsIcon },
    { id: 'admins', name: 'Yöneticiler', icon: Shield, roles: ['SuperAdmin'] },
    { id: 'roles', name: 'Rol Yönetimi', icon: Shield, roles: ['SuperAdmin'] },
    { id: 'logs', name: 'Log Yönetimi', icon: Activity, roles: ['SuperAdmin'] },
  ];

  const allowedTabs = sidebarTabs.filter(tab => !tab.roles || tab.roles.includes(user?.Role || ''));

  return (
    <div className="min-h-screen bg-[#090909] text-stone-200 flex flex-col md:flex-row font-sans">
      
      {/* Toast Feedback notifications */}
      {feedbackMsg && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-lg shadow-2xl flex items-center gap-3 text-sm font-medium border backdrop-blur-md animate-slide-in ${
          feedbackMsg.type === 'success' 
            ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200' 
            : 'bg-red-950/90 border-red-500/30 text-red-200'
        }`}>
          {feedbackMsg.type === 'success' ? <Check className="h-5 w-5 text-emerald-400" /> : <AlertCircle className="h-5 w-5 text-red-400" />}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Admin Sidebar Navigation Panel */}
      <aside className="w-full md:w-64 bg-stone-900 text-stone-100 flex flex-col border-r border-stone-800">
        <div className="h-20 border-b border-stone-800 px-6 flex items-center gap-3">
          <div className="h-9 w-9 rounded bg-amber-500 flex items-center justify-center">
            <Shield className="h-5 w-5 text-stone-900" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-stone-100 leading-none">AEK Yayıncılık</h2>
            <span className="text-[10px] text-stone-500 font-mono uppercase tracking-wider">Yönetim Konsolu</span>
          </div>
        </div>

        {/* User Identity profile */}
        <div className="p-4 border-b border-stone-800/60 bg-stone-950/20">
          <p className="text-stone-300 font-semibold text-xs leading-none">{user?.Name}</p>
          <p className="text-stone-500 text-[10px] font-mono leading-none mt-1.5">{user?.Email}</p>
          <span className="inline-block mt-2 px-2 py-0.5 text-[9px] rounded font-semibold font-mono bg-amber-500/10 text-amber-500 uppercase border border-amber-500/20">
            {user?.Role === 'SuperAdmin' ? 'Süper Yönetici' : 'Editör'}
          </span>
        </div>

        {/* Sidebar Nav Buttons */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {allowedTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                id={`sidebar-tab-btn-${tab.id}`}
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setActiveModal(null);
                  setSelectedItem(null);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-xs font-semibold tracking-wide transition-all cursor-pointer focus:outline-none ${
                  isSelected 
                    ? 'bg-amber-500 text-stone-950 shadow-md' 
                    : 'text-stone-400 hover:text-stone-100 hover:bg-stone-800/50'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout action */}
        <div className="p-4 border-t border-stone-800">
          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 border border-stone-800 bg-stone-950/40 text-stone-400 hover:text-stone-100 hover:bg-stone-950 hover:border-red-500/30 transition-all rounded text-xs font-bold cursor-pointer focus:outline-none"
          >
            <LogOut className="h-4 w-4 text-red-500" />
            <span>Güvenli Çıkış</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Contents Grid */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-screen text-stone-200">
        
        {/* Upper Header strip */}
        <header className="flex items-center justify-between pb-6 border-b border-stone-800 mb-6">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
              {sidebarTabs.find(t => t.id === activeTab)?.name}
            </h1>
            <p className="text-stone-400 text-xs mt-1">Yayın kurulu yönetim konsolu genel ayarları ve veri tabanı entegrasyonu.</p>
          </div>
          
          {/* Smart AI copilot quick actions link */}
          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs font-mono text-stone-500">Yönetim Durumu: <span className="text-emerald-500">● Çevrimiçi</span></span>
          </div>
        </header>

        {/* Content Tabs switches */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center space-y-3">
            <div className="h-10 w-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-stone-400 text-sm font-mono">Sunucuya bağlanılıyor, veriler senkronize ediliyor...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left side: Main Content tables */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* --- 1. TAB: DASHBOARD --- */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  {/* Analytic cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="bg-[#121212] p-5 rounded-xl border border-stone-800 shadow-lg flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
                        <BookOpen className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-stone-500 text-[10px] font-mono uppercase tracking-wider">Toplam Kitap</span>
                        <span className="text-2xl font-bold font-mono text-white">{books.length}</span>
                      </div>
                    </div>
                    <div className="bg-[#121212] p-5 rounded-xl border border-stone-800 shadow-lg flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
                        <Users className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-stone-500 text-[10px] font-mono uppercase tracking-wider">Değerli Yazar</span>
                        <span className="text-2xl font-bold font-mono text-white">{authors.length}</span>
                      </div>
                    </div>
                    <div className="bg-[#121212] p-5 rounded-xl border border-stone-800 shadow-lg flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                        <Mail className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-stone-500 text-[10px] font-mono uppercase tracking-wider">Okur Mesajı</span>
                        <span className="text-2xl font-bold font-mono text-white">{messages.length}</span>
                      </div>
                    </div>
                    <div className="bg-[#121212] p-5 rounded-xl border border-stone-800 shadow-lg flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0">
                        <Activity className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="block text-stone-500 text-[10px] font-mono uppercase tracking-wider">Sistem Logu</span>
                        <span className="text-2xl font-bold font-mono text-white">{logs.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity lists */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#121212] p-6 rounded-xl border border-stone-800 shadow-lg">
                      <h3 className="font-serif text-base font-bold text-white mb-4 pb-2 border-b border-stone-800 flex items-center justify-between">
                        <span>Son Gelen İletişim Mesajları</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 uppercase">Gelen Kutusu</span>
                      </h3>
                      {messages.slice(0, 3).length === 0 ? (
                        <p className="text-stone-500 text-xs py-4 text-center font-mono">Mesaj kutusu boş.</p>
                      ) : (
                        <div className="space-y-4">
                          {messages.slice(0, 3).map((msg) => (
                            <div key={msg.Id} className="p-3.5 rounded bg-[#181818] border border-stone-800/80 text-xs">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-stone-200">{msg.Name}</span>
                                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded uppercase ${
                                  msg.IsRead ? 'bg-stone-800 text-stone-400' : 'bg-red-950 text-red-400'
                                }`}>
                                  {msg.IsRead ? 'Okundu' : 'Yeni'}
                                </span>
                              </div>
                              <p className="text-stone-400 font-mono text-[10px]">{msg.Email} • {msg.Subject}</p>
                              <p className="text-stone-300 mt-2 line-clamp-2 italic">"{msg.Message}"</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="bg-[#121212] p-6 rounded-xl border border-stone-800 shadow-lg">
                      <h3 className="font-serif text-base font-bold text-white mb-4 pb-2 border-b border-stone-800 flex items-center justify-between">
                        <span>Son Eklenen Eserler</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-800 text-stone-300 uppercase">Katalog</span>
                      </h3>
                      <div className="space-y-3">
                        {books.slice(0, 3).map((b) => (
                          <div key={b.Id} className="flex items-center gap-3 p-2 rounded hover:bg-[#181818] border border-stone-800/50">
                            <img src={b.CoverImage} alt={b.Title} className="h-11 w-8 object-cover rounded" />
                            <div className="text-xs">
                              <span className="font-bold block text-white line-clamp-1">{b.Title}</span>
                              <span className="text-stone-400 block text-[10px]">{b.AuthorName} • {b.CategoryName}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --- 2. TAB: BOOKS CRUD --- */}
              {activeTab === 'books' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Eser Kataloğu Listesi</h3>
                    <button
                      id="books-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Yeni Kitap Ekle</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-stone-300">
                      <thead className="bg-[#181818] text-stone-400 border-b border-stone-800 uppercase text-[10px] font-mono tracking-wider">
                        <tr>
                          <th className="p-4">Kapak</th>
                          <th className="p-4">Kitap Başlığı / ISBN</th>
                          <th className="p-4">Yazar</th>
                          <th className="p-4">Kategori</th>
                          <th className="p-4 text-center">Öne Çıkan</th>
                          <th className="p-4 text-center">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800">
                        {books.map((b) => (
                          <tr key={b.Id} className="hover:bg-[#1a1a1a] transition-colors">
                            <td className="p-4 shrink-0">
                              <img src={b.CoverImage} alt={b.Title} className="h-12 w-9 object-cover rounded shadow-md" />
                            </td>
                            <td className="p-4">
                              <span className="block font-bold text-white">{b.Title}</span>
                              <span className="block text-stone-400 font-mono text-[10px] mt-0.5">{b.ISBN}</span>
                            </td>
                            <td className="p-4 font-semibold text-stone-300">{b.AuthorName}</td>
                            <td className="p-4">
                              <span className="px-2 py-0.5 rounded bg-stone-800 border border-stone-700 text-stone-300 font-medium text-[10px]">
                                {b.CategoryName}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`inline-block h-2.5 w-2.5 rounded-full ${b.Featured ? 'bg-amber-500 animate-pulse' : 'bg-stone-800'}`} title={b.Featured ? 'Öne Çıkarılmış' : 'Standart'} />
                            </td>
                            <td className="p-4 text-center space-x-2">
                              <button id={`book-edit-btn-${b.Id}`} onClick={() => handleOpenEditModal(b)} className="p-1.5 rounded hover:bg-stone-800 text-amber-500 cursor-pointer" title="Düzenle">
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button id={`book-delete-btn-${b.Id}`} onClick={() => setDeleteConfirm({ id: b.Id, name: b.Title })} className="p-1.5 rounded hover:bg-stone-800 text-red-500 cursor-pointer" title="Sil">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* --- 3. TAB: CATEGORIES CRUD --- */}
              {activeTab === 'categories' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Kitap Kategorileri</h3>
                    <button
                      id="categories-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Kategori Ekle</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-stone-300">
                      <thead className="bg-[#181818] text-stone-400 border-b border-stone-800 uppercase text-[10px] font-mono tracking-wider">
                        <tr>
                          <th className="p-4">Kategori Adı</th>
                          <th className="p-4">Link Takısı (Slug)</th>
                          <th className="p-4 text-center">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800">
                        {categories.map((c) => (
                          <tr key={c.Id} className="hover:bg-[#1a1a1a] transition-colors">
                            <td className="p-4 font-bold text-white">{c.Name}</td>
                            <td className="p-4 font-mono text-stone-400">{c.Slug}</td>
                            <td className="p-4 text-center space-x-2">
                              <button id={`cat-edit-btn-${c.Id}`} onClick={() => handleOpenEditModal(c)} className="p-1.5 rounded hover:bg-stone-800 text-amber-500 cursor-pointer">
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button id={`cat-delete-btn-${c.Id}`} onClick={() => setDeleteConfirm({ id: c.Id, name: c.Name })} className="p-1.5 rounded hover:bg-stone-800 text-red-500 cursor-pointer">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* --- 4. TAB: AUTHORS CRUD --- */}
              {activeTab === 'authors' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Yazarlar</h3>
                    <button
                      id="authors-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Yazar Ekle</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-stone-300">
                      <thead className="bg-[#181818] text-stone-400 border-b border-stone-800 uppercase text-[10px] font-mono tracking-wider">
                        <tr>
                          <th className="p-4">Fotoğraf</th>
                          <th className="p-4">Yazar Adı</th>
                          <th className="p-4">Biyografi</th>
                          <th className="p-4 text-center">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800">
                        {authors.map((a) => (
                          <tr key={a.Id} className="hover:bg-[#1a1a1a] transition-colors">
                            <td className="p-4">
                              <img src={a.Photo} alt={a.Name} className="h-10 w-10 object-cover rounded-full border border-stone-800 shadow-md" />
                            </td>
                            <td className="p-4 font-bold text-white">{a.Name}</td>
                            <td className="p-4 text-stone-300 max-w-xs truncate">{a.Biography}</td>
                            <td className="p-4 text-center space-x-2">
                              <button id={`author-edit-btn-${a.Id}`} onClick={() => handleOpenEditModal(a)} className="p-1.5 rounded hover:bg-stone-800 text-amber-500 cursor-pointer">
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button id={`author-delete-btn-${a.Id}`} onClick={() => setDeleteConfirm({ id: a.Id, name: a.Name })} className="p-1.5 rounded hover:bg-stone-800 text-red-500 cursor-pointer">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* --- 5. TAB: SLIDER CRUD --- */}
              {activeTab === 'slider' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Ana Sayfa Slaytları</h3>
                    <button
                      id="sliders-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Slayt Ekle</span>
                    </button>
                  </div>
                  <div className="p-5 space-y-4">
                    {slider.map((slide) => (
                      <div key={slide.Id} className="p-4 rounded-lg bg-[#181818] border border-stone-800 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <img src={slide.Image} alt={slide.Title} className="h-20 w-32 object-cover rounded border border-stone-800 shrink-0 shadow-md" />
                        <div className="flex-1 text-xs">
                          <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest font-bold">Sıra: {slide.SortOrder}</span>
                          <h4 className="font-bold text-white text-sm mt-0.5">{slide.Title}</h4>
                          <p className="text-stone-300 leading-normal mt-0.5">{slide.Subtitle}</p>
                        </div>
                        <div className="flex gap-2 sm:self-center">
                          <button id={`slide-edit-btn-${slide.Id}`} onClick={() => handleOpenEditModal(slide)} className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-amber-500 border border-stone-800 cursor-pointer">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button id={`slide-delete-btn-${slide.Id}`} onClick={() => setDeleteConfirm({ id: slide.Id, name: slide.Title })} className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-red-500 border border-stone-800 cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- 6. TAB: GALLERY CRUD --- */}
              {activeTab === 'gallery' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Galeri Görselleri</h3>
                    <button
                      id="gallery-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Fotoğraf Ekle</span>
                    </button>
                  </div>
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {gallery.map((item) => (
                      <div key={item.Id} className="group relative rounded-lg overflow-hidden border border-stone-800 shadow-md bg-[#181818]">
                        <img src={item.Image} alt={item.Title} className="w-full aspect-[4/3] object-cover" />
                        <div className="p-3">
                          <span className="text-[9px] font-mono text-stone-500 block uppercase">{item.Category}</span>
                          <span className="font-bold text-xs text-white block line-clamp-1 mt-0.5">{item.Title}</span>
                        </div>
                        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button id={`gallery-edit-btn-${item.Id}`} onClick={() => handleOpenEditModal(item)} className="p-1.5 rounded bg-stone-950/80 hover:bg-stone-900 text-amber-500 shadow-md cursor-pointer border border-stone-800">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button id={`gallery-delete-btn-${item.Id}`} onClick={() => setDeleteConfirm({ id: item.Id, name: item.Title })} className="p-1.5 rounded bg-stone-950/80 hover:bg-stone-900 text-red-500 shadow-md cursor-pointer border border-stone-800">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- 7. TAB: PAGES --- */}
              {activeTab === 'pages' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Statik Kurumsal Sayfalar</h3>
                    <button
                      id="pages-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Sayfa Oluştur</span>
                    </button>
                  </div>
                  <div className="p-5 space-y-4">
                    {pages.map((p) => (
                      <div key={p.Id} className="p-4 rounded-lg bg-[#181818] border border-stone-800 flex items-center justify-between">
                        <div className="text-xs">
                          <h4 className="font-bold text-white text-sm">{p.Title}</h4>
                          <span className="block text-stone-400 font-mono mt-0.5">Slug: /{p.Slug}</span>
                        </div>
                        <div className="flex gap-2">
                          <button id={`page-edit-btn-${p.Id}`} onClick={() => handleOpenEditModal(p)} className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-amber-500 border border-stone-800 cursor-pointer">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button id={`page-delete-btn-${p.Id}`} onClick={() => setDeleteConfirm({ id: p.Id, name: p.Title })} className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-red-500 border border-stone-800 cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- 8. TAB: ANNOUNCEMENTS --- */}
              {activeTab === 'announcements' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Kurumsal Duyurular</h3>
                    <button
                      id="anns-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Duyuru Ekle</span>
                    </button>
                  </div>
                  <div className="p-5 space-y-4">
                    {announcements.map((ann) => (
                      <div key={ann.Id} className="p-4 rounded-lg bg-[#181818] border border-stone-800 text-xs space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-bold text-white text-sm">{ann.Title}</h4>
                            <span className="block text-stone-400 font-mono text-[10px] mt-0.5">Süreç: {ann.StartDate} • {ann.EndDate}</span>
                          </div>
                          <div className="flex gap-1.5">
                            <button id={`ann-edit-btn-${ann.Id}`} onClick={() => handleOpenEditModal(ann)} className="p-1.5 rounded bg-stone-900 hover:bg-stone-800 text-amber-500 border border-stone-800 cursor-pointer">
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button id={`ann-delete-btn-${ann.Id}`} onClick={() => setDeleteConfirm({ id: ann.Id, name: ann.Title })} className="p-1.5 rounded bg-stone-900 hover:bg-stone-800 text-red-500 border border-stone-800 cursor-pointer">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-stone-300 line-clamp-2 italic">"{ann.Content}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- 9. TAB: NEWS --- */}
              {activeTab === 'news' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Yayın Haberleri & Basın Bültenleri</h3>
                    <button
                      id="news-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Haber Ekle</span>
                    </button>
                  </div>
                  <div className="p-5 space-y-4">
                    {news.map((item) => (
                      <div key={item.Id} className="p-4 rounded-lg bg-[#181818] border border-stone-800 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                        <img src={item.CoverImage} alt={item.Title} className="h-16 w-24 object-cover rounded border border-stone-800 shrink-0 shadow-md" />
                        <div className="flex-1 text-xs">
                          <span className="text-[10px] text-stone-400 font-mono">{item.PublishDate}</span>
                          <h4 className="font-bold text-white text-sm mt-0.5">{item.Title}</h4>
                          <p className="text-stone-300 line-clamp-1">{item.Summary}</p>
                        </div>
                        <div className="flex gap-2">
                          <button id={`news-edit-btn-${item.Id}`} onClick={() => handleOpenEditModal(item)} className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-amber-500 border border-stone-800 cursor-pointer">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button id={`news-delete-btn-${item.Id}`} onClick={() => setDeleteConfirm({ id: item.Id, name: item.Title })} className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-red-500 border border-stone-800 cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- 10. TAB: MESSAGES INBOX --- */}
              {activeTab === 'messages' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20">
                    <h3 className="font-serif text-base font-bold text-white">Gelen Okur Mesajları</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    {messages.length === 0 ? (
                      <p className="text-stone-500 text-center py-12 font-mono text-xs">Gelen kutunuz temiz.</p>
                    ) : (
                      messages.map((msg) => (
                        <div key={msg.Id} className={`p-5 rounded-xl border transition-all text-xs space-y-3 ${
                          msg.IsRead ? 'bg-[#181818] border-stone-800 text-stone-300' : 'bg-amber-500/10 border-amber-500/30 text-stone-200'
                        }`}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h4 className="font-bold text-sm text-white">{msg.Name}</h4>
                              <p className="text-stone-400 font-mono text-[10px] mt-0.5">
                                {msg.Email} • {msg.Phone || 'Telefon yok'} • {new Date(msg.CreatedDate).toLocaleString('tr-TR')}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              {!msg.IsRead && (
                                <button
                                  id={`msg-read-btn-${msg.Id}`}
                                  onClick={() => handleMarkMessageRead(msg.Id)}
                                  className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-[10px] flex items-center gap-1 cursor-pointer focus:outline-none"
                                >
                                  <Check className="h-3 w-3" />
                                  <span>Okundu</span>
                                </button>
                              )}
                              <button
                                id={`msg-delete-btn-${msg.Id}`}
                                onClick={() => setDeleteConfirm({ id: msg.Id, name: `${msg.Name} (Mesaj)` })}
                                className="p-1 rounded hover:bg-stone-800 text-red-500 border border-transparent hover:border-stone-750 transition-colors cursor-pointer"
                                title="Mesajı Sil"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <div className="pb-2">
                            <span className="block font-semibold text-amber-500">Konu: {msg.Subject}</span>
                          </div>
                          <p className="bg-[#0e0e0e]/80 p-4 rounded border border-stone-800 text-stone-300 leading-relaxed italic whitespace-pre-wrap">
                            "{msg.Message}"
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* --- 11. TAB: SITE SETTINGS --- */}
              {activeTab === 'settings' && siteSettings && (
                <form id="settings-form" onSubmit={handleSaveSubmit} className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg p-6 space-y-6 text-xs">
                  <div className="pb-4 border-b border-stone-800">
                    <h3 className="font-serif text-base font-bold text-white">Kurumsal Kimlik ve Genel Ayarlar</h3>
                    <p className="text-stone-400 text-[10px]">Arama motorlarında (SEO) ve sayfa altlığında (Footer) gösterilen kurumsal bilgileri buradan yönetin.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-stone-300">Şirket Resmi Adı</label>
                      <input
                        id="setting-company-input"
                        type="text"
                        value={formFields.CompanyName !== undefined ? formFields.CompanyName : siteSettings.CompanyName}
                        onChange={(e) => setFormFields({ ...formFields, CompanyName: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-stone-300">İletişim E-Postası</label>
                      <input
                        id="setting-email-input"
                        type="email"
                        value={formFields.Email !== undefined ? formFields.Email : siteSettings.Email}
                        onChange={(e) => setFormFields({ ...formFields, Email: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-stone-300">İletişim Telefonu</label>
                      <input
                        id="setting-phone-input"
                        type="text"
                        value={formFields.Phone !== undefined ? formFields.Phone : siteSettings.Phone}
                        onChange={(e) => setFormFields({ ...formFields, Phone: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-stone-300">WhatsApp Destek Hattı (Link)</label>
                      <input
                        id="setting-wa-input"
                        type="text"
                        value={formFields.WhatsApp !== undefined ? formFields.WhatsApp : siteSettings.WhatsApp}
                        onChange={(e) => setFormFields({ ...formFields, WhatsApp: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-stone-300">Resmi Fiziksel Adres</label>
                    <textarea
                      id="setting-address-input"
                      rows={2}
                      value={formFields.Address !== undefined ? formFields.Address : siteSettings.Address}
                      onChange={(e) => setFormFields({ ...formFields, Address: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    ></textarea>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-stone-300">Facebook Sayfası</label>
                      <input
                        id="setting-fb-input"
                        type="text"
                        value={formFields.Facebook !== undefined ? formFields.Facebook : siteSettings.Facebook}
                        onChange={(e) => setFormFields({ ...formFields, Facebook: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-stone-300">Instagram Sayfası</label>
                      <input
                        id="setting-ig-input"
                        type="text"
                        value={formFields.Instagram !== undefined ? formFields.Instagram : siteSettings.Instagram}
                        onChange={(e) => setFormFields({ ...formFields, Instagram: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-stone-300">LinkedIn Sayfası</label>
                      <input
                        id="setting-li-input"
                        type="text"
                        value={formFields.LinkedIn !== undefined ? formFields.LinkedIn : siteSettings.LinkedIn}
                        onChange={(e) => setFormFields({ ...formFields, LinkedIn: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="border-t border-stone-800 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-amber-500 font-serif flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                        <span>Varsayılan SEO Başlığı (Meta Title)</span>
                      </label>
                      <input
                        id="setting-seotitle-input"
                        type="text"
                        value={formFields.SeoTitle !== undefined ? formFields.SeoTitle : siteSettings.SeoTitle}
                        onChange={(e) => setFormFields({ ...formFields, SeoTitle: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-sans font-bold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-amber-500 font-serif flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                        <span>Varsayılan SEO Açıklaması (Meta Description)</span>
                      </label>
                      <input
                        id="setting-seodesc-input"
                        type="text"
                        value={formFields.SeoDescription !== undefined ? formFields.SeoDescription : siteSettings.SeoDescription}
                        onChange={(e) => setFormFields({ ...formFields, SeoDescription: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-sans"
                      />
                    </div>
                  </div>

                  <button
                    id="settings-submit-btn"
                    type="submit"
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded font-bold cursor-pointer transition-colors focus:outline-none"
                  >
                    Site Ayarlarını Güncelle
                  </button>
                </form>
              )}
              {activeTab === 'admins' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Yönetici Kullanıcıları</h3>
                    <button
                      id="admins-create-btn"
                      onClick={handleOpenCreateModal}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded shadow-xs flex items-center gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Kullanıcı Ekle</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-stone-300">
                      <thead className="bg-[#181818] text-stone-400 border-b border-stone-800 uppercase text-[10px] font-mono tracking-wider">
                        <tr>
                          <th className="p-4">Kullanıcı Adı</th>
                          <th className="p-4">E-Posta</th>
                          <th className="p-4">Rolü</th>
                          <th className="p-4 text-center">Durum</th>
                          <th className="p-4 text-center">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800">
                        {adminUsers.map((u) => (
                          <tr key={u.Id} className="hover:bg-[#1a1a1a] transition-colors">
                            <td className="p-4 font-bold text-white">{u.Name}</td>
                            <td className="p-4 font-mono text-stone-400">{u.Email}</td>
                            <td className="p-4">
                              <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-semibold font-mono">
                                {u.Role}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                                u.IsActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'
                              }`}>
                                {u.IsActive ? 'Aktif' : 'Pasif'}
                              </span>
                            </td>
                            <td className="p-4 text-center space-x-2">
                              <button id={`admin-edit-btn-${u.Id}`} onClick={() => handleOpenEditModal(u)} className="p-1.5 rounded hover:bg-stone-800 text-amber-500 cursor-pointer">
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button id={`admin-delete-btn-${u.Id}`} onClick={() => setDeleteConfirm({ id: u.Id, name: u.Name })} className="p-1.5 rounded hover:bg-stone-800 text-red-500 cursor-pointer">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* --- 13. TAB: ROLES --- */}
              {activeTab === 'roles' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg p-6 space-y-6 text-xs">
                  <div className="pb-4 border-b border-stone-800">
                    <h3 className="font-serif text-base font-bold text-white">Rol ve Yetki Sınırları</h3>
                    <p className="text-stone-400 text-[10px]">Sistemdeki kullanıcı rollerinin erişim sınırlarını ve güvenlik şemalarını düzenleyin.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="p-5 rounded-lg border border-amber-500/30 bg-amber-500/5 flex gap-4">
                      <Shield className="h-10 w-10 text-amber-500 shrink-0 mt-1" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">SuperAdmin (Süper Yönetici)</h4>
                        <p className="text-stone-300 leading-normal mt-1">Bu rol, yayınevinin tüm yönetimsel yetkilerine sahiptir. Katalog yönetimi, sayfa içerik yönetimi, genel site ayarları, log takipleri, yeni yönetici ekleme, rol yetkilendirme ve veritabanı işlemlerinin tamamını gerçekleştirebilir.</p>
                        <span className="inline-block mt-3 px-2 py-0.5 rounded font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase text-[9px]">Sınırsız Erişim Yetkisi</span>
                      </div>
                    </div>

                    <div className="p-5 rounded-lg border border-stone-850 bg-[#181818] flex gap-4">
                      <Users className="h-10 w-10 text-stone-400 shrink-0 mt-1" />
                      <div>
                        <h4 className="font-serif font-bold text-white text-sm">Editor (Yayın Editörü)</h4>
                        <p className="text-stone-300 leading-normal mt-1">Bu rol, kitap kataloğunu, yazar biyografilerini, haberleri, duyuruları ve galeriyi düzenleme yetkisine sahiptir. Güvenlik politikaları gereği genel site ayarlarını, veritabanı yedeklerini, log kayıtlarını ve yönetici kullanıcı yönetimi ekranlarını göremez.</p>
                        <span className="inline-block mt-3 px-2 py-0.5 rounded font-mono font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 uppercase text-[9px]">Sınırlı Editör Yetkisi</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --- 14. TAB: LOGS --- */}
              {activeTab === 'logs' && (
                <div className="bg-[#121212] rounded-xl border border-stone-800 shadow-lg overflow-hidden">
                  <div className="p-5 border-b border-stone-800 bg-stone-950/20 flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-white">Yönetim Aktivite Logları</h3>
                  </div>
                  <div className="p-4 max-h-[550px] overflow-y-auto space-y-2 font-mono text-[10px]">
                    {logs.map((log) => (
                      <div key={log.Id} className="p-3 bg-[#181818] hover:bg-[#202020] transition-colors rounded border border-stone-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="text-amber-500 font-bold">[{log.Action}]</span>
                          <span className="text-stone-200 ml-2">{log.Details}</span>
                        </div>
                        <div className="text-stone-400 text-right shrink-0">
                          <span>{log.AdminEmail} • {new Date(log.Timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Right side: Smart AI Copilot Panel */}
            <div className="lg:col-span-4 bg-[#121212] rounded-xl border border-stone-800 shadow-lg p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-stone-800">
                <div className="h-8 w-8 rounded bg-amber-500/15 flex items-center justify-center text-amber-500 animate-pulse">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-white">Yapay Zeka İçerik Asistanı</h3>
                  <span className="text-[9px] font-mono text-stone-500">Gemini 3.5 Flash Entegrasyonu</span>
                </div>
              </div>

              <div className="space-y-4 text-xs text-stone-200">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-300">İçerik İşlem Tipi</label>
                  <select
                    id="ai-type-select"
                    value={aiType}
                    onChange={(e) => setAiType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="summary">Özet ve Tanıtım Bülteni Oluştur</option>
                    <option value="seo">SEO Meta Başlık & Açıklama Üret</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-stone-300">Yapay Zeka Promptu</label>
                  <textarea
                    id="ai-prompt-input"
                    rows={4}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={
                      aiType === 'summary' 
                        ? 'Örnek: "Osmanlı Tarihi ve Sosyolojisi kitabı için 3 paragraflık prestijli bir akademik tanıtım yazısı yaz."' 
                        : 'Örnek: "Hukuk felsefesi eseri için SEO uyumlu meta başlık ve meta açıklama üret."'
                    }
                    className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white resize-none font-sans focus:outline-none focus:border-amber-500"
                  ></textarea>
                </div>

                <button
                  id="ai-generate-btn"
                  onClick={handleAiCopilot}
                  disabled={aiLoading || !aiPrompt.trim()}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 transition-colors focus:outline-none"
                >
                  {aiLoading ? (
                    <div className="h-4 w-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>{aiLoading ? 'İçerik Üretiliyor...' : 'Yazıyı Hazırla'}</span>
                </button>

                {aiResult && (
                  <div className="space-y-2 pt-2">
                    <label className="font-semibold text-stone-300 block">AI Yanıtı</label>
                    <div className="bg-[#181818] border border-stone-800 rounded p-4 font-mono text-[10px] leading-relaxed whitespace-pre-wrap select-all text-stone-200">
                      {aiResult}
                    </div>
                    {/* Applying buttons to active forms */}
                    {activeModal && activeTab === 'books' && (
                      <button
                        id="ai-apply-books-btn"
                        onClick={() => applyAiResultToForm('Description')}
                        className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold rounded text-[10px] cursor-pointer"
                      >
                        Kitap Açıklamasına Uygula
                      </button>
                    )}
                    {activeModal && (activeTab === 'pages' || activeTab === 'news') && (
                      <button
                        id="ai-apply-pages-btn"
                        onClick={() => applyAiResultToForm('Content')}
                        className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold rounded text-[10px] cursor-pointer"
                      >
                        Sayfa / Haber İçeriğine Uygula
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </main>

      {/* --- CRUD MODALS: CREATE & EDIT PANELS --- */}
      {activeModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xs font-sans text-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#121212] rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-stone-800 flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 bg-stone-950 text-white flex items-center justify-between shrink-0 border-b border-stone-800">
              <h3 className="font-serif font-bold text-sm">
                {activeModal === 'create' ? 'Yeni Öge Ekle' : 'Ögeyi Düzenle'} - {sidebarTabs.find(t => t.id === activeTab)?.name}
              </h3>
              <button onClick={() => { setActiveModal(null); setSelectedItem(null); setEditorText(''); }} className="text-stone-400 hover:text-white focus:outline-none cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form id="crud-modal-form" onSubmit={handleSaveSubmit} className="flex-1 p-6 overflow-y-auto space-y-5 text-stone-200">
              
              {/* --- BOOK FORM FIELDS --- */}
              {activeTab === 'books' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Kitap Başlığı *</label>
                    <input
                      id="form-book-title"
                      type="text"
                      required
                      value={formFields.Title || ''}
                      onChange={(e) => setFormFields({ ...formFields, Title: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Yazar *</label>
                      <select
                        id="form-book-author"
                        value={formFields.AuthorId || ''}
                        onChange={(e) => setFormFields({ ...formFields, AuthorId: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      >
                        {authors.map(a => <option key={a.Id} value={a.Id} className="bg-[#181818] text-white">{a.Name}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Kategori *</label>
                      <select
                        id="form-book-category"
                        value={formFields.CategoryId || ''}
                        onChange={(e) => setFormFields({ ...formFields, CategoryId: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      >
                        {categories.map(c => <option key={c.Id} value={c.Id} className="bg-[#181818] text-white">{c.Name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">ISBN Kodu *</label>
                      <input
                        id="form-book-isbn"
                        type="text"
                        required
                        value={formFields.ISBN || ''}
                        onChange={(e) => setFormFields({ ...formFields, ISBN: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Yayın Tarihi *</label>
                      <input
                        id="form-book-date"
                        type="date"
                        required
                        value={formFields.PublishDate || ''}
                        onChange={(e) => setFormFields({ ...formFields, PublishDate: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300 block">Kapak Görseli</label>
                      <input
                        id="form-book-cover"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'CoverImage')}
                        className="w-full text-xs text-stone-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-500/10 file:text-amber-400 hover:file:bg-amber-500/20 cursor-pointer"
                      />
                      <input
                        id="form-book-cover-url"
                        type="text"
                        placeholder="Veya URL giriniz..."
                        value={formFields.CoverImage || ''}
                        onChange={(e) => setFormFields({ ...formFields, CoverImage: e.target.value })}
                        className="w-full px-3 py-1.5 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono text-[10px] mt-1"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300 block">Ön Okuma PDF Belgesi</label>
                      <input
                        id="form-book-pdf"
                        type="file"
                        accept=".pdf"
                        onChange={(e) => handleFileUpload(e, 'PDFPreview')}
                        className="w-full text-xs text-stone-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-500/10 file:text-amber-400 hover:file:bg-amber-500/20 cursor-pointer"
                      />
                      <input
                        id="form-book-pdf-url"
                        type="text"
                        placeholder="Veya PDF url..."
                        value={formFields.PDFPreview || ''}
                        onChange={(e) => setFormFields({ ...formFields, PDFPreview: e.target.value })}
                        className="w-full px-3 py-1.5 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono text-[10px] mt-1"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Tanıtım Bülteni İçeriği *</label>
                    <textarea
                      id="form-book-desc"
                      required
                      rows={5}
                      value={formFields.Description || ''}
                      onChange={(e) => setFormFields({ ...formFields, Description: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    ></textarea>
                  </div>

                  <div className="flex gap-6 pt-2">
                    <label className="flex items-center gap-2 font-semibold text-stone-300 cursor-pointer">
                      <input
                        id="form-book-featured"
                        type="checkbox"
                        checked={!!formFields.Featured}
                        onChange={(e) => setFormFields({ ...formFields, Featured: e.target.checked })}
                        className="rounded text-amber-500 focus:ring-amber-500 bg-[#181818] border-stone-800"
                      />
                      <span>Ana Sayfada Öne Çıkar</span>
                    </label>

                    <label className="flex items-center gap-2 font-semibold text-stone-300 cursor-pointer">
                      <input
                        id="form-book-active"
                        type="checkbox"
                        checked={!!formFields.Active}
                        onChange={(e) => setFormFields({ ...formFields, Active: e.target.checked })}
                        className="rounded text-amber-500 focus:ring-amber-500 bg-[#181818] border-stone-800"
                      />
                      <span>Yayında (Aktif)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* --- CATEGORY FORM --- */}
              {activeTab === 'categories' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Kategori Adı *</label>
                    <input
                      id="form-cat-name"
                      type="text"
                      required
                      value={formFields.Name || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const slug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        setFormFields({ ...formFields, Name: val, Slug: slug });
                      }}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Kategori URL Linki (Slug) *</label>
                    <input
                      id="form-cat-slug"
                      type="text"
                      required
                      value={formFields.Slug || ''}
                      onChange={(e) => setFormFields({ ...formFields, Slug: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* --- AUTHOR FORM --- */}
              {activeTab === 'authors' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Yazar Tam Adı *</label>
                    <input
                      id="form-author-name"
                      type="text"
                      required
                      value={formFields.Name || ''}
                      onChange={(e) => setFormFields({ ...formFields, Name: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300 block">Profil Fotoğrafı</label>
                    <input
                      id="form-author-photo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'Photo')}
                      className="w-full text-xs text-stone-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-500/10 file:text-amber-400 hover:file:bg-amber-500/20 cursor-pointer"
                    />
                    <input
                      id="form-author-photo-url"
                      type="text"
                      placeholder="Görsel URL'si..."
                      value={formFields.Photo || ''}
                      onChange={(e) => setFormFields({ ...formFields, Photo: e.target.value })}
                      className="w-full px-3 py-1.5 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono text-[10px] mt-1"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Yazar Biyografisi *</label>
                    <textarea
                      id="form-author-bio"
                      required
                      rows={5}
                      value={formFields.Biography || ''}
                      onChange={(e) => setFormFields({ ...formFields, Biography: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    ></textarea>
                  </div>
                </div>
              )}

              {/* --- SLIDER FORM --- */}
              {activeTab === 'slider' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Slayt Başlığı *</label>
                    <input
                      id="form-slide-title"
                      type="text"
                      required
                      value={formFields.Title || ''}
                      onChange={(e) => setFormFields({ ...formFields, Title: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Slayt Alt Açıklaması *</label>
                    <input
                      id="form-slide-subtitle"
                      type="text"
                      required
                      value={formFields.Subtitle || ''}
                      onChange={(e) => setFormFields({ ...formFields, Subtitle: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Buton Metni</label>
                      <input
                        id="form-slide-btntext"
                        type="text"
                        value={formFields.ButtonText || ''}
                        onChange={(e) => setFormFields({ ...formFields, ButtonText: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Buton Link Adresi</label>
                      <input
                        id="form-slide-btnlink"
                        type="text"
                        value={formFields.ButtonLink || ''}
                        onChange={(e) => setFormFields({ ...formFields, ButtonLink: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300 block">Arka Plan Görseli</label>
                      <input
                        id="form-slide-image"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'Image')}
                        className="w-full text-xs text-stone-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-500/10 file:text-amber-400 hover:file:bg-amber-500/20 cursor-pointer"
                      />
                      <input
                        id="form-slide-image-url"
                        type="text"
                        placeholder="Görsel link..."
                        value={formFields.Image || ''}
                        onChange={(e) => setFormFields({ ...formFields, Image: e.target.value })}
                        className="w-full px-3 py-1.5 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono text-[10px] mt-1"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Görüntüleme Sırası (Sort Order)</label>
                      <input
                        id="form-slide-order"
                        type="number"
                        value={formFields.SortOrder || 1}
                        onChange={(e) => setFormFields({ ...formFields, SortOrder: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* --- GALLERY FORM --- */}
              {activeTab === 'gallery' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Fotoğraf Başlığı *</label>
                    <input
                      id="form-gallery-title"
                      type="text"
                      required
                      value={formFields.Title || ''}
                      onChange={(e) => setFormFields({ ...formFields, Title: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Galeri Kategorisi *</label>
                      <select
                        id="form-gallery-cat"
                        value={formFields.Category || ''}
                        onChange={(e) => setFormFields({ ...formFields, Category: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="Fuarlar" className="bg-[#181818] text-white">Kitap Fuarları</option>
                        <option value="Etkinlikler" className="bg-[#181818] text-white">İmza Günleri</option>
                        <option value="Yayınevi" className="bg-[#181818] text-white">Kurumsal Merkez</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300 block">Resim Dosyası</label>
                      <input
                        id="form-gallery-file"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'Image')}
                        className="w-full text-xs text-stone-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-500/10 file:text-amber-400 hover:file:bg-amber-500/20 cursor-pointer"
                      />
                      <input
                        id="form-gallery-url"
                        type="text"
                        placeholder="Veya resim url..."
                        value={formFields.Image || ''}
                        onChange={(e) => setFormFields({ ...formFields, Image: e.target.value })}
                        className="w-full px-3 py-1.5 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono text-[10px] mt-1"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* --- WYSIWYG RICH TEXT EDITOR FOR PAGES / NEWS / ANNOUNCEMENTS --- */}
              {(activeTab === 'pages' || activeTab === 'news' || activeTab === 'announcements') && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Yayın Başlığı *</label>
                    <input
                      id="form-rich-title"
                      type="text"
                      required
                      value={formFields.Title || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const slug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        setFormFields({ ...formFields, Title: val, Slug: slug });
                      }}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Bağlantı Linki (Slug) *</label>
                      <input
                        id="form-rich-slug"
                        type="text"
                        required
                        value={formFields.Slug || ''}
                        onChange={(e) => setFormFields({ ...formFields, Slug: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>
                    
                    {activeTab === 'news' && (
                      <div className="space-y-1">
                        <label className="font-semibold text-stone-300 block">Kapak Görseli</label>
                        <input
                          id="form-news-cover"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'CoverImage')}
                          className="w-full text-xs text-stone-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-500/10 file:text-amber-400 hover:file:bg-amber-500/20 cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  {activeTab === 'news' && (
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Haber Kısa Özeti *</label>
                      <input
                        id="form-news-summary"
                        type="text"
                        required
                        value={formFields.Summary || ''}
                        onChange={(e) => setFormFields({ ...formFields, Summary: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  )}

                  {/* HTML Rich Text Editor simulator wrapper */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-stone-300 flex items-center justify-between">
                      <span>Metin ve Sayfa İçeriği (HTML Destekli) *</span>
                      <span className="text-[10px] text-stone-500">WYSIWYG Editör</span>
                    </label>
                    <div className="rounded border border-stone-800 overflow-hidden bg-[#181818]">
                      {/* Editor controls bar */}
                      <div className="bg-[#1e1e1e] px-3 py-1.5 border-b border-stone-800 flex flex-wrap gap-1.5">
                        <button
                          id="editor-btn-h3"
                          type="button"
                          onClick={() => setEditorText(prev => prev + '<h3>Başlık III</h3>')}
                          className="px-2 py-0.5 bg-[#121212] border border-stone-800 rounded font-bold hover:bg-stone-800 text-stone-200 cursor-pointer"
                        >H3</button>
                        <button
                          id="editor-btn-bold"
                          type="button"
                          onClick={() => setEditorText(prev => prev + '<strong>Kalın Yazı</strong>')}
                          className="px-2 py-0.5 bg-[#121212] border border-stone-800 rounded font-bold hover:bg-stone-800 text-stone-200 cursor-pointer"
                        >K</button>
                        <button
                          id="editor-btn-para"
                          type="button"
                          onClick={() => setEditorText(prev => prev + '<p>Yeni paragraf metni buraya...</p>')}
                          className="px-2 py-0.5 bg-[#121212] border border-stone-800 rounded hover:bg-stone-800 text-stone-200 cursor-pointer"
                        >P</button>
                        <button
                          id="editor-btn-list"
                          type="button"
                          onClick={() => setEditorText(prev => prev + '<ul><li>Liste maddesi</li></ul>')}
                          className="px-2 py-0.5 bg-[#121212] border border-stone-800 rounded hover:bg-stone-800 text-stone-200 cursor-pointer"
                        >Liste</button>
                      </div>
                      <textarea
                        id="form-rich-editor"
                        rows={8}
                        required
                        value={editorText}
                        onChange={(e) => setEditorText(e.target.value)}
                        placeholder="Sayfa gövdesini ve paragrafları HTML etiketleriyle yazabilir veya yukarıdaki butonlardan hazır yapılar ekleyebilirsiniz."
                        className="w-full p-4 bg-[#181818] text-white focus:outline-none font-mono text-[11px] placeholder-stone-600"
                      ></textarea>
                    </div>
                  </div>

                  {activeTab === 'pages' && (
                    <div className="border-t border-stone-800 pt-4 grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-stone-300">Arama Motoru Başlığı (SEO Title)</label>
                        <input
                          id="form-page-seotitle"
                          type="text"
                          value={formFields.SeoTitle || ''}
                          onChange={(e) => setFormFields({ ...formFields, SeoTitle: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-stone-300">SEO Açıklaması (Meta Description)</label>
                        <input
                          id="form-page-seodesc"
                          type="text"
                          value={formFields.SeoDescription || ''}
                          onChange={(e) => setFormFields({ ...formFields, SeoDescription: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* --- ADMINS USER FORM --- */}
              {activeTab === 'admins' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Yönetici Adı Soyadı *</label>
                    <input
                      id="form-admin-name"
                      type="text"
                      required
                      value={formFields.Name || ''}
                      onChange={(e) => setFormFields({ ...formFields, Name: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">E-Posta Adresi *</label>
                      <input
                        id="form-admin-email"
                        type="email"
                        required
                        value={formFields.Email || ''}
                        onChange={(e) => setFormFields({ ...formFields, Email: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-300">Güvenlik Rolü *</label>
                      <select
                        id="form-admin-role"
                        value={formFields.Role || 'Editor'}
                        onChange={(e) => setFormFields({ ...formFields, Role: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="SuperAdmin" className="bg-[#181818] text-white">SuperAdmin</option>
                        <option value="Editor" className="bg-[#181818] text-white">Editor</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-stone-300">Parola *</label>
                    <input
                      id="form-admin-password"
                      type="password"
                      placeholder={activeModal === 'edit' ? 'Boş bırakırsanız mevcut parola korunur...' : 'Yeni parola girin...'}
                      required={activeModal === 'create'}
                      value={formFields.Password || ''}
                      onChange={(e) => setFormFields({ ...formFields, Password: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-stone-800 bg-[#181818] text-white focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  <label className="flex items-center gap-2 font-semibold text-stone-300 cursor-pointer pt-2">
                    <input
                      id="form-admin-active"
                      type="checkbox"
                      checked={!!formFields.IsActive}
                      onChange={(e) => setFormFields({ ...formFields, IsActive: e.target.checked })}
                      className="rounded text-amber-500 focus:ring-amber-500 bg-[#181818] border-stone-800"
                    />
                    <span>Kullanıcı Oturumu Aktif</span>
                  </label>
                </div>
              )}

              {/* Form Buttons */}
              <div className="pt-4 border-t border-stone-800 flex items-center justify-end gap-3 shrink-0">
                <button
                  id="form-cancel-btn"
                  type="button"
                  onClick={() => { setActiveModal(null); setSelectedItem(null); setEditorText(''); }}
                  className="px-4 py-2 border border-stone-800 bg-[#181818] rounded font-semibold text-stone-300 hover:bg-[#202020] hover:text-white cursor-pointer transition-colors focus:outline-none"
                >
                  Vazgeç
                </button>
                <button
                  id="form-submit-btn"
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors focus:outline-none"
                >
                  {actionLoading && <div className="h-3.5 w-3.5 border-2 border-stone-950 border-t-transparent rounded-full animate-spin"></div>}
                  <span>{actionLoading ? 'Kaydediliyor...' : 'Kaydet'}</span>
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}
      {/* --- SECURE DELETE CONFIRMATION MODAL --- */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-xs font-sans text-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#121212] rounded-xl shadow-2xl w-full max-w-sm overflow-hidden border border-stone-800 flex flex-col p-6 text-stone-200 space-y-4"
          >
            <div className="flex items-center gap-3 text-red-500">
              <ShieldAlert className="h-6 w-6 shrink-0" />
              <h3 className="font-serif font-bold text-sm text-white">Ögeyi Silmeyi Onayla</h3>
            </div>
            
            <p className="text-stone-300 leading-relaxed text-xs">
              <strong className="text-white">"{deleteConfirm.name}"</strong> ögesini silmek istediğinize emin misiniz? Bu işlem geri alınamaz ve tüm ilişkili veriler etkilenebilir.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                id="delete-cancel-btn"
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 border border-stone-800 bg-[#181818] rounded font-semibold text-stone-300 hover:bg-[#202020] hover:text-white cursor-pointer transition-colors focus:outline-none"
              >
                İptal Et
              </button>
              <button
                id="delete-confirm-btn"
                type="button"
                disabled={actionLoading}
                onClick={() => handleDeleteItem(deleteConfirm.id)}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors focus:outline-none"
              >
                {actionLoading && <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                <span>Sil</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
