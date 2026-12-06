// server/app.ts
import express from "express";
import dotenv from "dotenv";
import crypto2 from "crypto";

// server/db.ts
import fs from "fs";
import path from "path";
import crypto from "node:crypto";
import { fileURLToPath } from "url";

// src/data/initialData.ts
var INITIAL_PRODUCTS = [
  {
    id: "prod-web-01",
    title: "Website Profil Sekolah Modern & Terpadu (Next.js/HTML)",
    slug: "website-profil-sekolah-modern",
    category: "website",
    badge: "Terlaris",
    shortDescription: "Source code website profil sekolah siap pakai lengkap dengan modul berita, guru, galeri prestasi, dan PPDB online.",
    fullDescription: "Template source code website profil sekolah dan madrasah modern dengan desain elegan, mobile-responsive, dan SEO ready. Sangat cocok untuk SD, SMP, SMA/SMK, maupun pesantren yang ingin memiliki identitas digital profesional tanpa perlu mulai coding dari nol. Dilengkapi panduan instalasi lengkap dan video tutorial cara kustomisasi logo, warna, dan konten.",
    price: 35e4,
    promoPrice: 199e3,
    discountPercentage: 43,
    rating: 4.9,
    soldCount: 148,
    thumbnail: "/images/product_website_school_1790414745509.jpg",
    gallery: [
      "/images/product_website_school_1790414745509.jpg",
      "/images/hero_digital_showcase_1790414729855.jpg"
    ],
    benefits: [
      "Meningkatkan kredibilitas & citra profesional institusi pendidikan",
      "Menghemat biaya pembuatan website hingga 85% dibanding jasa vendor",
      "Mudah diedit tanpa harus paham bahasa pemrograman rumit",
      "Sudah dilengkapi formulir pendaftaran siswa baru (PPDB) terhubung WhatsApp"
    ],
    features: [
      "Desain ultra-responsif untuk smartphone, tablet & laptop",
      "Halaman: Beranda, Profil Visi Misi, Daftar Pendidik, Berita/Artikel, Prestasi, Kontak",
      "Kecepatan loading tinggi dengan struktur kode bersih (Clean Architecture)",
      "Optimasi SEO on-page lengkap dengan OpenGraph & Schema.org Edukasi",
      "Dokumentasi instalasi step-by-step dalam bahasa Indonesia"
    ],
    packageContent: [
      "Full Source Code Website siap deploy",
      "Buku Panduan PDF Cara Kustomisasi & Setup Hosting Gratis",
      "Aset Icon, Gambar Mockup, & Ilustrasi Lisensi Bebas",
      "Dukungan konsultasi teknis via WhatsApp grup/private"
    ],
    specifications: {
      "Format File": "ZIP Source Code (HTML5/Tailwind/React)",
      "Kompatibilitas": "Vercel, Netlify, cPanel, Cloudflare Pages",
      "Lisensi": "Commercial Use untuk 1 Sekolah / Lembaga",
      "Versi": "v2.4 (Update Terbaru 2026)"
    },
    deliveryMethod: "zip",
    downloadUrl: "https://drive.google.com/file/d/demo-school-website/view?usp=sharing",
    demoUrl: "https://demo-school.toriqdigitalstore.com",
    status: "published",
    seoTitle: "Website Profil Sekolah Modern Siap Pakai \u2013 Toriq Digital Store",
    seoDescription: "Download source code website sekolah modern lengkap dengan PPDB dan berita. Mudah dipasang dan siap pakai untuk SD, SMP, SMA.",
    createdAt: "2026-02-15T08:00:00.000Z"
  },
  {
    id: "prod-game-01",
    title: "Game Edukasi Mengenal Huruf, Angka & Hewan Interaktif",
    slug: "game-edukasi-mengenal-huruf-angka",
    category: "game-edukasi",
    badge: "Terlaris",
    shortDescription: "Game pembelajaran HTML5 interaktif untuk anak PAUD, TK, dan SD kelas awal dengan audio pengucapan suara ceria.",
    fullDescription: "Paket game edukasi digital berbasis web (HTML5) yang dirancang khusus untuk merangsang kognitif anak usia dini. Menyajikan materi pengenalan huruf alfabet A-Z, angka 1-20, suara hewan, dan kuis tebak warna dengan animasi visual interaktif dan sound effect ceria. Dapat dijalankan langsung di browser HP, tablet, maupun layar interaktif smart board kelas.",
    price: 185e3,
    promoPrice: 99e3,
    discountPercentage: 46,
    rating: 4.95,
    soldCount: 312,
    thumbnail: "/images/product_game_edu_1790414761452.jpg",
    gallery: [
      "/images/product_game_edu_1790414761452.jpg",
      "/images/hero_digital_showcase_1790414729855.jpg"
    ],
    benefits: [
      "Membuat suasana belajar anak menjadi seru dan tidak membosankan",
      "Dapat digunakan sebagai media ajar guru di kelas atau bermain anak di rumah",
      "Bisa dimainkan offline tanpa kuota internet setelah diunduh",
      "Tidak ada iklan (ad-free) sehingga aman 100% untuk anak-anak"
    ],
    features: [
      "Materi: Pengenalan Huruf, Menulis Angka, Suara Hewan, Kuis Tebak Warna",
      "Audio narasi suara anak Indonesia ramah dan interaktif",
      "Sistem skor bintang dan reward animasi pencapaian",
      "Responsif touchscreen pada iPad, Android tablet, smartphone, & PC",
      "Kode sumber HTML5/JS ringan tanpa perlu install aplikasi berat"
    ],
    packageContent: [
      "File Game HTML5 siap pakai (bisa langsung dibuka offline)",
      "Paket Audio Suara dan Gambar Aset Kartun Edukatif",
      "Panduan cara menyematkan game ke website guru atau Google Classroom",
      "Akses update level materi baru selamanya"
    ],
    specifications: {
      "Format File": "HTML5 / Javascript Web Game (ZIP)",
      "Platform": "Chrome, Safari, Edge, Android, iOS, Windows",
      "Ukuran File": "18.4 MB",
      "Lisensi": "Lifetime Personal & School Classroom Use"
    },
    deliveryMethod: "zip",
    downloadUrl: "https://drive.google.com/file/d/demo-game-edukasi/view?usp=sharing",
    demoUrl: "https://demo-game.toriqdigitalstore.com",
    status: "published",
    seoTitle: "Game Edukasi Mengenal Huruf & Angka Interaktif \u2013 Toriq Digital Store",
    seoDescription: "Beli game edukasi anak PAUD/TK berbasis HTML5. Belajar mengenal alfabet, angka, dan suara hewan interaktif tanpa iklan.",
    createdAt: "2026-02-18T10:30:00.000Z"
  },
  {
    id: "prod-canva-01",
    title: "Template Canva Media Pembelajaran & RPP Interaktif Guru (150+ Slide)",
    slug: "template-canva-media-pembelajaran-guru",
    category: "canva",
    badge: "Pilihan",
    shortDescription: "150+ desain template Canva siap edit untuk slide presentasi guru, LKPD siswa, modul ajar, dan sertifikat kelulusan.",
    fullDescription: "Koleksi mega bundle 150+ template Canva premium untuk guru dan tenaga pendidik di era Kurikulum Merdeka. Desain dirancang oleh instructional designer profesional agar materi ajar lebih mudah dipahami siswa, menarik visualnya, dan menghemat waktu persiapan mengajar hingga berjam-jam. Cukup klik link Canva, buka di akun Canva gratis maupun Pro, lalu ubah teks dan foto sesuai kebutuhan!",
    price: 15e4,
    promoPrice: 79e3,
    discountPercentage: 47,
    rating: 4.88,
    soldCount: 520,
    thumbnail: "/images/product_canva_teach_1790414780226.jpg",
    gallery: [
      "/images/product_canva_teach_1790414780226.jpg",
      "/images/hero_digital_showcase_1790414729855.jpg"
    ],
    benefits: [
      "Hemat waktu membuat media ajar dari 4 jam menjadi hanya 15 menit",
      "Murid lebih fokus dan antusias mengikuti pemaparan materi di kelas",
      "Bisa diedit di akun Canva Gratis (tidak wajib berlangganan Canva Pro)",
      "Bisa diakses dari HP (aplikasi Canva) maupun laptop/PC browser"
    ],
    features: [
      "150+ Variasi Slide Pembelajaran Tematik & Interaktif",
      "Template Lembar Kerja Peserta Didik (LKPD) siap print",
      "Template Sertifikat Apresiasi Siswa & Piagam Lomba",
      "Infografis materi sains, matematika, bahasa, dan sosial",
      "Full editable font, warna, tata letak, dan grafis"
    ],
    packageContent: [
      "Tautan Akses Langsung Template Canva Resmi (One-Click Copy)",
      "Panduan PDF Trik Menggunakan Canva untuk Pemula",
      "Daftar Kode Elemen Rahasia Canva Gratis untuk Desain Menarik",
      "Bonus 30 Font Estetik Rekomendasi Pendidikan"
    ],
    specifications: {
      "Aplikasi": "Canva (Gratis & Pro)",
      "Tipe Akses": "Canva Template Link Instan",
      "Jumlah Desain": "150+ Halaman Template Siap Pakai",
      "Lisensi": "Unlimited Private Use untuk Guru & Sekolah"
    },
    deliveryMethod: "canva",
    downloadUrl: "https://www.canva.com/design/DAF-DEMO-TORIQ-TEACHER/view",
    status: "published",
    seoTitle: "Template Canva Media Pembelajaran Guru Siap Edit \u2013 Toriq Digital Store",
    seoDescription: "Kumpulan 150+ template Canva untuk presentasi materi sekolah, lembar kerja siswa (LKPD), dan modul kurikulum guru.",
    createdAt: "2026-02-20T14:15:00.000Z"
  },
  {
    id: "prod-ppt-01",
    title: "Template PPT Presentasi Profesional, Skripsi & Sidang Tesis (90+ Slide)",
    slug: "template-ppt-presentasi-profesional",
    category: "powerpoint",
    badge: "Terlaris",
    shortDescription: "Template slide PowerPoint elegan dengan animasi mulus, infografis data chart, dan layout terstruktur untuk sidang akademik & bisnis.",
    fullDescription: "Template presentasi Microsoft PowerPoint tingkat eksekutif yang dirancang untuk kebutuhan sidang skripsi, tesis, presentasi laporan kerja, dan proposal bisnis penting. Mengusung konsep visual modern, tata letak proporsional, serta diagram data yang mudah dimodifikasi di Excel. Memberikan impresi meyakinkan kepada dosen penguji maupun klien profesional.",
    price: 16e4,
    promoPrice: 85e3,
    discountPercentage: 47,
    rating: 4.92,
    soldCount: 438,
    thumbnail: "/images/product_ppt_deck_1790414793667.jpg",
    gallery: [
      "/images/product_ppt_deck_1790414793667.jpg",
      "/images/hero_digital_showcase_1790414729855.jpg"
    ],
    benefits: [
      "Membuat presentasi terlihat meyakinkan, elegan, dan profesional",
      "Dilengkapi struktur urutan baku sidang akademik (Bab 1 s/d Bab 5)",
      "Mudah diedit di PowerPoint, Google Slides, maupun Keynote",
      "Grafik & chart otomatis sinkron dengan data Excel Anda"
    ],
    features: [
      "90+ Slide Unik Beresolusi Tinggi Full HD 16:9 Widescreen",
      "Transisi & animasi halus tanpa kesan berlebihan atau lambat",
      "500+ Vektor Icon Kategori Bisnis, Pendidikan, dan Teknologi",
      "Diagram alur penelitian, timeline metode, dan tabel perbandingan data",
      "Variasi tema warna terang (Light) dan gelap elegan (Dark)"
    ],
    packageContent: [
      "File Master PowerPoint (.PPTX) 90+ Slide",
      "File Master Google Slides Link",
      "Paket Font Premium Gratis & Panduan Instalasi",
      "Panduan Singkat Teknik Presentasi Memukau & Menghadapi Pertanyaan Sidang"
    ],
    specifications: {
      "Format File": "PPTX & Google Slides",
      "Rasio Layar": "16:9 Full HD (1920x1080)",
      "Kompatibilitas": "PowerPoint 2016+, Office 365, Google Slides",
      "Lisensi": "Single User Commercial & Academic Use"
    },
    deliveryMethod: "pdf",
    downloadUrl: "https://drive.google.com/file/d/demo-ppt-professional/view?usp=sharing",
    status: "published",
    seoTitle: "Template PPT Presentasi Sidang Skripsi & Bisnis \u2013 Toriq Digital Store",
    seoDescription: "Download template PowerPoint profesional 90+ slide untuk sidang skripsi, proposal tesis, dan presentasi kerja.",
    createdAt: "2026-02-25T09:40:00.000Z"
  },
  {
    id: "prod-web-02",
    title: "Landing Page Bisnis UMKM & Portfolio Kreatif High-Converting",
    slug: "landing-page-bisnis-umkm-portfolio",
    category: "website",
    badge: "Baru",
    shortDescription: "Template landing page konversi tinggi untuk jualan produk, jasa konsultasi, kursus, dan profil portofolio UMKM.",
    fullDescription: "Template website satu halaman (One-page Landing Page) yang dioptimasi khusus untuk memaksimalkan konversi penjualan produk atau jasa UMKM. Terintegrasi tombol Direct to WhatsApp dengan pesan order otomatis, galeri ulasan pembeli, tabel daftar harga, dan countdown promo.",
    price: 29e4,
    promoPrice: 165e3,
    discountPercentage: 43,
    rating: 4.86,
    soldCount: 89,
    thumbnail: "/images/product_website_school_1790414745509.jpg",
    gallery: [
      "/images/product_website_school_1790414745509.jpg",
      "/images/hero_digital_showcase_1790414729855.jpg"
    ],
    benefits: [
      "Meningkatkan persentase pengunjung menjadi pembeli via WhatsApp",
      "Tampilan premium layaknya website brand startup besar",
      "Dapat di-hosting gratis selamanya di Vercel atau GitHub Pages",
      "Loading cepat di bawah 1.5 detik pada koneksi internet seluler"
    ],
    features: [
      "Section: Hero Penawaran, Masalah & Solusi, Testimoni, Pricing, FAQ, Footer",
      "Direct WhatsApp checkout generator dengan nama produk otomatis",
      "Mobile first design ramah pengguna Instagram Ads / TikTok Ads",
      "Kode bersih dengan Tailwind CSS dan HTML5 / React"
    ],
    packageContent: [
      "Source Code Lengkap Landing Page",
      "File JSON Komponen & Dokumentasi Penggunaan",
      "Panduan Setup Domain Sendiri (.com/.id)"
    ],
    specifications: {
      "Format File": "ZIP Source Code Web",
      "Kompatibilitas": "Semua browser modern & web hosting",
      "Lisensi": "Multi-site Personal & UMKM"
    },
    deliveryMethod: "zip",
    downloadUrl: "https://drive.google.com/file/d/demo-landing-umkm/view?usp=sharing",
    status: "published",
    seoTitle: "Template Landing Page UMKM Konversi Tinggi \u2013 Toriq Digital Store",
    seoDescription: "Beli template landing page siap pakai untuk promosi produk UMKM dengan tombol chat WhatsApp otomatis.",
    createdAt: "2026-03-01T11:00:00.000Z"
  },
  {
    id: "prod-canva-02",
    title: "Template Canva Feed & Story Instagram Edukatif & Bisnis (100+ Template)",
    slug: "template-canva-feed-instagram-edukatif",
    category: "canva",
    badge: "Baru",
    shortDescription: "Paket template desain feed carousel, infografis tips, microblog, dan story Instagram untuk akun edukasi & jualan.",
    fullDescription: "Tingkatkan engagement dan pengikut akun media sosial Anda dengan 100+ template Canva siap pakai bertema edukasi, tips bermanfaat, dan promosi produk. Sangat cocok untuk guru yang mengelola akun edukasi, tutor privat, kreator konten, serta pelaku UMKM.",
    price: 13e4,
    promoPrice: 69e3,
    discountPercentage: 47,
    rating: 4.84,
    soldCount: 205,
    thumbnail: "/images/product_canva_teach_1790414780226.jpg",
    gallery: [
      "/images/product_canva_teach_1790414780226.jpg",
      "/images/hero_digital_showcase_1790414729855.jpg"
    ],
    benefits: [
      "Konsisten posting setiap hari tanpa bingung memikirkan desain grafis",
      "Tampilan feed rapi, teratur, dan profesional bernilai tinggi",
      "Bisa disesuaikan dengan warna identitas (brand color) Anda"
    ],
    features: [
      "60 Template Feed Persegi (1080x1080)",
      "20 Template Carousel Slide Sambung Edukatif",
      "20 Template Instagram Story & Reels Cover (1080x1920)",
      "Format Canva editable gratis"
    ],
    packageContent: [
      "Tautan Akses Template Canva",
      "Bonus Kalender Konten 30 Hari Ide Edukasi",
      "Panduan Export Gambar Kualitas HD"
    ],
    specifications: {
      "Aplikasi": "Canva Gratis & Pro",
      "Tipe Akses": "Canva Shared Template Link",
      "Lisensi": "Unlimited Social Media Usage"
    },
    deliveryMethod: "canva",
    downloadUrl: "https://www.canva.com/design/DAF-DEMO-FEED/view",
    status: "published",
    seoTitle: "Template Canva Feed Instagram Edukatif & Bisnis \u2013 Toriq Digital Store",
    seoDescription: "Koleksi 100+ template Canva feed dan carousel Instagram untuk konten edukasi dan promosi bisnis.",
    createdAt: "2026-03-05T13:20:00.000Z"
  }
];
var INITIAL_COUPONS = [
  {
    code: "TORIQHEMAT15",
    discountPercent: 15,
    minPurchase: 5e4,
    isActive: true,
    validUntil: "2026-12-31",
    usageCount: 42
  },
  {
    code: "GURUJUARA",
    discountNominal: 25e3,
    minPurchase: 75e3,
    isActive: true,
    validUntil: "2026-12-31",
    usageCount: 88
  },
  {
    code: "MAHASISWA20",
    discountPercent: 20,
    minPurchase: 6e4,
    isActive: true,
    validUntil: "2026-12-31",
    usageCount: 63
  }
];
var INITIAL_REVIEWS = [
  {
    id: "rev-01",
    authorName: "Dra. Sri Wahyuni, M.Pd.",
    role: "Guru SMA Negeri di Surabaya",
    rating: 5,
    comment: "Template Canva dan Game Edukasi dari Toriq Digital Store sangat membantu saya menyiapkan media pembelajaran interaktif. Siswa di kelas jadi jauh lebih bersemangat saat materi disampaikan. Proses unduh instan dan admin WA sangat ramah!",
    productName: "Template Canva Media Pembelajaran Guru",
    date: "12 Maret 2026"
  },
  {
    id: "rev-02",
    authorName: "Rizky Pratama, S.Kom.",
    role: "Mahasiswa Pascasarjana & Freelancer",
    rating: 5,
    comment: "Slide PPT untuk ujian sidang skripsi saya dipuji oleh dosen penguji karena desainnya yang bersih, terstruktur, dan tidak berlebihan. Harganya sangat terjangkau dibanding buat dari nol. Recommended banget!",
    productName: "Template PPT Presentasi Profesional",
    date: "18 Maret 2026"
  },
  {
    id: "rev-03",
    authorName: "Hendra Gunawan",
    role: "Wakil Kepala Sekolah Bidang Humas",
    rating: 5,
    comment: "Source code website profil sekolahnya bersih dan mudah disesuaikan. Dokumentasi yang diberikan sangat runut sehingga kami bisa langsung pasang di hosting sekolah tanpa kendala.",
    productName: "Website Profil Sekolah Modern",
    date: "22 Maret 2026"
  },
  {
    id: "rev-04",
    authorName: "Nurul Hidayati",
    role: "Pemilik Usaha Edu-Toys & UMKM",
    rating: 5,
    comment: "Langsung pakai landing page-nya untuk promo produk kami. Orderan masuk via WhatsApp jadi jauh lebih rapi dan pembeli merasa percaya karena website terlihat profesional.",
    productName: "Landing Page Bisnis UMKM",
    date: "24 Maret 2026"
  }
];
var INITIAL_FAQS = [
  {
    question: "Bagaimana cara membeli produk digital di Toriq Digital Store?",
    answer: 'Pilih produk yang Anda butuhkan, klik tombol "Beli Sekarang" atau masukkan ke keranjang. Pada halaman checkout, masukkan nama, email aktif, dan nomor WhatsApp. Pilih metode pembayaran favorit Anda (QRIS, E-Wallet, atau Virtual Account). Setelah pembayaran terverifikasi, tautan unduh produk digital langsung muncul seketika di layar dan dikirimkan ke email Anda.'
  },
  {
    question: "Bagaimana metode pembayaran yang tersedia?",
    answer: "Kami menyediakan pembayaran otomatis dan instan menggunakan QRIS (mendukung GoPay, OVO, Dana, ShopeePay, LinkAja, BCA Mobile, dan seluruh aplikasi perbankan berstandar QRIS), serta Virtual Account Bank resmi (BCA, BRI, Mandiri, BNI). Kami juga menyediakan opsi verifikasi manual via WhatsApp jika diperlukan."
  },
  {
    question: "Kapan produk digital saya terima setelah bayar?",
    answer: "Produk langsung dapat diakses seketika (instan) secara otomatis begitu pembayaran sukses terverifikasi. Tidak perlu menunggu berjam-jam. Anda dapat mengunduh file atau mengakses link template secara langsung dari halaman konfirmasi pesanan."
  },
  {
    question: "Apakah produk bisa digunakan selamanya (Lifetime Access)?",
    answer: "Ya! Seluruh produk digital yang Anda beli di Toriq Digital Store memiliki lisensi akses selamanya (lifetime access). Anda bebas menggunakannya untuk kebutuhan pribadi, kelas mengajar, sekolah, maupun usaha sesuai ketentuan lisensi produk."
  },
  {
    question: "Bagaimana jika saya mengalami kendala saat download atau membuka file?",
    answer: "Jangan khawatir! Tim Toriq Digital Store siap membantu Anda melalui layanan konsultasi WhatsApp resmi. Anda cukup menghubungi nomor kami atau klik tombol WhatsApp yang ada di pojok kanan bawah website, sebutkan nomor pesanan Anda, dan tim kami akan memandu sampai produk berhasil dibuka."
  },
  {
    question: "Apakah saya bisa konsultasi terlebih dahulu sebelum membeli?",
    answer: 'Tentu saja! Kami sangat senang berdiskusi dengan Anda. Silakan klik tombol "Konsultasi WhatsApp" di bagian atas atau pada halaman detail produk untuk menanyakan spesifikasi, kecocokan produk, atau rekomendasi sesuai kebutuhan Anda.'
  }
];
var DEFAULT_STORE_SETTINGS = {
  storeName: "Toriq Digital Store",
  tagline: "Solusi Digital Kreatif untuk Belajar, Bekerja & Berkarya",
  whatsappNumber: "6281234567890",
  supportEmail: "toriqdigitalstore@gmail.com",
  isDemoPaymentMode: true,
  logoUrl: "/assets/aistudio/DSC05731__2__2f2e9aed.jpg",
  qrisImageUrl: "",
  bankAccounts: [
    {
      bankName: "BCA (Bank Central Asia)",
      accountNumber: "8831293819",
      accountHolder: "Toriq Al-Fathir"
    },
    {
      bankName: "Bank Mandiri",
      accountNumber: "1370019283912",
      accountHolder: "Toriq Al-Fathir"
    },
    {
      bankName: "BRI (Bank Rakyat Indonesia)",
      accountNumber: "020601002938194",
      accountHolder: "Toriq Al-Fathir"
    },
    {
      bankName: "GoPay / OVO / Dana",
      accountNumber: "081234567890",
      accountHolder: "Toriq Al-Fathir (Toriq Digital)"
    }
  ]
};
var FOUNDER_PROFILE = {
  name: "Toriq Al-Fathir, S.Kom.",
  role: "Founder, Senior Full-Stack Engineer & EdTech Product Architect",
  tagline: "Membangun Produk Digital Berkualitas Tinggi yang Memberdayakan Pendidik, Siswa, & Pelaku Usaha Indonesia",
  photo: "/images/founder_toriq_profile_1790415750455.jpg",
  bio: "Berpengalaman lebih dari 7 tahun dalam rekayasa perangkat lunak web modern, instructional system design, dan pengembangan template visual profesional. Berangkat dari kegelisahan melihat guru dan mahasiswa kesulitan menyiapkan media ajar dan presentasi berkualitas, saya mendedikasikan Toriq Digital Store sebagai wadah solusi digital siap pakai yang terjangkau, elegan, dan langsung berdampak nyata bagi produktivitas pengguna.",
  experienceYears: 7,
  completedProjects: 140,
  clientSatisfaction: 99.4,
  skills: [
    "React & Next.js Ecosystem",
    "TypeScript & Node.js Architecture",
    "Tailwind CSS & Modern UI Systems",
    "HTML5 Educational Game Development",
    "Canva Pro Instructional Design",
    "Executive Keynote & PowerPoint Engineering",
    "PostgreSQL / Supabase & Rest APIs",
    "Digital Payment Gateway Integration"
  ],
  certifications: [
    "Certified Solutions Architect \u2013 Cloud Systems",
    "Professional Web Engineering Specialist (BNSP)",
    "Instructional Media & Curriculum Developer Distinction"
  ],
  socialLinks: {
    github: "https://github.com/toriq-digital",
    linkedin: "https://linkedin.com/in/toriq-alfathir",
    instagram: "https://instagram.com/toriq.digitalstore",
    whatsapp: "6281234567890",
    email: "toriqdigitalstore@gmail.com"
  }
};
var INITIAL_PORTFOLIO = [
  {
    id: "port-01",
    title: "Sistem Informasi & Portal Terpadu Sekolah Bintang Cendekia",
    category: "Web App",
    client: "Yayasan Pendidikan Bintang Cendekia",
    year: "2025",
    description: "Pembangunan portal sekolah modern lengkap dengan sistem PPDB online realtime, modul pembayaran SPP virtual account, dan dashboard nilai rapor siswa.",
    impact: "Mempersingkat proses pendaftaran siswa baru dari 3 hari menjadi 15 menit dan meningkatkan citra digital sekolah hingga meraih akreditasi A unggul.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "Midtrans API"],
    image: "/images/product_website_school_1790414745509.jpg",
    liveUrl: "https://demo-school.toriqdigitalstore.com",
    featured: true
  },
  {
    id: "port-02",
    title: "Marbel Edu-Interactive: Paket Game Kognitif PAUD/TK Ramah Anak",
    category: "Edu Game",
    client: "Jaringan Sekolah Dasar & PAUD Terpadu Jawa Timur",
    year: "2025",
    description: "Suite 12 mini game interaktif HTML5 untuk melatih kemampuan fonemik huruf, motorik halus mengenal angka, dan logika dasar spasial anak usia dini.",
    impact: "Diimplementasikan pada 45+ ruang kelas interaktif smart board dengan retensi belajar siswa meningkat 42% dibanding metode konvensional.",
    techStack: ["HTML5 Canvas", "Vanilla JS Engine", "Web Audio API", "CSS Grid Animations"],
    image: "/images/product_game_edu_1790414761452.jpg",
    liveUrl: "https://demo-game.toriqdigitalstore.com",
    featured: true
  },
  {
    id: "port-03",
    title: "Master Design System & 150+ Template Kurikulum Merdeka Guru",
    category: "Canva Design",
    client: "Komunitas Guru Kreatif Nusantara (KGKN)",
    year: "2026",
    description: "Penyusunan sistem desain visual terstandar untuk lembar kerja siswa (LKPD), modul ajar tematik, dan infografis presentasi kelas berbasis Canva.",
    impact: "Diunduh dan digunakan oleh lebih dari 5.000 guru di seluruh Indonesia, menghemat rata-rata 3.5 jam waktu persiapan mengajar tiap pekannya.",
    techStack: ["Canva Pro Developer API", "SVG Vector Systems", "Figma Design Tokens"],
    image: "/images/product_canva_teach_1790414780226.jpg",
    liveUrl: "https://www.canva.com",
    featured: true
  },
  {
    id: "port-04",
    title: "Master Deck Presentasi Sidang Akademik & Corporate Pitching 2026",
    category: "Presentation",
    client: "Klien Privat Pascasarjana & Startup Inkubator",
    year: "2026",
    description: "Arsitektur 90+ slide presentasi visual berdensitas tinggi dengan grafik data otomatis Excel, transisi mikro halus, dan skema warna kontras tinggi.",
    impact: "Telah membantu 300+ mahasiswa meraih predikat kelulusan cumlaude serta 14 startup lolos pendanaan tahap awal (seed round).",
    techStack: ["Microsoft PowerPoint", "Google Slides API", "Excel Data Links"],
    image: "/images/product_ppt_deck_1790414793667.jpg",
    liveUrl: "https://drive.google.com",
    featured: true
  }
];
var INITIAL_SITE_CONFIG = {
  heroTitle: "Produk Digital Berkualitas untuk Membantu Anda Bekerja, Belajar & Berkarya",
  heroHighlight: "Bekerja, Belajar & Berkarya",
  heroSubtitle: "Temukan website, game edukasi, template Canva, dan template PowerPoint siap pakai dengan desain profesional dan mudah digunakan.",
  announcementBadge: "Toko Produk Digital Terpercaya \xB7 Akses Instan 24/7",
  primaryCtaText: "Lihat Produk",
  secondaryCtaText: "Konsultasi WhatsApp",
  heroImage: "/images/hero_digital_showcase_1790414729855.jpg",
  trustPoints: [
    {
      id: "tp-1",
      title: "Produk Siap Pakai",
      description: "Langsung pakai tanpa perlu mulai dari lembar kosong. Source code bersih dan template Canva/PPT mudah diedit.",
      icon: "CheckCircle2"
    },
    {
      id: "tp-2",
      title: "Desain Profesional",
      description: "Dirancang dengan visual proporsional, tipografi nyaman dibaca, serta hierarki yang terbukti efektif memikat audiens.",
      icon: "Palette"
    },
    {
      id: "tp-3",
      title: "Hemat Waktu & Tenaga",
      description: "Bebaskan diri Anda dari pusing desain berjam-jam sehingga bisa fokus mengajar, presentasi, atau mengembangkan bisnis.",
      icon: "Clock"
    },
    {
      id: "tp-4",
      title: "Harga Terjangkau",
      description: "Investasi hemat dengan lisensi pakai selamanya (lifetime access) tanpa langganan bulanan yang memberatkan.",
      icon: "Tag"
    },
    {
      id: "tp-5",
      title: "Update & Kompatibilitas",
      description: "File selalu disesuaikan dengan standar software terkini (PowerPoint, Canva Gratis/Pro, & Browser modern).",
      icon: "RefreshCw"
    },
    {
      id: "tp-6",
      title: "Dukungan Konsultasi WhatsApp",
      description: "Ada kendala saat membuka file? Tim Toriq Digital Store siap memandu dan mendampingi Anda via chat WhatsApp.",
      icon: "MessageCircle"
    }
  ],
  quickReplies: [
    { id: "qr-1", label: "Cek Harga & Promo", text: "Halo Toriq Digital Store, saya ingin tanya daftar harga promo produk digital terbaru." },
    { id: "qr-2", label: "Cara Bayar", text: "Halo Toriq Digital Store, bagaimana cara bayar via QRIS atau Virtual Account?" },
    { id: "qr-3", label: "Konsultasi Website", text: "Halo Toriq Digital Store, saya tertarik konsultasi source code website sekolah / UMKM." },
    { id: "qr-4", label: "Template Canva Guru", text: "Halo Toriq Digital Store, apakah template Canva guru bisa diedit di akun Canva gratis?" },
    { id: "qr-5", label: "Template PPT Sidang", text: "Halo Toriq Digital Store, saya ingin tanya format template presentasi PPT untuk sidang." }
  ]
};
var INITIAL_AUDIT_LOGS = [
  {
    id: "log-1",
    timestamp: "2026-03-26T08:12:00.000Z",
    action: "SYSTEM_BOOT",
    target: "Toriq Database Engine",
    details: "Database schema verified. 6 product tables indexed with UUID keys."
  },
  {
    id: "log-2",
    timestamp: "2026-03-26T08:15:30.000Z",
    action: "SYNC_SETTINGS",
    target: "Store Configuration",
    details: "Store profile and WhatsApp hotline connection validated (+6281234567890)."
  },
  {
    id: "log-3",
    timestamp: "2026-03-26T08:20:10.000Z",
    action: "COUPON_INIT",
    target: "Marketing Module",
    details: "Coupons TORIQHEMAT15, GURUJUARA, and MAHASISWA20 activated."
  }
];

