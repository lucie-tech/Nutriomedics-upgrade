export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export interface HeroSlide {
  id: number;
  tag: string;
  title: string;
  description: string;
  imageUrl: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  slug: string;
  tagline: string;
  status: string;
  featured: boolean;
  clinicalBenefits: string;
  imageUrl: string | null;
  createdAt?: string;
}

export interface ServiceItem {
  id: number;
  title: string;
  description: string;
  slug?: string;
  iconKey?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ResearchArea {
  id: number;
  title: string;
  description: string;
  focusTag?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface Partnership {
  id: number;
  partnerType?: string;
  organizationName: string;
  description: string;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface BlogPost {
  id: number;
  title: string;
  content: string;
  status: string;
  documentUrl?: string | null;
  documentName?: string | null;
  imageUrl?: string | null;
  createdAt?: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  additionalInfo?: string | null;
  category: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ContactMessage {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt?: string;
  repliedAt?: string;
  replyMessage?: string;
}

export interface PaginatedMessages {
  messages: ContactMessage[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  unreadCount: number;
  readCount: number;
  repliedCount: number;
}
