/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'fs';
import * as path from 'path';
import BetterSqlite3 from 'better-sqlite3';
import {
  Admin,
  Book,
  Author,
  Category,
  News,
  Announcement,
  SliderItem,
  Page,
  ContactMessage,
  GalleryItem,
  Testimonial,
  Partner,
  Settings,
  AdminLog,
} from '../src/types';

const DB_FILE = path.join(process.cwd(), 'data', 'aek.db');
const LEGACY_JSON_FILE = path.join(process.cwd(), 'data', 'db.json');

function normalizeEntity(entity: any, booleanFields: string[] = [], jsonFields: string[] = []) {
  const normalized: any = {};

  for (const [key, value] of Object.entries(entity)) {
    if (value === undefined) continue;
    if (jsonFields.includes(key)) {
      normalized[key] = JSON.stringify(value ?? {});
    } else if (booleanFields.includes(key)) {
      normalized[key] = value ? 1 : 0;
    } else {
      normalized[key] = value;
    }
  }

  return normalized;
}

function deserializeRow<T>(row: any, booleanFields: string[] = [], jsonFields: string[] = []): T {
  if (!row) return row;
  const output: any = { ...row };

  for (const key of booleanFields) {
    if (output[key] !== undefined && output[key] !== null) {
      output[key] = output[key] === 1;
    }
  }

  for (const key of jsonFields) {
    if (output[key] !== undefined && output[key] !== null && output[key] !== '') {
      try {
        output[key] = JSON.parse(output[key]);
      } catch {
        output[key] = {};
      }
    } else {
      output[key] = {};
    }
  }

  return output as T;
}

export class Repository<T extends { Id: number }> {
  constructor(
    protected tableName: string,
    protected db: BetterSqlite3.Database,
    protected booleanFields: string[] = [],
    protected jsonFields: string[] = []
  ) {}

  public getAll(): T[] {
    const rows = this.db.prepare(`SELECT * FROM ${this.tableName}`).all();
    return rows.map((row: any) => deserializeRow<T>(row, this.booleanFields, this.jsonFields));
  }