// server/db.ts
function resolveSeedDataDir() {
  const candidates = [
    path.resolve(process.cwd(), "data"),
    "/var/task/data"
  ];
  try {
    if (typeof import.meta !== "undefined" && import.meta.url) {
      const currentDir = path.dirname(fileURLToPath(import.meta.url));
      candidates.push(path.resolve(currentDir, "../data"));
      candidates.push(path.resolve(currentDir, "data"));
    }
  } catch {
  }
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[0];
}
var SEED_DATA_DIR = resolveSeedDataDir();
var SEED_DB_FILE = path.join(SEED_DATA_DIR, "store_database.json");
var isServerless = Boolean(
  process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NOW_REGION
);
var DATA_DIR = isServerless ? path.join("/tmp", "toriq-digital-store-data") : SEED_DATA_DIR;
var DB_FILE = path.join(DATA_DIR, "store_database.json");
function normalizeAssetUrl(url) {
  if (!url) return "";
  return url.replace(/^\/src\/assets\/images\//, "/images/");
}
function normalizeDatabaseAssets(db) {
  if (Array.isArray(db.products)) {
    db.products = db.products.map((p) => ({
      ...p,
      thumbnail: normalizeAssetUrl(p.thumbnail),
      gallery: Array.isArray(p.gallery) ? p.gallery.map((g) => normalizeAssetUrl(g)) : []
    }));
  }
  if (db.founder) {
    db.founder = {
      ...db.founder,
      photo: normalizeAssetUrl(db.founder.photo)
    };
  }
  if (Array.isArray(db.portfolio)) {
    db.portfolio = db.portfolio.map((proj) => ({
      ...proj,
      image: normalizeAssetUrl(proj.image)
    }));
  }
  if (db.siteConfig?.heroImage) {
    db.siteConfig = {
      ...db.siteConfig,
      heroImage: normalizeAssetUrl(db.siteConfig.heroImage)
    };
  }
  return db;
}
function getDefaultData() {
  return {
    products: INITIAL_PRODUCTS,
    orders: [],
    coupons: INITIAL_COUPONS,
    reviews: INITIAL_REVIEWS,
    settings: DEFAULT_STORE_SETTINGS,
    founder: FOUNDER_PROFILE,
    portfolio: INITIAL_PORTFOLIO,
    siteConfig: INITIAL_SITE_CONFIG,
    faqs: INITIAL_FAQS.map((f, i) => ({ id: `faq-${i + 1}`, question: f.question, answer: f.answer })),
    auditLogs: [
      {
        id: "log-init",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        action: "DB_BOOTSTRAP",
        target: "System",
        details: "Initial database storage bootstrapped successfully"
      },
      ...INITIAL_AUDIT_LOGS
    ],
    version: "2.0",
    lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
  };
}
var inMemoryDb = null;
function initDatabase() {
  if (inMemoryDb) {
    return inMemoryDb;
  }
  const candidateFiles = DB_FILE === SEED_DB_FILE ? [DB_FILE] : [DB_FILE, SEED_DB_FILE];
  for (const filePath of candidateFiles) {
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products)) {
          inMemoryDb = normalizeDatabaseAssets({
            products: parsed.products || [],
            orders: parsed.orders || [],
            coupons: parsed.coupons || [],
            reviews: parsed.reviews || INITIAL_REVIEWS,
            settings: parsed.settings || DEFAULT_STORE_SETTINGS,
            founder: parsed.founder || FOUNDER_PROFILE,
            portfolio: parsed.portfolio || [],
            siteConfig: parsed.siteConfig || INITIAL_SITE_CONFIG,
            faqs: parsed.faqs || [],
            auditLogs: parsed.auditLogs || [],
            adminPasswordHash: typeof parsed.adminPasswordHash === "string" ? parsed.adminPasswordHash : void 0,
            version: parsed.version || "2.0",
            lastUpdated: parsed.lastUpdated || (/* @__PURE__ */ new Date()).toISOString()
          });
          console.log(`[DATABASE] Loaded database from ${filePath} (${inMemoryDb.products.length} products, ${inMemoryDb.orders.length} orders).`);
          if (filePath !== DB_FILE) {
            saveDatabase(inMemoryDb);
          }
          return inMemoryDb;
        }
      } catch (err) {
        console.error(`[DATABASE] Error reading database file ${filePath}:`, err);
      }
    }
  }
  console.log("[DATABASE] Initializing new permanent store_database.json from seed data...");
  inMemoryDb = normalizeDatabaseAssets(getDefaultData());
  saveDatabase(inMemoryDb);
  return inMemoryDb;
}
function saveDatabase(data) {
  data.lastUpdated = (/* @__PURE__ */ new Date()).toISOString();
  inMemoryDb = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.warn("[DATABASE] Could not persist database file to disk (using in-memory state):", err);
    return false;
  }
}
function getDatabase() {
  if (!inMemoryDb) {
    return initDatabase();
  }
  return inMemoryDb;
}
function getPublicDatabase() {
  const db = getDatabase();
  const { adminPasswordHash: _omitted, ...publicDb } = db;
  return publicDb;
}
function hashAdminPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyAdminPasswordHash(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}
function getConfiguredEnvPasscode() {
  let raw = (process.env.ADMIN_PASSCODE || "").trim();
  if (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2 || raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2) {
    raw = raw.slice(1, -1).trim();
  }
  return raw;
}
function getAdminAuthMode() {
  if (getConfiguredEnvPasscode().length > 0) {
    return "env";
  }
  const db = getDatabase();
  if (db.adminPasswordHash && db.adminPasswordHash.includes(":")) {
    return "claimed";
  }
  return "unclaimed";
}
function claimAdminPassword(password) {
  if (getAdminAuthMode() !== "unclaimed") {
    return false;
  }
  const trimmed = password.trim();
  if (trimmed.length < 6) {
    return false;
  }
  const db = getDatabase();
  db.adminPasswordHash = hashAdminPassword(trimmed);
  addAuditLog("ADMIN_SETUP", "Admin Gateway", "Initial administrator passcode claimed and hashed");
  saveDatabase(db);
  return true;
}
function constantTimeEquals(aStr, bStr) {
  const a = crypto.createHash("sha256").update(aStr).digest();
  const b = crypto.createHash("sha256").update(bStr).digest();
  return crypto.timingSafeEqual(a, b);
}
function verifyAdminPasscode(password) {
  const trimmed = password.trim();
  if (!trimmed) return false;
  const envPass = getConfiguredEnvPasscode();
  if (envPass) {
    return constantTimeEquals(trimmed, envPass) || constantTimeEquals(password, envPass);
  }
  const db = getDatabase();
  if (db.adminPasswordHash) {
    return verifyAdminPasswordHash(trimmed, db.adminPasswordHash);
  }
  return false;
}
function addAuditLog(action, target, details) {
  const db = getDatabase();
  const newLog = {
    id: "log-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    action,
    target,
    details
  };
  db.auditLogs = [newLog, ...(db.auditLogs || []).slice(0, 99)];
}
function addProduct(productData) {
  const db = getDatabase();
  const newProduct = {
    ...productData,
    id: productData.id || "prod-" + Date.now(),
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.products = [newProduct, ...db.products];
  addAuditLog("PRODUCT_ADD", newProduct.title, `Category: ${newProduct.category}, Price: Rp ${newProduct.price}`);
  saveDatabase(db);
  return newProduct;
}
function updateProduct(id, updates) {
  const db = getDatabase();
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  db.products[index] = { ...db.products[index], ...updates };
  addAuditLog("PRODUCT_UPDATE", id, `Updated keys: ${Object.keys(updates).join(", ")}`);
  saveDatabase(db);
  return db.products[index];
}
function deleteProduct(id) {
  const db = getDatabase();
  const target = db.products.find((p) => p.id === id);
  if (!target) return false;
  db.products = db.products.filter((p) => p.id !== id);
  addAuditLog("PRODUCT_DELETE", target.title || id, "Product removed from permanent database");
  saveDatabase(db);
  return true;
}
function addOrder(order) {
  const db = getDatabase();
  db.orders = [order, ...db.orders || []];
  if (order.couponCode) {
    const couponIndex = db.coupons.findIndex((c) => c.code.toUpperCase() === order.couponCode?.toUpperCase());
    if (couponIndex !== -1) {
      db.coupons[couponIndex].usageCount = (db.coupons[couponIndex].usageCount || 0) + 1;
    }
  }
  addAuditLog("ORDER_CREATE", order.orderNumber, `Customer: ${order.customerName}, Total: Rp ${order.totalAmount}`);
  saveDatabase(db);
  return order;
}
function getOrder(orderId) {
  const db = getDatabase();
  return db.orders.find((o) => o.id === orderId || o.orderNumber === orderId) || null;
}
function updateOrderStatus(orderId, status, extra) {
  const db = getDatabase();
  const order = db.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
  if (!order) return null;
  order.paymentStatus = status;
  if ((status === "paid" || status === "Pembayaran Terverifikasi") && !order.paidAt) {
    order.paidAt = (/* @__PURE__ */ new Date()).toISOString();
    order.verifiedAt = (/* @__PURE__ */ new Date()).toISOString();
  }
  if (extra?.rejectionReason !== void 0) {
    order.rejectionReason = extra.rejectionReason;
  }
  if (extra?.proofImageUrl !== void 0) {
    order.proofImageUrl = extra.proofImageUrl;
  }
  if (extra?.adminNotes !== void 0) {
    order.adminNotes = extra.adminNotes;
  }
  addAuditLog(
    "ORDER_STATUS_UPDATE",
    order.orderNumber,
    `Status changed to ${status}${extra?.rejectionReason ? ` (Alasan: ${extra.rejectionReason})` : ""}`
  );
  saveDatabase(db);
  return order;
}
function addCoupon(coupon) {
  const db = getDatabase();
  db.coupons = [coupon, ...db.coupons.filter((c) => c.code.toUpperCase() !== coupon.code.toUpperCase())];
  addAuditLog("COUPON_ADD", coupon.code, `Discount: ${coupon.discountPercent || coupon.discountNominal}`);
  saveDatabase(db);
  return coupon;
}
function deleteCoupon(code) {
  const db = getDatabase();
  const initialLen = db.coupons.length;
  db.coupons = db.coupons.filter((c) => c.code.toUpperCase() !== code.toUpperCase());
  if (db.coupons.length !== initialLen) {
    addAuditLog("COUPON_DELETE", code, "Coupon removed");
    saveDatabase(db);
    return true;
  }
  return false;
}
function toggleCoupon(code) {
  const db = getDatabase();
  const c = db.coupons.find((item) => item.code.toUpperCase() === code.toUpperCase());
  if (!c) return null;
  c.isActive = !c.isActive;
  addAuditLog("COUPON_TOGGLE", code, `Set active: ${c.isActive}`);
  saveDatabase(db);
  return c;
}
function updateSettings(updates) {
  const db = getDatabase();
  db.settings = { ...db.settings, ...updates };
  addAuditLog("SETTINGS_UPDATE", "Store Settings", `Updated store settings`);
  saveDatabase(db);
  return db.settings;
}
function updateFounder(updates) {
  const db = getDatabase();
  db.founder = { ...db.founder, ...updates };
  addAuditLog("FOUNDER_PROFILE_UPDATE", "Founder", `Updated founder profile fields`);
  saveDatabase(db);
  return db.founder;
}
function updateSiteConfig(updates) {
  const db = getDatabase();
  db.siteConfig = { ...db.siteConfig, ...updates };
  addAuditLog("SITE_CONFIG_UPDATE", "Homepage Components", `Updated site component parameters`);
  saveDatabase(db);
  return db.siteConfig;
}
function addPortfolio(proj) {
  const db = getDatabase();
  const newProj = {
    ...proj,
    id: proj.id || "port-" + Date.now()
  };
  db.portfolio = [newProj, ...db.portfolio || []];
  addAuditLog("PORTFOLIO_ADD", newProj.title, `Client: ${newProj.client}`);
  saveDatabase(db);
  return newProj;
}
function updatePortfolio(id, updates) {
  const db = getDatabase();
  const index = db.portfolio.findIndex((p) => p.id === id);
  if (index === -1) return null;
  db.portfolio[index] = { ...db.portfolio[index], ...updates };
  addAuditLog("PORTFOLIO_UPDATE", id, `Updated portfolio keys: ${Object.keys(updates).join(", ")}`);
  saveDatabase(db);
  return db.portfolio[index];
}
function deletePortfolio(id) {
  const db = getDatabase();
  db.portfolio = db.portfolio.filter((p) => p.id !== id);
  addAuditLog("PORTFOLIO_DELETE", id, "Portfolio project removed");
  saveDatabase(db);
  return true;
}
function addFaq(faq) {
  const db = getDatabase();
  const newFaq = {
    ...faq,
    id: faq.id || "faq-" + Date.now()
  };
  db.faqs = [...db.faqs || [], newFaq];
  addAuditLog("FAQ_ADD", newFaq.question, "Added FAQ entry");
  saveDatabase(db);
  return newFaq;
}
function updateFaq(id, updates) {
  const db = getDatabase();
  const index = db.faqs.findIndex((f) => f.id === id);
  if (index === -1) return null;
  db.faqs[index] = { ...db.faqs[index], ...updates };
  addAuditLog("FAQ_UPDATE", id, "Updated FAQ entry");
  saveDatabase(db);
  return db.faqs[index];
}
function deleteFaq(id) {
  const db = getDatabase();
  db.faqs = db.faqs.filter((f) => f.id !== id);
  addAuditLog("FAQ_DELETE", id, "Deleted FAQ entry");
  saveDatabase(db);
  return true;
}
function resetDatabase() {
  const fresh = getDefaultData();
  saveDatabase(fresh);
  return fresh;
}
function importDatabase(data) {
  try {
    const db = data.database || data;
    const current = getDatabase();
    const merged = {
      products: Array.isArray(db.products) ? db.products : current.products,
      orders: Array.isArray(db.orders) ? db.orders : current.orders,
      coupons: Array.isArray(db.coupons) ? db.coupons : current.coupons,
      reviews: Array.isArray(db.reviews) ? db.reviews : current.reviews,
      settings: db.settings || current.settings,
      founder: db.founder || current.founder,
      portfolio: Array.isArray(db.portfolio) ? db.portfolio : current.portfolio,
      siteConfig: db.siteConfig || current.siteConfig,
      faqs: Array.isArray(db.faqs) ? db.faqs : current.faqs,
      auditLogs: [
        {
          id: "log-" + Date.now(),
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          action: "DB_IMPORT",
          target: "All Tables",
          details: "Database imported and permanently saved"
        },
        ...Array.isArray(db.auditLogs) ? db.auditLogs : current.auditLogs
      ],
      adminPasswordHash: current.adminPasswordHash,
      version: "2.0",
      lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
    };
    saveDatabase(merged);
    return merged;
  } catch (err) {
    console.error("Failed to import database:", err);
    return null;
  }
}

// src/lib/sitemap.ts
var DEFAULT_SITE_URL = "https://toriqdigitalstore.com";
var DEFAULT_STORE_CATEGORIES = [
  "website",
  "game-edukasi",
  "canva",
  "powerpoint"
];
function escapeXml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function resolveSiteBaseUrl(rawUrl) {
  const candidate = (rawUrl || "").trim();
  if (!candidate) {
    return DEFAULT_SITE_URL;
  }
  const withProtocol = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
  return withProtocol.replace(/\/+$/, "");
}
function formatSitemapDate(isoOrDate) {
  if (isoOrDate) {
    const parsed = new Date(isoOrDate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function toProductSlug(product) {
  if (product.slug && product.slug.trim()) {
    return product.slug.trim().replace(/^\/+|\/+$/g, "");
  }
  return (product.title || product.id).toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
function isPublishedProduct(product) {
  if (!product) return false;
  const published = product.status === "published" || !product.status;
  return published && Boolean(toProductSlug(product));
}
function resolveProductImageUrl(thumbnail, baseUrl) {
  if (!thumbnail) return void 0;
  const trimmed = thumbnail.trim();
  if (!trimmed || trimmed.startsWith("data:")) return void 0;
  const normalized = trimmed.replace(/^\/src\/assets\/images\//, "/images/");
  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }
  return `${baseUrl}${normalized.startsWith("/") ? "" : "/"}${normalized}`;
}
function buildSitemapEntries(options) {
  const baseUrl = resolveSiteBaseUrl(options.baseUrl);
  const defaultDate = formatSitemapDate(options.lastUpdated);
  const includeCategories = options.includeCategories !== false;
  const includeImages = options.includeImages !== false;
  const entries = [
    {
      loc: `${baseUrl}/`,
      lastmod: defaultDate,
      changefreq: "daily",
      priority: "1.0"
    }
  ];
  const publishedProducts = (options.products || []).filter(isPublishedProduct);
  if (includeCategories) {
    const categories = new Set(DEFAULT_STORE_CATEGORIES);
    for (const product of publishedProducts) {
      if (product.category) {
        categories.add(product.category);
      }
    }
    for (const category of categories) {
      entries.push({
        loc: `${baseUrl}/kategori/${encodeURIComponent(category)}`,
        lastmod: defaultDate,
        changefreq: "weekly",
        priority: "0.8"
      });
    }
  }
  const seenSlugs = /* @__PURE__ */ new Set();
  for (const product of publishedProducts) {
    const slug = toProductSlug(product);
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    const imageLoc = includeImages ? resolveProductImageUrl(product.thumbnail, baseUrl) : void 0;
    entries.push({
      loc: `${baseUrl}/produk/${encodeURIComponent(slug)}`,
      lastmod: formatSitemapDate(product.createdAt || options.lastUpdated),
      changefreq: "weekly",
      priority: "0.9",
      imageLoc,
      imageTitle: imageLoc ? product.seoTitle || product.title : void 0
    });
  }
  return entries;
}
function generateSitemapXml(options) {
  const entries = buildSitemapEntries(options);
  const hasImages = entries.some((entry) => Boolean(entry.imageLoc));
  const namespaceAttrs = hasImages ? 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  const urlNodes = entries.map((entry) => {
    const lines = [
      "  <url>",
      `    <loc>${escapeXml(entry.loc)}</loc>`
    ];
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    if (entry.changefreq) {
      lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    }
    if (entry.priority) {
      lines.push(`    <priority>${entry.priority}</priority>`);
    }
    if (entry.imageLoc) {
      lines.push("    <image:image>");
      lines.push(`      <image:loc>${escapeXml(entry.imageLoc)}</image:loc>`);
      if (entry.imageTitle) {
        lines.push(`      <image:title>${escapeXml(entry.imageTitle)}</image:title>`);
      }
      lines.push("    </image:image>");
    }
    lines.push("  </url>");
    return lines.join("\n");
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset ${namespaceAttrs}>
${urlNodes}
</urlset>
`;
}

// server/app.ts
try {
  dotenv.config({ path: ".env.local" });
  dotenv.config();
} catch {
}
try {
  initDatabase();
} catch (err) {
  console.error("[DATABASE INIT ERROR]", err);
}
var app = express();
app.use((req, _res, next) => {
  if (req.body !== void 0) {
    if (Buffer.isBuffer(req.body)) {
      try {
        req.body = JSON.parse(req.body.toString("utf-8"));
      } catch {
      }
    } else if (typeof req.body === "string") {
      try {
        req.body = JSON.parse(req.body);
      } catch {
      }
    }
    if (typeof req.body === "object" && req.body !== null && !Buffer.isBuffer(req.body)) {
      req._body = true;
    }
  }
  next();
});
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.setHeader("Surrogate-Control", "no-store");
  next();
});
function maskCredentialValue(value) {
  if (typeof value !== "string") {
    return value === void 0 ? "<undefined>" : `<non-string:${typeof value}>`;
  }
  const len = value.length;
  if (len === 0) return "<empty:len=0>";
  if (len <= 4) return `${"*".repeat(len)} (len=${len}, trimmedLen=${value.trim().length})`;
  const middleLen = Math.min(Math.max(len - 2, 2), 10);
  return `${value[0]}${"*".repeat(middleLen)}${value[len - 1]} (len=${len}, trimmedLen=${value.trim().length})`;
}
function maskBearerHeader(headerVal) {
  if (typeof headerVal !== "string" || !headerVal.trim()) return "<none>";
  const trimmed = headerVal.trim();
  if (!trimmed.startsWith("Bearer ")) return `<non-bearer:len=${trimmed.length}>`;
  const token = trimmed.slice(7).trim();
  if (!token) return "<bearer-empty>";
  if (token.length <= 10) return `Bearer *** (len=${token.length})`;
  return `Bearer ${token.slice(0, 6)}...***...${token.slice(-4)} (len=${token.length})`;
}
app.use("/api/admin/auth", (req, res, next) => {
  const startedAt = Date.now();
  const bodyObj = req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body) ? req.body : null;
  const maskedPayload = bodyObj ? {
    keys: Object.keys(bodyObj),
    password: "password" in bodyObj ? maskCredentialValue(bodyObj.password) : "<not-provided>",
    passcode: "passcode" in bodyObj ? maskCredentialValue(bodyObj.passcode) : "<not-provided>"
  } : {
    bodyType: Buffer.isBuffer(req.body) ? "Buffer" : typeof req.body,
    hasBody: req.body !== void 0
  };
  let authMode = "unknown";
  try {
    authMode = getAdminAuthMode();
  } catch (err) {
    authMode = `error:${err?.message || "unknown"}`;
  }
  console.log("[AUTH REQUEST]", {
    method: req.method,
    originalUrl: req.originalUrl,
    path: req.path,
    contentType: req.headers["content-type"] || "<none>",
    authorization: maskBearerHeader(req.headers.authorization),
    authMode,
    envPassConfigured: Boolean(getConfiguredEnvPasscode()),
    payload: maskedPayload
  });
  res.on("finish", () => {
    console.log("[AUTH RESPONSE]", {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt
    });
  });
  next();
});
var processedTransactions = /* @__PURE__ */ new Set();
var RUNTIME_SESSION_KEY = crypto2.randomBytes(32).toString("hex");
function resolveSessionSigningKey() {
  const adminSessionSecret = typeof process.env.ADMIN_SESSION_SECRET === "string" ? process.env.ADMIN_SESSION_SECRET.trim() : "";
  if (adminSessionSecret) {
    return { key: adminSessionSecret, source: "env:ADMIN_SESSION_SECRET" };
  }
  const sessionSecret = typeof process.env.SESSION_SECRET === "string" ? process.env.SESSION_SECRET.trim() : "";
  if (sessionSecret) {
    return { key: sessionSecret, source: "env:SESSION_SECRET" };
  }
  const envPass = getConfiguredEnvPasscode();
  if (envPass) {
    const derived = crypto2.createHmac("sha256", "toriq-admin-session-v1").update(envPass).digest("hex");
    return { key: derived, source: "env:ADMIN_PASSCODE" };
  }
  try {
    const db = getDatabase();
    if (typeof db?.adminPasswordHash === "string" && db.adminPasswordHash.trim().length > 0) {
      const derived = crypto2.createHmac("sha256", "toriq-admin-session-v1").update(db.adminPasswordHash.trim()).digest("hex");
      return { key: derived, source: "db:adminPasswordHash" };
    }
  } catch (err) {
    console.error("[AUTH DEBUG][resolveSessionSigningKey] Failed reading db hash, using runtime fallback:", err?.message || err);
  }
  return { key: RUNTIME_SESSION_KEY, source: "runtime:ephemeral" };
}
function issueAdminToken() {
  const { key, source } = resolveSessionSigningKey();
  const iat = Date.now();
  const exp = iat + 12 * 60 * 60 * 1e3;
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      iat,
      exp
    }),
    "utf-8"
  ).toString("base64url");
  const sig = crypto2.createHmac("sha256", key).update(payload).digest("hex");
  const token = `${payload}.${sig}`;
  console.log("[AUTH DEBUG][issueAdminToken]", {
    keySource: source,
    keyLength: key.length,
    iat,
    exp,
    payloadLength: payload.length,
    sigLength: sig.length,
    tokenPreview: `${token.slice(0, 6)}...***...${token.slice(-4)}`
  });
  return token;
}
function verifyAdminToken(token) {
  if (!token || typeof token !== "string") {
    console.log("[AUTH DEBUG][verifyAdminToken] Rejected: missing or non-string token");
    return false;
  }
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) {
    console.log("[AUTH DEBUG][verifyAdminToken] Rejected: invalid token separator", { tokenLength: token.length });
    return false;
  }
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) {
    console.log("[AUTH DEBUG][verifyAdminToken] Rejected: empty token segment");
    return false;
  }
  try {
    const { key, source } = resolveSessionSigningKey();
    const expectedSig = crypto2.createHmac("sha256", key).update(payload).digest("hex");
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    if (a.length !== b.length) {
      console.log("[AUTH DEBUG][verifyAdminToken] Rejected: signature byte length mismatch", {
        keySource: source,
        providedBytes: a.length,
        expectedBytes: b.length
      });
      return false;
    }
    if (!crypto2.timingSafeEqual(a, b)) {
      console.log("[AUTH DEBUG][verifyAdminToken] Rejected: HMAC signature mismatch", {
        keySource: source
      });
      return false;
    }
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    const now = Date.now();
    const valid = decoded?.role === "admin" && typeof decoded?.exp === "number" && decoded.exp > now;
    console.log("[AUTH DEBUG][verifyAdminToken]", {
      keySource: source,
      role: decoded?.role,
      expired: typeof decoded?.exp === "number" ? decoded.exp <= now : true,
      valid
    });
    return valid;
  } catch (err) {
    console.error("[AUTH DEBUG][verifyAdminToken] Exception during token verification:", err?.message || err);
    return false;
  }
}
function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ success: false, error: "Sesi admin tidak valid atau telah berakhir." });
  }
  next();
}
app.get("/api/health", (_req, res) => {
  const db = getDatabase();
  res.json({
    status: "online",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    store: db.settings.storeName || "Toriq Digital Store",
    totalProducts: db.products.length,
    totalOrders: db.orders.length,
    lastUpdated: db.lastUpdated
  });
});
var sendDynamicSitemap = (req, res) => {
  try {
    const db = getDatabase();
    const forwardedProto = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim();
    const protocol = forwardedProto || req.protocol || "https";
    const host = req.headers["x-forwarded-host"]?.split(",")[0]?.trim() || req.get("host");
    const inferredOrigin = host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1") && !host.startsWith("0.0.0.0") ? `${protocol}://${host}` : void 0;
    const baseUrl = process.env.SITE_URL || process.env.VITE_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : inferredOrigin);
    const xml = generateSitemapXml({
      products: db.products || [],
      baseUrl,
      lastUpdated: db.lastUpdated
    });
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");
    res.status(200).send(xml);
  } catch (error) {
    console.error("Error generating dynamic sitemap:", error);
    res.status(500).type("text/plain").send("Failed to generate sitemap");
  }
};
app.get("/sitemap.xml", sendDynamicSitemap);
app.get("/api/sitemap.xml", sendDynamicSitemap);
app.get("/api/admin/auth/status", (_req, res) => {
  try {
    const mode = getAdminAuthMode();
    res.json({
      success: true,
      configured: mode !== "unclaimed",
      mode
    });
  } catch (error) {
    console.error("[AUTH STATUS ERROR]", error);
    res.status(500).json({
      success: false,
      error: error?.message || "Gagal memeriksa status autentikasi."
    });
  }
});
app.post("/api/admin/auth/setup", (req, res) => {
  try {
    const password = req.body?.password ?? req.body?.passcode;
    if (typeof password !== "string" || password.trim().length < 6) {
      return res.status(400).json({
        success: false,
        error: "Kata sandi minimal terdiri dari 6 karakter."
      });
    }
    if (getAdminAuthMode() !== "unclaimed") {
      return res.status(409).json({
        success: false,
        error: "Kata sandi administrator sudah diatur sebelumnya."
      });
    }
    const claimed = claimAdminPassword(password);
    if (!claimed) {
      return res.status(400).json({
        success: false,
        error: "Gagal mengatur kata sandi administrator."
      });
    }
    return res.json({
      success: true,
      token: issueAdminToken()
    });
  } catch (error) {
    console.error("[AUTH SETUP ERROR]", error);
    return res.status(500).json({
      success: false,
      error: error?.message || "Gagal memproses setup kata sandi administrator."
    });
  }
});
app.post("/api/admin/auth/login", (req, res) => {
  try {
    const password = req.body?.password ?? req.body?.passcode;
    if (typeof password !== "string" || !password.trim()) {
      return res.status(400).json({
        success: false,
        error: "Masukkan kata sandi terlebih dahulu."
      });
    }
    if (getAdminAuthMode() === "unclaimed") {
      return res.status(400).json({
        success: false,
        error: "Kata sandi administrator belum diatur."
      });
    }
    if (!verifyAdminPasscode(password)) {
      return res.status(401).json({
        success: false,
        error: "Kata sandi salah. Silakan periksa kembali kata sandi Anda."
      });
    }
    return res.json({
      success: true,
      token: issueAdminToken()
    });
  } catch (error) {
    console.error("[AUTH LOGIN ERROR]", error);
    return res.status(500).json({
      success: false,
      error: error?.message || "Terjadi kesalahan saat memverifikasi kata sandi."
    });
  }
});
app.get("/api/admin/auth/verify", requireAdminAuth, (_req, res) => {
  res.json({ success: true, valid: true });
});
app.get("/api/data", (_req, res) => {
  try {
    const data = getPublicDatabase();
    res.json({
      success: true,
      data,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    console.error("Error fetching database:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal memuat database" });
  }
});
app.put("/api/data", requireAdminAuth, (req, res) => {
  try {
    const imported = importDatabase(req.body);
    if (!imported) {
      return res.status(400).json({ success: false, error: "Format data tidak valid" });
    }
    const { adminPasswordHash: _omitted, ...safeData } = imported;
    res.json({
      success: true,
      message: "Database berhasil diperbarui dan disimpan secara permanen",
      data: safeData
    });
  } catch (error) {
    console.error("Error importing database:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal mengimpor database" });
  }
});
app.post("/api/reset-defaults", requireAdminAuth, (_req, res) => {
  try {
    const fresh = resetDatabase();
    const { adminPasswordHash: _omitted, ...safeData } = fresh;
    res.json({
      success: true,
      message: "Database berhasil di-reset ke nilai default pabrik",
      data: safeData
    });
  } catch (error) {
    console.error("Error resetting database:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal mereset database" });
  }
});
app.post("/api/products", requireAdminAuth, (req, res) => {
  try {
    const newProduct = addProduct(req.body);
    res.json({ success: true, product: newProduct });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menambah produk" });
  }
});
app.put("/api/products/:id", requireAdminAuth, (req, res) => {
  try {
    const updated = updateProduct(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: "Produk tidak ditemukan" });
    }
    res.json({ success: true, product: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal memperbarui produk" });
  }
});
app.delete("/api/products/:id", requireAdminAuth, (req, res) => {
  try {
    const deleted = deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Produk tidak ditemukan" });
    }
    res.json({ success: true, message: "Produk berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menghapus produk" });
  }
});
app.get("/api/orders/:id", (req, res) => {
  try {
    const order = getOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: "Pesanan tidak ditemukan" });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal memuat pesanan" });
  }
});
app.post("/api/orders", (req, res) => {
  try {
    const order = addOrder(req.body);
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal membuat pesanan" });
  }
});
app.patch("/api/orders/:id/status", (req, res) => {
  try {
    const { status, rejectionReason, proofImageUrl, adminNotes } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, error: "Status pesanan wajib disertakan" });
    }
    const updated = updateOrderStatus(req.params.id, status, { rejectionReason, proofImageUrl, adminNotes });
    if (!updated) {
      return res.status(404).json({ success: false, error: "Pesanan tidak ditemukan" });
    }
    res.json({ success: true, order: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal memperbarui status pesanan" });
  }
});
app.post("/api/coupons", requireAdminAuth, (req, res) => {
  try {
    const coupon = addCoupon(req.body);
    res.json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menambah kupon" });
  }
});
app.delete("/api/coupons/:code", requireAdminAuth, (req, res) => {
  try {
    const deleted = deleteCoupon(req.params.code);
    res.json({ success: true, deleted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menghapus kupon" });
  }
});
app.patch("/api/coupons/:code/toggle", requireAdminAuth, (req, res) => {
  try {
    const toggled = toggleCoupon(req.params.code);
    if (!toggled) {
      return res.status(404).json({ success: false, error: "Kupon tidak ditemukan" });
    }
    res.json({ success: true, coupon: toggled });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal mengubah status kupon" });
  }
});
app.put("/api/settings", requireAdminAuth, (req, res) => {
  try {
    const settings = updateSettings(req.body);
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menyimpan pengaturan toko" });
  }
});
app.put("/api/founder", requireAdminAuth, (req, res) => {
  try {
    const founder = updateFounder(req.body);
    res.json({ success: true, founder });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menyimpan profil founder" });
  }
});
app.put("/api/site-config", requireAdminAuth, (req, res) => {
  try {
    const siteConfig = updateSiteConfig(req.body);
    res.json({ success: true, siteConfig });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menyimpan komponen website" });
  }
});
app.post("/api/portfolio", requireAdminAuth, (req, res) => {
  try {
    const project = addPortfolio(req.body);
    res.json({ success: true, project });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menambah proyek portofolio" });
  }
});
app.put("/api/portfolio/:id", requireAdminAuth, (req, res) => {
  try {
    const updated = updatePortfolio(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: "Proyek portofolio tidak ditemukan" });
    }
    res.json({ success: true, project: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal memperbarui portofolio" });
  }
});
app.delete("/api/portfolio/:id", requireAdminAuth, (req, res) => {
  try {
    deletePortfolio(req.params.id);
    res.json({ success: true, message: "Proyek portofolio berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menghapus portofolio" });
  }
});
app.post("/api/faqs", requireAdminAuth, (req, res) => {
  try {
    const faq = addFaq(req.body);
    res.json({ success: true, faq });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menambah FAQ" });
  }
});
app.put("/api/faqs/:id", requireAdminAuth, (req, res) => {
  try {
    const updated = updateFaq(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: "FAQ tidak ditemukan" });
    }
    res.json({ success: true, faq: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal memperbarui FAQ" });
  }
});
app.delete("/api/faqs/:id", requireAdminAuth, (req, res) => {
  try {
    deleteFaq(req.params.id);
    res.json({ success: true, message: "FAQ berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || "Gagal menghapus FAQ" });
  }
});
app.post("/api/create-transaction", async (req, res) => {
  try {
    const { orderNumber, items, customerDetails } = req.body;
    if (!orderNumber || !items || !customerDetails) {
      return res.status(400).json({ error: "Data pesanan tidak lengkap" });
    }
    res.json({
      success: true,
      orderNumber,
      message: "Transaksi berhasil dibuat",
      redirectUrl: null,
      token: "demo-snap-token-" + Date.now()
    });
  } catch (error) {
    console.error("Create transaction error:", error);
    res.status(500).json({ error: "Gagal membuat transaksi pembayaran" });
  }
});
app.post("/api/payment-webhook", (req, res) => {
  try {
    const notification = req.body;
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status
    } = notification;
    const serverKey = process.env.PAYMENT_SERVER_KEY || "dummy-key";
    if (process.env.PAYMENT_SERVER_KEY) {
      const payload = order_id + status_code + gross_amount + serverKey;
      const expectedSignature = crypto2.createHash("sha512").update(payload).digest("hex");
      if (signature_key !== expectedSignature) {
        return res.status(403).json({ error: "Invalid webhook signature" });
      }
    }
    const idempotencyKey = `${order_id}-${transaction_status}`;
    if (processedTransactions.has(idempotencyKey)) {
      return res.status(200).json({ status: "already_processed" });
    }
    if (transaction_status === "capture" || transaction_status === "settlement") {
      if (fraud_status === "accept" || !fraud_status) {
        processedTransactions.add(idempotencyKey);
        updateOrderStatus(order_id, "paid");
        console.log(`[PAYMENT SUCCESS] Order ${order_id} marked as PAID in permanent DB`);
      }
    } else if (transaction_status === "cancel" || transaction_status === "deny" || transaction_status === "expire") {
      processedTransactions.add(idempotencyKey);
      updateOrderStatus(order_id, transaction_status === "expire" ? "expired" : "failed");
      console.log(`[PAYMENT FAILED] Order ${order_id} marked as ${transaction_status}`);
    }
    return res.status(200).json({ status: "success" });
  } catch (error) {
    console.error("Webhook error:", error);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
});
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint API tidak ditemukan."
  });
});
app.use((err, _req, res, _next) => {
  console.error("[API UNHANDLED ERROR]", err);
  if (res.headersSent) return;
  const status = typeof err?.status === "number" ? err.status : 500;
  res.status(status).json({
    success: false,
    error: err?.message || "Terjadi kesalahan internal pada server."
  });
});
var app_default = app;

