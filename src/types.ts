/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Admin {
  Id: number;
  Name: string;
  Email: string;
  PasswordHash: string;
  Role: string; // 'SuperAdmin' | 'Editor'
  CreatedDate: string;
  IsActive: boolean;
}

export interface Book {
  Id: number;
  Title: string;
  AuthorId: number;
  ISBN: string;
  CategoryId: number;
  PublishDate: string;
  Description: string;
  CoverImage: string; // Base64 or local path
  PDFPreview: string; // Base64 or local path
  Featured: boolean;
  Active: boolean;
}

export interface Author {
  Id: number;
  Name: string;
  Biography: string;
  Photo: string;
  SocialLinks: {
    Twitter?: string;
    LinkedIn?: string;
    Website?: string;
    Instagram?: string;
  };
}

export interface Category {
  Id: number;
  Name: string;
  Slug: string;
}

export interface News {
  Id: number;
  Title: string;
  Slug: string;
  Summary: string;
  Content: string;
  CoverImage: string;
  PublishDate: string;
}

export interface Announcement {
  Id: number;
  Title: string;
  Content: string;
  StartDate: string;
  EndDate: string;
}

export interface SliderItem {
  Id: number;
  Title: string;
  Subtitle: string;
  ButtonText: string;
  ButtonLink: string;
  Image: string;
  SortOrder: number;
}

export interface Page {
  Id: number;
  Title: string;
  Slug: string;
  Content: string;
  SeoTitle: string;
  SeoDescription: string;
}

export interface ContactMessage {
  Id: number;
  Name: string;
  Email: string;
  Phone: string;
  Subject: string;
  Message: string;
  CreatedDate: string;
  IsRead: boolean;
}

export interface GalleryItem {
  Id: number;
  Image: string;
  Title: string;
  Category: string; // e.g., 'Fuar', 'İmza Günü', 'Ofis'
}

export interface Testimonial {
  Id: number;
  Name: string;
  Title: string;
  Comment: string;
  Photo: string;
}

export interface Partner {
  Id: number;
  Name: string;
  Logo: string;
  Website: string;
}

export interface Settings {
  CompanyName: string;
  Logo: string;
  Phone: string;
  Email: string;
  Address: string;
  GoogleMap: string;
  Facebook: string;
  Instagram: string;
  LinkedIn: string;
  Youtube: string;
  Twitter: string;
  WhatsApp: string;
  SeoTitle: string;
  SeoDescription: string;
  Favicon: string;
}

export interface AdminLog {
  Id: number;
  AdminEmail: string;
  Action: string;
  Details: string;
  Timestamp: string;
}
