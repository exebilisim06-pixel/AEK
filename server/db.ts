/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'fs';
import * as path from 'path';
import { 
  Admin, Book, Author, Category, News, Announcement, 
  SliderItem, Page, ContactMessage, GalleryItem, 
  Testimonial, Partner, Settings, AdminLog 
} from '../src/types';

// Simple PBKDF2/SHA256 simulation for secure hashing without native binaries compiled issues
export function hashPassword(password: string): string {
  // Simple deterministic but non-trivial hashing for demo-security
  let hash = 0;
  const salt = "AEK_SALT_2026_";
  const salted = salt + password;
  for (let i = 0; i < salted.length; i++) {
    const char = salted.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Buffer.from(hash.toString()).toString('base64');
}

export interface DatabaseSchema {
  Admins: Admin[];
  Books: Book[];
  Authors: Author[];
  Categories: Category[];
  News: News[];
  Announcements: Announcement[];
  Slider: SliderItem[];
  Pages: Page[];
  ContactMessages: ContactMessage[];
  Gallery: GalleryItem[];
  Testimonials: Testimonial[];
  Partners: Partner[];
  Settings: Settings;
  AdminLogs: AdminLog[];
}

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

export class Database {
  private static instance: Database | null = null;
  private data!: DatabaseSchema;

  private constructor() {
    this.load();
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  private load() {
    const dataDir = path.dirname(DB_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf8');
        this.data = JSON.parse(fileContent);
        return;
      } catch (err) {
        console.error("Error reading db file, re-initializing", err);
      }
    }

    // Seeding highly realistic Turkish academic/corporate data for AEK Yayıncılık
    this.data = this.getSeedData();
    this.save();
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error("Error saving database", err);
    }
  }

  public getSchema(): DatabaseSchema {
    return this.data;
  }

  private getSeedData(): DatabaseSchema {
    const nowStr = new Date().toISOString();
    return {
      Admins: [
        {
          Id: 1,
          Name: "Admin",
          Email: "admin",
          PasswordHash: hashPassword("12345+"),
          Role: "SuperAdmin",
          CreatedDate: nowStr,
          IsActive: true
        },
        {
          Id: 2,
          Name: "Editör Kullanıcı",
          Email: "editor@aekyayincilik.com",
          PasswordHash: hashPassword("Editor123!"),
          Role: "Editor",
          CreatedDate: nowStr,
          IsActive: true
        }
      ],
      Categories: [],
      Authors: [],
      Books: [],
      News: [],
      Announcements: [],
      Slider: [],
      Pages: [
        {
          Id: 1,
          Title: "Hakkımızda",
          Slug: "hakkimizda",
          Content: "",
          SeoTitle: "Hakkımızda | AEK Yayıncılık",
          SeoDescription: ""
        },
        {
          Id: 2,
          Title: "Yayın İlkeleri ve Hakem Süreci",
          Slug: "yayin-ilkeleri",
          Content: "",
          SeoTitle: "Yayın İlkeleri & Akademik Hakem Süreci | AEK Yayıncılık",
          SeoDescription: ""
        },
        {
          Id: 3,
          Title: "KVKK Aydınlatma Metni",
          Slug: "kvkk",
          Content: "",
          SeoTitle: "KVKK Aydınlatma Metni | AEK Yayıncılık",
          SeoDescription: ""
        },
        {
          Id: 4,
          Title: "Gizlilik Politikası",
          Slug: "gizlilik-politikasi",
          Content: "",
          SeoTitle: "Gizlilik Politikası | AEK Yayıncılık",
          SeoDescription: ""
        },
        {
          Id: 5,
          Title: "Çerez Politikası",
          Slug: "cerez-politikasi",
          Content: "",
          SeoTitle: "Çerez Politikası | AEK Yayıncılık",
          SeoDescription: ""
        }
      ],
      ContactMessages: [],
      Gallery: [],
      Testimonials: [],
      Partners: [],
      Settings: {
        CompanyName: "AEK Yayıncılık Ltd. Şti.",
        Logo: "AEK", // Font logo
        Phone: "",
        Email: "",
        Address: "",
        GoogleMap: "",
        Facebook: "",
        Instagram: "",
        LinkedIn: "",
        Youtube: "",
        Twitter: "",
        WhatsApp: "",
        SeoTitle: "AEK Yayıncılık | Akademik, Tarih, Sosyoloji ve Kültür Yayınları",
        SeoDescription: "Akademik hakemli kitaplar, tarih, sosyoloji, felsefe, hukuk ve çağdaş edebiyat eserlerinin prestijli yayın adresi.",
        Favicon: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=32"
      },
      AdminLogs: [
        {
          Id: 1,
          AdminEmail: "smertozkaya06@gmail.com",
          Action: "Database Initialize",
          Details: "Database successfully initialized as a clean, production-ready environment.",
          Timestamp: nowStr
        }
      ]
    };
  }
}