  public getById(id: number): T | undefined {
    const row = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE Id = ?`).get(id);
    return row ? deserializeRow<T>(row, this.booleanFields, this.jsonFields) : undefined;
  }

  public add(entity: Partial<T> & { Id?: number }): T {
    const record = normalizeEntity(entity, this.booleanFields, this.jsonFields);
    const keys = Object.keys(record);
    const columns = keys.join(', ');
    const placeholders = keys.map((key) => `@${key}`).join(', ');
    const stmt = this.db.prepare(`INSERT INTO ${this.tableName} (${columns}) VALUES (${placeholders})`);
    const result = stmt.run(record);
    const id = record.Id ?? (result.lastInsertRowid as number);
    return this.getById(id)!;
  }

  public update(id: number, entity: Partial<T>): T | undefined {
    const record = normalizeEntity(entity, this.booleanFields, this.jsonFields);
    const keys = Object.keys(record).filter((key) => key !== 'Id');
    if (keys.length === 0) return this.getById(id);
    const assignments = keys.map((key) => `${key} = @${key}`).join(', ');
    const stmt = this.db.prepare(`UPDATE ${this.tableName} SET ${assignments} WHERE Id = @Id`);
    stmt.run({ ...record, Id: id });
    return this.getById(id);
  }

  public delete(id: number): boolean {
    const result = this.db.prepare(`DELETE FROM ${this.tableName} WHERE Id = ?`).run(id);
    return result.changes > 0;
  }
}

class Database {
  private static instance: Database | null = null;
  private db!: BetterSqlite3.Database;

  private constructor() {
    this.initializeDatabase();
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  private initializeDatabase() {
    const dataDir = path.dirname(DB_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    this.db = new BetterSqlite3(DB_FILE);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');

    this.createTables();
    this.initializeSeedData();
  }

  private createTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS Admins (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Name TEXT NOT NULL,
        Email TEXT NOT NULL UNIQUE,
        PasswordHash TEXT NOT NULL,
        Role TEXT NOT NULL,
        CreatedDate TEXT NOT NULL,
        IsActive INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS Categories (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Name TEXT NOT NULL,
        Slug TEXT NOT NULL UNIQUE
      );

      CREATE TABLE IF NOT EXISTS Authors (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Name TEXT NOT NULL,
        Biography TEXT,
        Photo TEXT,
        SocialLinks TEXT NOT NULL DEFAULT '{}'
      );

      CREATE TABLE IF NOT EXISTS Books (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Title TEXT NOT NULL,
        AuthorId INTEGER,
        ISBN TEXT,
        CategoryId INTEGER,
        PublishDate TEXT,
        Description TEXT,
        CoverImage TEXT,
        PDFPreview TEXT,
        Featured INTEGER NOT NULL DEFAULT 0,
        Active INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (AuthorId) REFERENCES Authors(Id) ON DELETE SET NULL,
        FOREIGN KEY (CategoryId) REFERENCES Categories(Id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS News (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Title TEXT NOT NULL,
        Slug TEXT NOT NULL UNIQUE,
        Summary TEXT,
        Content TEXT,
        CoverImage TEXT,
        PublishDate TEXT
      );

      CREATE TABLE IF NOT EXISTS Announcements (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Title TEXT NOT NULL,
        Content TEXT,
        StartDate TEXT,
        EndDate TEXT
      );

      CREATE TABLE IF NOT EXISTS Slider (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Title TEXT,
        Subtitle TEXT,
        ButtonText TEXT,
        ButtonLink TEXT,
        Image TEXT,
        SortOrder INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS Pages (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Title TEXT NOT NULL,
        Slug TEXT NOT NULL UNIQUE,
        Content TEXT,
        SeoTitle TEXT,
        SeoDescription TEXT
      );

      CREATE TABLE IF NOT EXISTS ContactMessages (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Name TEXT NOT NULL,
        Email TEXT NOT NULL,
        Phone TEXT,
        Subject TEXT NOT NULL,
        Message TEXT NOT NULL,
        CreatedDate TEXT NOT NULL,
        IsRead INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS Gallery (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Image TEXT NOT NULL,
        Title TEXT,
        Category TEXT
      );

      CREATE TABLE IF NOT EXISTS Testimonials (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Name TEXT NOT NULL,
        Title TEXT,
        Comment TEXT,
        Photo TEXT
      );

      CREATE TABLE IF NOT EXISTS Partners (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        Name TEXT NOT NULL,
        Logo TEXT,
        Website TEXT
      );

      CREATE TABLE IF NOT EXISTS Settings (
        Id INTEGER PRIMARY KEY CHECK (Id = 1),
        CompanyName TEXT,
        Logo TEXT,
        Phone TEXT,
        Email TEXT,
        Address TEXT,
        GoogleMap TEXT,
        Facebook TEXT,
        Instagram TEXT,
        LinkedIn TEXT,
        Youtube TEXT,
        Twitter TEXT,
        WhatsApp TEXT,
        SeoTitle TEXT,
        SeoDescription TEXT,
        Favicon TEXT
      );

      CREATE TABLE IF NOT EXISTS AdminLogs (
        Id INTEGER PRIMARY KEY AUTOINCREMENT,
        AdminEmail TEXT,
        Action TEXT,
        Details TEXT,
        Timestamp TEXT
      );
    `);
  }

  private initializeSeedData() {
    const settingsCount = (this.db.prepare('SELECT COUNT(*) as count FROM Settings').get() as { count: number }).count;
    if (settingsCount === 0) {
      this.insertDefaultSettings();
    }

    const adminCount = (this.db.prepare('SELECT COUNT(*) as count FROM Admins').get() as { count: number }).count;
    if (adminCount === 0) {
      this.seedDefaultAdmins();
    }

    const pagesCount = (this.db.prepare('SELECT COUNT(*) as count FROM Pages').get() as { count: number }).count;
    if (pagesCount === 0) {
      this.seedDefaultPages();
    }

    if (fs.existsSync(LEGACY_JSON_FILE)) {
      this.migrateLegacyJson();
    }
  }

  private insertDefaultSettings() {
    const defaultSettings: Settings = {
      CompanyName: 'AEK Yayıncılık Ltd. Şti.',
      Logo: 'AEK',
      Phone: '',
      Email: '',
      Address: '',
      GoogleMap: '',
      Facebook: '',
      Instagram: '',
      LinkedIn: '',
      Youtube: '',
      Twitter: '',
      WhatsApp: '',
      SeoTitle: 'AEK Yayıncılık | Akademik, Tarih, Sosyoloji ve Kültür Yayınları',
      SeoDescription: 'Akademik hakemli kitaplar, tarih, sosyoloji, felsefe, hukuk ve çağdaş edebiyat eserlerinin prestijli yayın adresi.',
      Favicon: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=32',
    };
    this.db.prepare(`
      INSERT INTO Settings (Id, CompanyName, Logo, Phone, Email, Address, GoogleMap, Facebook, Instagram, LinkedIn, Youtube, Twitter, WhatsApp, SeoTitle, SeoDescription, Favicon)
      VALUES (1, @CompanyName, @Logo, @Phone, @Email, @Address, @GoogleMap, @Facebook, @Instagram, @LinkedIn, @Youtube, @Twitter, @WhatsApp, @SeoTitle, @SeoDescription, @Favicon)
    `).run(defaultSettings);
  }

  private seedDefaultAdmins() {
    const now = new Date().toISOString();
    const stmt = this.db.prepare(`
      INSERT INTO Admins (Name, Email, PasswordHash, Role, CreatedDate, IsActive)
      VALUES (@Name, @Email, @PasswordHash, @Role, @CreatedDate, @IsActive)
    `);
    stmt.run({
      Name: 'Admin',
      Email: 'admin',
      PasswordHash: hashPassword('12345+'),
      Role: 'SuperAdmin',
      CreatedDate: now,
      IsActive: 1,
    });
    stmt.run({
      Name: 'Editör Kullanıcı',
      Email: 'editor@aekyayincilik.com',
      PasswordHash: hashPassword('Editor123!'),
      Role: 'Editor',
      CreatedDate: now,
      IsActive: 1,
    });
  }

  private seedDefaultPages() {
    const stmt = this.db.prepare(`
      INSERT INTO Pages (Title, Slug, Content, SeoTitle, SeoDescription)
      VALUES (@Title, @Slug, @Content, @SeoTitle, @SeoDescription)
    `);
    const pages = [
      {
        Title: 'Hakkımızda',
        Slug: 'hakkimizda',
        Content: 'DENEME DENEME DENEME',
        SeoTitle: 'Hakkımızda | AEK Yayıncılık',
        SeoDescription: '',
      },
      {
        Title: 'Yayın İlkeleri ve Hakem Süreci',
        Slug: 'yayin-ilkeleri',
        Content: '',
        SeoTitle: 'Yayın İlkeleri & Akademik Hakem Süreci | AEK Yayıncılık',
        SeoDescription: '',
      },
      {
        Title: 'KVKK Aydınlatma Metni',
        Slug: 'kvkk',
        Content: '',
        SeoTitle: 'KVKK Aydınlatma Metni | AEK Yayıncılık',
        SeoDescription: '',
      },
      {
        Title: 'Gizlilik Politikası',
        Slug: 'gizlilik-politikasi',
        Content: '',
        SeoTitle: 'Gizlilik Politikası | AEK Yayıncılık',
        SeoDescription: '',
      },
      {
        Title: 'Çerez Politikası',
        Slug: 'cerez-politikasi',
        Content: '',
        SeoTitle: 'Çerez Politikası | AEK Yayıncılık',
        SeoDescription: '',
      },
    ];
    const transaction = this.db.transaction((items: any[]) => {
      for (const item of items) {
        stmt.run(item);
      }
    });
    transaction(pages);
  }

  private migrateLegacyJson() {
    try {
      const raw = fs.readFileSync(LEGACY_JSON_FILE, 'utf8');
      const legacy = JSON.parse(raw);
      const bookCount = (this.db.prepare('SELECT COUNT(*) AS count FROM Books').get() as { count: number }).count;
      if (bookCount > 0) return;

      const adminsRepo = new Repository<Admin>('Admins', this.db, ['IsActive']);
      const categoriesRepo = new Repository<Category>('Categories', this.db);
      const authorsRepo = new Repository<Author>('Authors', this.db, [], ['SocialLinks']);
      const booksRepo = new Repository<Book>('Books', this.db, ['Featured', 'Active']);
      const newsRepo = new Repository<News>('News', this.db);
      const announcementsRepo = new Repository<Announcement>('Announcements', this.db);
      const sliderRepo = new Repository<SliderItem>('Slider', this.db);
      const pagesRepo = new Repository<Page>('Pages', this.db);
      const contactRepo = new Repository<ContactMessage>('ContactMessages', this.db, ['IsRead']);
      const galleryRepo = new Repository<GalleryItem>('Gallery', this.db);
      const testimonialRepo = new Repository<Testimonial>('Testimonials', this.db);
      const partnerRepo = new Repository<Partner>('Partners', this.db);
      const adminLogsRepo = new Repository<AdminLog>('AdminLogs', this.db);

      const transaction = this.db.transaction(() => {
        if (Array.isArray(legacy.Admins)) {
          for (const admin of legacy.Admins) {
            adminsRepo.add({
              Name: admin.Name,
              Email: admin.Email,
              PasswordHash: admin.PasswordHash,
              Role: admin.Role,
              CreatedDate: admin.CreatedDate,
              IsActive: admin.IsActive,
            });
          }
        }

        if (Array.isArray(legacy.Categories)) {
          for (const category of legacy.Categories) {
            categoriesRepo.add({ Name: category.Name, Slug: category.Slug });
          }
        }

        if (Array.isArray(legacy.Authors)) {
          for (const author of legacy.Authors) {
            authorsRepo.add({
              Name: author.Name,
              Biography: author.Biography,
              Photo: author.Photo,
              SocialLinks: author.SocialLinks || {},
            });
          }
        }

        if (Array.isArray(legacy.Books)) {
          for (const book of legacy.Books) {
            booksRepo.add({
              Title: book.Title,
              AuthorId: book.AuthorId,
              ISBN: book.ISBN,
              CategoryId: book.CategoryId,
              PublishDate: book.PublishDate,
              Description: book.Description,
              CoverImage: book.CoverImage,
              PDFPreview: book.PDFPreview,
              Featured: book.Featured,
              Active: book.Active,
            });
          }
        }

        if (Array.isArray(legacy.News)) {
          for (const item of legacy.News) {
            newsRepo.add({
              Title: item.Title,
              Slug: item.Slug,
              Summary: item.Summary,
              Content: item.Content,
              CoverImage: item.CoverImage,
              PublishDate: item.PublishDate,
            });
          }
        }

        if (Array.isArray(legacy.Announcements)) {
          for (const item of legacy.Announcements) {
            announcementsRepo.add({
              Title: item.Title,
              Content: item.Content,
              StartDate: item.StartDate,
              EndDate: item.EndDate,
            });
          }
        }

        if (Array.isArray(legacy.Slider)) {
          for (const item of legacy.Slider) {
            sliderRepo.add({
              Title: item.Title,
              Subtitle: item.Subtitle,
              ButtonText: item.ButtonText,
              ButtonLink: item.ButtonLink,
              Image: item.Image,
              SortOrder: item.SortOrder,
            });
          }
        }

        if (Array.isArray(legacy.Pages)) {
          for (const page of legacy.Pages) {
            pagesRepo.add({
              Title: page.Title,
              Slug: page.Slug,
              Content: page.Content,
              SeoTitle: page.SeoTitle,
              SeoDescription: page.SeoDescription,
            });
          }
        }

        if (Array.isArray(legacy.ContactMessages)) {
          for (const message of legacy.ContactMessages) {
            contactRepo.add({
              Name: message.Name,
              Email: message.Email,
              Phone: message.Phone,
              Subject: message.Subject,
              Message: message.Message,
              CreatedDate: message.CreatedDate,
              IsRead: message.IsRead,
            });
          }
        }

        if (Array.isArray(legacy.Gallery)) {
          for (const item of legacy.Gallery) {
            galleryRepo.add({
              Image: item.Image,
              Title: item.Title,
              Category: item.Category,
            });
          }
        }

        if (Array.isArray(legacy.Testimonials)) {
          for (const item of legacy.Testimonials) {
            testimonialRepo.add({
              Name: item.Name,
              Title: item.Title,
              Comment: item.Comment,
              Photo: item.Photo,
            });
          }
        }

        if (Array.isArray(legacy.Partners)) {
          for (const item of legacy.Partners) {
            partnerRepo.add({
              Name: item.Name,
              Logo: item.Logo,
              Website: item.Website,
            });
          }
        }

        if (Array.isArray(legacy.AdminLogs)) {
          for (const item of legacy.AdminLogs) {
            adminLogsRepo.add({
              AdminEmail: item.AdminEmail,
              Action: item.Action,
              Details: item.Details,
              Timestamp: item.Timestamp,
            });
          }
        }

        if (legacy.Settings) {
          this.db
            .prepare(`
              INSERT OR REPLACE INTO Settings (Id, CompanyName, Logo, Phone, Email, Address, GoogleMap, Facebook, Instagram, LinkedIn, Youtube, Twitter, WhatsApp, SeoTitle, SeoDescription, Favicon)
              VALUES (1, @CompanyName, @Logo, @Phone, @Email, @Address, @GoogleMap, @Facebook, @Instagram, @LinkedIn, @Youtube, @Twitter, @WhatsApp, @SeoTitle, @SeoDescription, @Favicon)
            `)
            .run({
              CompanyName: legacy.Settings.CompanyName,
              Logo: legacy.Settings.Logo,
              Phone: legacy.Settings.Phone,
              Email: legacy.Settings.Email,
              Address: legacy.Settings.Address,
              GoogleMap: legacy.Settings.GoogleMap,
              Facebook: legacy.Settings.Facebook,
              Instagram: legacy.Settings.Instagram,
              LinkedIn: legacy.Settings.LinkedIn,
              Youtube: legacy.Settings.Youtube,
              Twitter: legacy.Settings.Twitter,
              WhatsApp: legacy.Settings.WhatsApp,
              SeoTitle: legacy.Settings.SeoTitle,
              SeoDescription: legacy.Settings.SeoDescription,
              Favicon: legacy.Settings.Favicon,
            });
        }
      });
      transaction();
    } catch (err) {
      console.error('Legacy JSON migration failed:', err);
    }
  }

  public getConnection(): BetterSqlite3.Database {
    return this.db;
  }

  public getSettings(): Settings {
    const row = this.db.prepare('SELECT * FROM Settings WHERE Id = 1').get();
    if (!row) {
      throw new Error('Ayarlar yüklenemedi.');
    }
    return deserializeRow<Settings>(row);
  }

  public updateSettings(settings: Partial<Settings>): Settings {
    const current = this.getSettings();
    const next = { ...current, ...settings };
    this.db
      .prepare(`
        UPDATE Settings SET
          CompanyName = @CompanyName,
          Logo = @Logo,
          Phone = @Phone,
          Email = @Email,
          Address = @Address,
          GoogleMap = @GoogleMap,
          Facebook = @Facebook,
          Instagram = @Instagram,
          LinkedIn = @LinkedIn,
          Youtube = @Youtube,
          Twitter = @Twitter,
          WhatsApp = @WhatsApp,
          SeoTitle = @SeoTitle,
          SeoDescription = @SeoDescription,
          Favicon = @Favicon
        WHERE Id = 1
      `)
      .run(next);
    return next;
  }
}

