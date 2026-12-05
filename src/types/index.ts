export type ProductCategory = 'website' | 'game-edukasi' | 'canva' | 'powerpoint';

export type ProductBadge = 'Terlaris' | 'Baru' | 'Pilihan' | 'Promo Spesial';

export type DeliveryMethod = 'zip' | 'pdf' | 'link' | 'canva' | 'web';

export interface Product {
  id: string;
  title: string;
  slug: string;
  category: ProductCategory;
  badge?: ProductBadge;
  shortDescription: string;
  fullDescription: string;
  price: number;
  promoPrice?: number;
  discountPercentage?: number;
  rating: number;
  soldCount: number;
  thumbnail: string;
  gallery: string[];
  benefits: string[];
  features: string[];
  packageContent: string[];
  specifications: Record<string, string>;
  deliveryMethod: DeliveryMethod;
  downloadUrl: string;
  demoUrl?: string;
  status: 'published' | 'draft';
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  addedAt: string;
}

export type PaymentMethod = 'qris' | 'gopay' | 'bca_va' | 'bri_va' | 'mandiri_va' | 'transfer_bank';

export type PaymentStatus = 
  | 'Menunggu Pembayaran'
  | 'Menunggu Konfirmasi Admin'
  | 'Pembayaran Terverifikasi'
  | 'Selesai'
  | 'Ditolak'
  | 'pending'
  | 'paid'
  | 'failed'
  | 'expired'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productTitle: string;
  price: number;
  thumbnail: string;
  downloadUrl: string;
  deliveryMethod: DeliveryMethod;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  qrisData?: {
    qrString: string;
    expiredAt: string;
  };
  vaNumber?: string;
  createdAt: string;
  paidAt?: string;
  verifiedAt?: string;
  proofImageUrl?: string;
  rejectionReason?: string;
  adminNotes?: string;
}

export interface Coupon {
  code: string;
  discountPercent?: number;
  discountNominal?: number;
  minPurchase: number;
  isActive: boolean;
  validUntil: string;
  usageCount: number;
}

export interface Review {
  id: string;
  authorName: string;
  role: string;
  avatar?: string;
  rating: number;
  comment: string;
  productName: string;
  date: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  supportEmail: string;
  isDemoPaymentMode: boolean;
  midtransClientKey?: string;
  midtransServerKeyConfigured?: boolean;
  logoUrl?: string;
  qrisImageUrl?: string;
  bankAccounts?: BankAccount[];
}

export interface FounderProfile {
  name: string;
  role: string;
  tagline: string;
  photo: string;
  bio: string;
  experienceYears: number;
  completedProjects: number;
  clientSatisfaction: number;
  skills: string[];
  certifications: string[];
  socialLinks: {
    github?: string;
    linkedin?: string;
    instagram?: string;
    whatsapp?: string;
    email?: string;
  };
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: 'Web App' | 'Edu Game' | 'Canva Design' | 'Presentation' | 'Bespoke';
  client: string;
  year: string;
  description: string;
  impact: string;
  techStack: string[];
  image: string;
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
}

export interface SiteComponentConfig {
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  announcementBadge: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  heroImage?: string;
  trustPoints: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
  }>;
  quickReplies: Array<{
    id: string;
    label: string;
    text: string;
  }>;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  details: string;
}