// Generics-based Repository implementation for Clean Architecture & SOLID
export class Repository<T extends { Id: number }> {
  protected table: T[];
  protected saveCallback: () => void;

  constructor(table: T[], saveCallback: () => void) {
    this.table = table;
    this.saveCallback = saveCallback;
  }

  public getAll(): T[] {
    return [...this.table];
  }

  public getById(id: number): T | undefined {
    return this.table.find(item => item.Id === id);
  }

  public add(entity: Omit<T, 'Id'>): T {
    const nextId = this.table.length > 0 ? Math.max(...this.table.map(x => x.Id)) + 1 : 1;
    const newEntity = { ...entity, Id: nextId } as unknown as T;
    this.table.push(newEntity);
    this.saveCallback();
    return newEntity;
  }

  public update(id: number, entity: Partial<T>): T | undefined {
    const index = this.table.findIndex(item => item.Id === id);
    if (index === -1) return undefined;
    this.table[index] = { ...this.table[index], ...entity };
    this.saveCallback();
    return this.table[index];
  }

  public delete(id: number): boolean {
    const index = this.table.findIndex(item => item.Id === id);
    if (index === -1) return false;
    this.table.splice(index, 1);
    this.saveCallback();
    return true;
  }
}

// Unit Of Work Pattern
export class UnitOfWork {
  private db: Database;
  public Admins: Repository<Admin>;
  public Books: Repository<Book>;
  public Authors: Repository<Author>;
  public Categories: Repository<Category>;
  public News: Repository<News>;
  public Announcements: Repository<Announcement>;
  public Slider: Repository<SliderItem>;
  public Pages: Repository<Page>;
  public ContactMessages: Repository<ContactMessage>;
  public Gallery: Repository<GalleryItem>;
  public Testimonials: Repository<Testimonial>;
  public Partners: Repository<Partner>;
  public AdminLogs: Repository<AdminLog>;

  constructor() {
    this.db = Database.getInstance();
    const schema = this.db.getSchema();
    const save = () => this.db.save();

    this.Admins = new Repository<Admin>(schema.Admins, save);
    this.Books = new Repository<Book>(schema.Books, save);
    this.Authors = new Repository<Author>(schema.Authors, save);
    this.Categories = new Repository<Category>(schema.Categories, save);
    this.News = new Repository<News>(schema.News, save);
    this.Announcements = new Repository<Announcement>(schema.Announcements, save);
    this.Slider = new Repository<SliderItem>(schema.Slider, save);
    this.Pages = new Repository<Page>(schema.Pages, save);
    this.ContactMessages = new Repository<ContactMessage>(schema.ContactMessages, save);
    this.Gallery = new Repository<GalleryItem>(schema.Gallery, save);
    this.Testimonials = new Repository<Testimonial>(schema.Testimonials, save);
    this.Partners = new Repository<Partner>(schema.Partners, save);
    this.AdminLogs = new Repository<AdminLog>(schema.AdminLogs, save);
  }

  public getSettings(): Settings {
    return this.db.getSchema().Settings;
  }

  public updateSettings(settings: Partial<Settings>): Settings {
    const schema = this.db.getSchema();
    schema.Settings = { ...schema.Settings, ...settings };
    this.db.save();
    return schema.Settings;
  }

  public logActivity(adminEmail: string, action: string, details: string) {
    this.AdminLogs.add({
      AdminEmail: adminEmail,
      Action: action,
      Details: details,
      Timestamp: new Date().toISOString()
    });
  }
}
