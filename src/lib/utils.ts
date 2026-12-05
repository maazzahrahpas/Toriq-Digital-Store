import { Order, PaymentStatus } from '../types';

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

export function generateOrderNumber(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `TDS-${dateStr}-${randomSuffix}`;
}

export function buildWhatsAppLink(phoneNumber: string, message: string): string {
  // Normalize phone number (strip spaces, dashes, +, leading 0 replaced with 62)
  let cleanNumber = phoneNumber.replace(/\D/g, '');
  if (cleanNumber.startsWith('0')) {
    cleanNumber = '62' + cleanNumber.substring(1);
  } else if (!cleanNumber.startsWith('62')) {
    cleanNumber = '62' + cleanNumber;
  }
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds the exact required WhatsApp confirmation message:
 * - Nama pembeli
 * - Nama produk
 * - Nomor/order ID
 * - Jumlah pembayaran
 * - Waktu pembayaran
 * - Instruksi: "Mohon konfirmasi pembayaran dan kirimkan bukti pembayaran."
 */
export function buildOrderConfirmationWAMessage(order: Order, storeName: string = 'Toriq Digital Store'): string {
  const productNames = order.items.map((it) => it.productTitle).join(', ');
  
  // Format Indonesian date and time
  const orderDate = new Date(order.createdAt || Date.now());
  const formattedDateTime = orderDate.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  return `Halo Admin ${storeName}, saya ingin mengonfirmasi pembayaran untuk pesanan:

• Nama Pembeli: ${order.customerName}
• Nama Produk: ${productNames}
• Nomor Order: ${order.orderNumber}
• Jumlah Pembayaran: ${formatIDR(order.totalAmount)}
• Waktu Pembayaran: ${formattedDateTime}
• Metode Pembayaran: ${order.paymentMethod.replace(/_/g, ' ').toUpperCase()}

Mohon konfirmasi pembayaran dan kirimkan bukti pembayaran.`;
}

export type CanonicalOrderStatus = 
  | 'Menunggu Pembayaran'
  | 'Menunggu Konfirmasi Admin'
  | 'Pembayaran Terverifikasi'
  | 'Selesai'
  | 'Ditolak';

export function normalizeOrderStatus(status: PaymentStatus | string): CanonicalOrderStatus {
  if (status === 'Pembayaran Terverifikasi' || status === 'paid') {
    return 'Pembayaran Terverifikasi';
  }
  if (status === 'Menunggu Konfirmasi Admin') {
    return 'Menunggu Konfirmasi Admin';
  }
  if (status === 'Selesai') {
    return 'Selesai';
  }
  if (status === 'Ditolak' || status === 'failed' || status === 'cancelled') {
    return 'Ditolak';
  }
  return 'Menunggu Pembayaran';
}

export function getOrderStatusBadgeInfo(status: PaymentStatus | string) {
  const normalized = normalizeOrderStatus(status);
  switch (normalized) {
    case 'Menunggu Pembayaran':
      return {
        label: 'Menunggu Pembayaran',
        colorClass: 'bg-amber-100 text-amber-900 border-amber-300',
        dotColor: 'bg-amber-500',
        badgeBg: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
        description: 'Menunggu transfer pembayaran dari pembeli'
      };
    case 'Menunggu Konfirmasi Admin':
      return {
        label: 'Menunggu Konfirmasi Admin',
        colorClass: 'bg-blue-100 text-blue-900 border-blue-300',
        dotColor: 'bg-blue-500',
        badgeBg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
        description: 'Admin sedang memeriksa mutasi dana masuk ke rekening'
      };
    case 'Pembayaran Terverifikasi':
      return {
        label: 'Pembayaran Terverifikasi',
        colorClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        dotColor: 'bg-emerald-500',
        badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        description: 'Dana telah terverifikasi masuk ke rekening. Akses unduh aktif!'
      };
    case 'Selesai':
      return {
        label: 'Selesai',
        colorClass: 'bg-purple-100 text-purple-900 border-purple-300',
        dotColor: 'bg-purple-500',
        badgeBg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
        description: 'Pesanan telah selesai dan produk berhasil diakses'
      };
    case 'Ditolak':
      return {
        label: 'Ditolak',
        colorClass: 'bg-rose-100 text-rose-900 border-rose-300',
        dotColor: 'bg-rose-500',
        badgeBg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
        description: 'Dana belum masuk ke mutasi atau bukti pembayaran tidak sesuai'
      };
  }
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateIndonesianPhone(phone: string): boolean {
  const clean = phone.replace(/\D/g, '');
  return clean.length >= 10 && clean.length <= 15;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