export function hashPassword(password: string): string {
  let hash = 0;
  const salt = 'AEK_SALT_2026_';
  const salted = salt + password;
  for (let i = 0; i < salted.length; i++) {
    const char = salted.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Buffer.from(hash.toString()).toString('base64');
}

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
    const sqlite = this.db.getConnection();

    this.Admins = new Repository<Admin>('Admins', sqlite, ['IsActive']);
    this.Books = new Repository<Book>('Books', sqlite, ['Featured', 'Active']);
    this.Authors = new Repository<Author>('Authors', sqlite, [], ['SocialLinks']);
    this.Categories = new Repository<Category>('Categories', sqlite);
    this.News = new Repository<News>('News', sqlite);
    this.Announcements = new Repository<Announcement>('Announcements', sqlite);
    this.Slider = new Repository<SliderItem>('Slider', sqlite);
    this.Pages = new Repository<Page>('Pages', sqlite);
    this.ContactMessages = new Repository<ContactMessage>('ContactMessages', sqlite, ['IsRead']);
    this.Gallery = new Repository<GalleryItem>('Gallery', sqlite);
    this.Testimonials = new Repository<Testimonial>('Testimonials', sqlite);
    this.Partners = new Repository<Partner>('Partners', sqlite);
    this.AdminLogs = new Repository<AdminLog>('AdminLogs', sqlite);
  }

  public getSettings(): Settings {
    return this.db.getSettings();
  }

  public updateSettings(settings: Partial<Settings>): Settings {
    return this.db.updateSettings(settings);
  }

  public logActivity(adminEmail: string, action: string, details: string) {
    this.AdminLogs.add({
      AdminEmail: adminEmail,
      Action: action,
      Details: details,
      Timestamp: new Date().toISOString(),
    });
  }
}