// server/vercel-entry.ts
async function handler(req, res) {
  try {
    if (req?.url) {
      const parsed = new URL(req.url, "http://localhost");
      const routeParam = parsed.searchParams.get("__route");
      if (routeParam !== null) {
        parsed.searchParams.delete("__route");
        const remainingQuery = parsed.searchParams.toString();
        const cleanRoute = routeParam.replace(/^\/+/, "");
        const restoredUrl = `/api/${cleanRoute}${remainingQuery ? `?${remainingQuery}` : ""}`;
        req.url = restoredUrl;
        if (req.originalUrl !== void 0) {
          req.originalUrl = restoredUrl;
        }
      }
    }
    await new Promise((resolve) => {
      if (typeof res?.on === "function") {
        res.on("finish", resolve);
        res.on("close", resolve);
      }
      app_default(req, res);
      if (typeof res?.on !== "function") {
        resolve();
      }
    });
  } catch (err) {
    console.error("[VERCEL HANDLER ERROR]", err);
    if (res && !res.headersSent) {
      res.statusCode = 500;
      res.setHeader?.("Content-Type", "application/json; charset=utf-8");
      res.end?.(
        JSON.stringify({
          success: false,
          error: err?.message || "Terjadi kesalahan internal pada server API."
        })
      );
    }
  }
}
export {
  handler as default
};
