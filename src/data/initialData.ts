import { Product, Coupon, Review, StoreSettings, FounderProfile, PortfolioProject, SiteComponentConfig, FaqItem, AuditLog } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-web-01',
    title: 'Website Profil Sekolah Modern & Terpadu (Next.js/HTML)',
    slug: 'website-profil-sekolah-modern',
    category: 'website',
    badge: 'Terlaris',
    shortDescription: 'Source code website profil sekolah siap pakai lengkap dengan modul berita, guru, galeri prestasi, dan PPDB online.',
    fullDescription: 'Template source code website profil sekolah dan madrasah modern dengan desain elegan, mobile-responsive, dan SEO ready. Sangat cocok untuk SD, SMP, SMA/SMK, maupun pesantren yang ingin memiliki identitas digital profesional tanpa perlu mulai coding dari nol. Dilengkapi panduan instalasi lengkap dan video tutorial cara kustomisasi logo, warna, dan konten.',
    price: 350000,
    promoPrice: 199000,
    discountPercentage: 43,
    rating: 4.9,
    soldCount: 148,
    thumbnail: '/src/assets/images/product_website_school_1790414745509.jpg',
    gallery: [
      '/src/assets/images/product_website_school_1790414745509.jpg',
      '/src/assets/images/hero_digital_showcase_1790414729855.jpg'
    ],
    benefits: [
      'Meningkatkan kredibilitas & citra profesional institusi pendidikan',
      'Menghemat biaya pembuatan website hingga 85% dibanding jasa vendor',
      'Mudah diedit tanpa harus paham bahasa pemrograman rumit',
      'Sudah dilengkapi formulir pendaftaran siswa baru (PPDB) terhubung WhatsApp'
    ],
    features: [
      'Desain ultra-responsif untuk smartphone, tablet & laptop',
      'Halaman: Beranda, Profil Visi Misi, Daftar Pendidik, Berita/Artikel, Prestasi, Kontak',
      'Kecepatan loading tinggi dengan struktur kode bersih (Clean Architecture)',
      'Optimasi SEO on-page lengkap dengan OpenGraph & Schema.org Edukasi',
      'Dokumentasi instalasi step-by-step dalam bahasa Indonesia'
    ],
    packageContent: [
      'Full Source Code Website siap deploy',
      'Buku Panduan PDF Cara Kustomisasi & Setup Hosting Gratis',
      'Aset Icon, Gambar Mockup, & Ilustrasi Lisensi Bebas',
      'Dukungan konsultasi teknis via WhatsApp grup/private'
    ],
    specifications: {
      'Format File': 'ZIP Source Code (HTML5/Tailwind/React)',
      'Kompatibilitas': 'Vercel, Netlify, cPanel, Cloudflare Pages',
      'Lisensi': 'Commercial Use untuk 1 Sekolah / Lembaga',
      'Versi': 'v2.4 (Update Terbaru 2026)'
    },
    deliveryMethod: 'zip',
    downloadUrl: 'https://drive.google.com/file/d/demo-school-website/view?usp=sharing',
    demoUrl: 'https://demo-school.toriqdigitalstore.com',
    status: 'published',
    seoTitle: 'Website Profil Sekolah Modern Siap Pakai – Toriq Digital Store',
    seoDescription: 'Download source code website sekolah modern lengkap dengan PPDB dan berita. Mudah dipasang dan siap pakai untuk SD, SMP, SMA.',
    createdAt: '2026-02-15T08:00:00.000Z'
  },
  {
    id: 'prod-game-01',
    title: 'Game Edukasi Mengenal Huruf, Angka & Hewan Interaktif',
    slug: 'game-edukasi-mengenal-huruf-angka',
    category: 'game-edukasi',
    badge: 'Terlaris',
    shortDescription: 'Game pembelajaran HTML5 interaktif untuk anak PAUD, TK, dan SD kelas awal dengan audio pengucapan suara ceria.',
    fullDescription: 'Paket game edukasi digital berbasis web (HTML5) yang dirancang khusus untuk merangsang kognitif anak usia dini. Menyajikan materi pengenalan huruf alfabet A-Z, angka 1-20, suara hewan, dan kuis tebak warna dengan animasi visual interaktif dan sound effect ceria. Dapat dijalankan langsung di browser HP, tablet, maupun layar interaktif smart board kelas.',
    price: 185000,
    promoPrice: 99000,
    discountPercentage: 46,
    rating: 4.95,
    soldCount: 312,
    thumbnail: '/src/assets/images/product_game_edu_1790414761452.jpg',
    gallery: [
      '/src/assets/images/product_game_edu_1790414761452.jpg',
      '/src/assets/images/hero_digital_showcase_1790414729855.jpg'
    ],
    benefits: [
      'Membuat suasana belajar anak menjadi seru dan tidak membosankan',
      'Dapat digunakan sebagai media ajar guru di kelas atau bermain anak di rumah',
      'Bisa dimainkan offline tanpa kuota internet setelah diunduh',
      'Tidak ada iklan (ad-free) sehingga aman 100% untuk anak-anak'
    ],
    features: [
      'Materi: Pengenalan Huruf, Menulis Angka, Suara Hewan, Kuis Tebak Warna',
      'Audio narasi suara anak Indonesia ramah dan interaktif',
      'Sistem skor bintang dan reward animasi pencapaian',
      'Responsif touchscreen pada iPad, Android tablet, smartphone, & PC',
      'Kode sumber HTML5/JS ringan tanpa perlu install aplikasi berat'
    ],
    packageContent: [
      'File Game HTML5 siap pakai (bisa langsung dibuka offline)',
      'Paket Audio Suara dan Gambar Aset Kartun Edukatif',
      'Panduan cara menyematkan game ke website guru atau Google Classroom',
      'Akses update level materi baru selamanya'
    ],
    specifications: {
      'Format File': 'HTML5 / Javascript Web Game (ZIP)',
      'Platform': 'Chrome, Safari, Edge, Android, iOS, Windows',
      'Ukuran File': '18.4 MB',
      'Lisensi': 'Lifetime Personal & School Classroom Use'
    },
    deliveryMethod: 'zip',
    downloadUrl: 'https://drive.google.com/file/d/demo-game-edukasi/view?usp=sharing',
    demoUrl: 'https://demo-game.toriqdigitalstore.com',
    status: 'published',
    seoTitle: 'Game Edukasi Mengenal Huruf & Angka Interaktif – Toriq Digital Store',
    seoDescription: 'Beli game edukasi anak PAUD/TK berbasis HTML5. Belajar mengenal alfabet, angka, dan suara hewan interaktif tanpa iklan.',
    createdAt: '2026-02-18T10:30:00.000Z'
  },
  {
    id: 'prod-canva-01',
    title: 'Template Canva Media Pembelajaran & RPP Interaktif Guru (150+ Slide)',
    slug: 'template-canva-media-pembelajaran-guru',
    category: 'canva',
    badge: 'Pilihan',
    shortDescription: '150+ desain template Canva siap edit untuk slide presentasi guru, LKPD siswa, modul ajar, dan sertifikat kelulusan.',
    fullDescription: 'Koleksi mega bundle 150+ template Canva premium untuk guru dan tenaga pendidik di era Kurikulum Merdeka. Desain dirancang oleh instructional designer profesional agar materi ajar lebih mudah dipahami siswa, menarik visualnya, dan menghemat waktu persiapan mengajar hingga berjam-jam. Cukup klik link Canva, buka di akun Canva gratis maupun Pro, lalu ubah teks dan foto sesuai kebutuhan!',
    price: 150000,
    promoPrice: 79000,
    discountPercentage: 47,
    rating: 4.88,
    soldCount: 520,
    thumbnail: '/src/assets/images/product_canva_teach_1790414780226.jpg',
    gallery: [
      '/src/assets/images/product_canva_teach_1790414780226.jpg',
      '/src/assets/images/hero_digital_showcase_1790414729855.jpg'
    ],
    benefits: [
      'Hemat waktu membuat media ajar dari 4 jam menjadi hanya 15 menit',
      'Murid lebih fokus dan antusias mengikuti pemaparan materi di kelas',
      'Bisa diedit di akun Canva Gratis (tidak wajib berlangganan Canva Pro)',
      'Bisa diakses dari HP (aplikasi Canva) maupun laptop/PC browser'
    ],
    features: [
      '150+ Variasi Slide Pembelajaran Tematik & Interaktif',
      'Template Lembar Kerja Peserta Didik (LKPD) siap print',
      'Template Sertifikat Apresiasi Siswa & Piagam Lomba',
      'Infografis materi sains, matematika, bahasa, dan sosial',
      'Full editable font, warna, tata letak, dan grafis'
    ],
    packageContent: [
      'Tautan Akses Langsung Template Canva Resmi (One-Click Copy)',
      'Panduan PDF Trik Menggunakan Canva untuk Pemula',
      'Daftar Kode Elemen Rahasia Canva Gratis untuk Desain Menarik',
      'Bonus 30 Font Estetik Rekomendasi Pendidikan'
    ],
    specifications: {
      'Aplikasi': 'Canva (Gratis & Pro)',
      'Tipe Akses': 'Canva Template Link Instan',
      'Jumlah Desain': '150+ Halaman Template Siap Pakai',
      'Lisensi': 'Unlimited Private Use untuk Guru & Sekolah'
    },
    deliveryMethod: 'canva',
    downloadUrl: 'https://www.canva.com/design/DAF-DEMO-TORIQ-TEACHER/view',
    status: 'published',
    seoTitle: 'Template Canva Media Pembelajaran Guru Siap Edit – Toriq Digital Store',
    seoDescription: 'Kumpulan 150+ template Canva untuk presentasi materi sekolah, lembar kerja siswa (LKPD), dan modul kurikulum guru.',
    createdAt: '2026-02-20T14:15:00.000Z'
  },
  {
    id: 'prod-ppt-01',
    title: 'Template PPT Presentasi Profesional, Skripsi & Sidang Tesis (90+ Slide)',
    slug: 'template-ppt-presentasi-profesional',
    category: 'powerpoint',
    badge: 'Terlaris',
    shortDescription: 'Template slide PowerPoint elegan dengan animasi mulus, infografis data chart, dan layout terstruktur untuk sidang akademik & bisnis.',
    fullDescription: 'Template presentasi Microsoft PowerPoint tingkat eksekutif yang dirancang untuk kebutuhan sidang skripsi, tesis, presentasi laporan kerja, dan proposal bisnis penting. Mengusung konsep visual modern, tata letak proporsional, serta diagram data yang mudah dimodifikasi di Excel. Memberikan impresi meyakinkan kepada dosen penguji maupun klien profesional.',
    price: 160000,
    promoPrice: 85000,
    discountPercentage: 47,
    rating: 4.92,
    soldCount: 438,
    thumbnail: '/src/assets/images/product_ppt_deck_1790414793667.jpg',
    gallery: [
      '/src/assets/images/product_ppt_deck_1790414793667.jpg',
      '/src/assets/images/hero_digital_showcase_1790414729855.jpg'
    ],
    benefits: [
      'Membuat presentasi terlihat meyakinkan, elegan, dan profesional',
      'Dilengkapi struktur urutan baku sidang akademik (Bab 1 s/d Bab 5)',
      'Mudah diedit di PowerPoint, Google Slides, maupun Keynote',
      'Grafik & chart otomatis sinkron dengan data Excel Anda'
    ],
    features: [
      '90+ Slide Unik Beresolusi Tinggi Full HD 16:9 Widescreen',
      'Transisi & animasi halus tanpa kesan berlebihan atau lambat',
      '500+ Vektor Icon Kategori Bisnis, Pendidikan, dan Teknologi',
      'Diagram alur penelitian, timeline metode, dan tabel perbandingan data',
      'Variasi tema warna terang (Light) dan gelap elegan (Dark)'
    ],
    packageContent: [
      'File Master PowerPoint (.PPTX) 90+ Slide',
      'File Master Google Slides Link',
      'Paket Font Premium Gratis & Panduan Instalasi',
      'Panduan Singkat Teknik Presentasi Memukau & Menghadapi Pertanyaan Sidang'
    ],
    specifications: {
      'Format File': 'PPTX & Google Slides',
      'Rasio Layar': '16:9 Full HD (1920x1080)',
      'Kompatibilitas': 'PowerPoint 2016+, Office 365, Google Slides',
      'Lisensi': 'Single User Commercial & Academic Use'
    },
    deliveryMethod: 'pdf',
    downloadUrl: 'https://drive.google.com/file/d/demo-ppt-professional/view?usp=sharing',
    status: 'published',
    seoTitle: 'Template PPT Presentasi Sidang Skripsi & Bisnis – Toriq Digital Store',
    seoDescription: 'Download template PowerPoint profesional 90+ slide untuk sidang skripsi, proposal tesis, dan presentasi kerja.',
    createdAt: '2026-02-25T09:40:00.000Z'
  },
  {
    id: 'prod-web-02',
    title: 'Landing Page Bisnis UMKM & Portfolio Kreatif High-Converting',
    slug: 'landing-page-bisnis-umkm-portfolio',
    category: 'website',
    badge: 'Baru',
    shortDescription: 'Template landing page konversi tinggi untuk jualan produk, jasa konsultasi, kursus, dan profil portofolio UMKM.',
    fullDescription: 'Template website satu halaman (One-page Landing Page) yang dioptimasi khusus untuk memaksimalkan konversi penjualan produk atau jasa UMKM. Terintegrasi tombol Direct to WhatsApp dengan pesan order otomatis, galeri ulasan pembeli, tabel daftar harga, dan countdown promo.',
    price: 290000,
    promoPrice: 165000,
    discountPercentage: 43,
    rating: 4.86,
    soldCount: 89,
    thumbnail: '/src/assets/images/product_website_school_1790414745509.jpg',
    gallery: [
      '/src/assets/images/product_website_school_1790414745509.jpg',
      '/src/assets/images/hero_digital_showcase_1790414729855.jpg'
    ],
    benefits: [
      'Meningkatkan persentase pengunjung menjadi pembeli via WhatsApp',
      'Tampilan premium layaknya website brand startup besar',
      'Dapat di-hosting gratis selamanya di Vercel atau GitHub Pages',
      'Loading cepat di bawah 1.5 detik pada koneksi internet seluler'
    ],
    features: [
      'Section: Hero Penawaran, Masalah & Solusi, Testimoni, Pricing, FAQ, Footer',
      'Direct WhatsApp checkout generator dengan nama produk otomatis',
      'Mobile first design ramah pengguna Instagram Ads / TikTok Ads',
      'Kode bersih dengan Tailwind CSS dan HTML5 / React'
    ],
    packageContent: [
      'Source Code Lengkap Landing Page',
      'File JSON Komponen & Dokumentasi Penggunaan',
      'Panduan Setup Domain Sendiri (.com/.id)'
    ],
    specifications: {
      'Format File': 'ZIP Source Code Web',
      'Kompatibilitas': 'Semua browser modern & web hosting',
      'Lisensi': 'Multi-site Personal & UMKM'
    },
    deliveryMethod: 'zip',
    downloadUrl: 'https://drive.google.com/file/d/demo-landing-umkm/view?usp=sharing',
    status: 'published',
    seoTitle: 'Template Landing Page UMKM Konversi Tinggi – Toriq Digital Store',
    seoDescription: 'Beli template landing page siap pakai untuk promosi produk UMKM dengan tombol chat WhatsApp otomatis.',
    createdAt: '2026-03-01T11:00:00.000Z'
  },
  {
    id: 'prod-canva-02',
    title: 'Template Canva Feed & Story Instagram Edukatif & Bisnis (100+ Template)',
    slug: 'template-canva-feed-instagram-edukatif',
    category: 'canva',
    badge: 'Baru',
    shortDescription: 'Paket template desain feed carousel, infografis tips, microblog, dan story Instagram untuk akun edukasi & jualan.',
    fullDescription: 'Tingkatkan engagement dan pengikut akun media sosial Anda dengan 100+ template Canva siap pakai bertema edukasi, tips bermanfaat, dan promosi produk. Sangat cocok untuk guru yang mengelola akun edukasi, tutor privat, kreator konten, serta pelaku UMKM.',
    price: 130000,
    promoPrice: 69000,
    discountPercentage: 47,
    rating: 4.84,
    soldCount: 205,
    thumbnail: '/src/assets/images/product_canva_teach_1790414780226.jpg',
    gallery: [
      '/src/assets/images/product_canva_teach_1790414780226.jpg',
      '/src/assets/images/hero_digital_showcase_1790414729855.jpg'
    ],
    benefits: [
      'Konsisten posting setiap hari tanpa bingung memikirkan desain grafis',
      'Tampilan feed rapi, teratur, dan profesional bernilai tinggi',
      'Bisa disesuaikan dengan warna identitas (brand color) Anda'
    ],
    features: [
      '60 Template Feed Persegi (1080x1080)',
      '20 Template Carousel Slide Sambung Edukatif',
      '20 Template Instagram Story & Reels Cover (1080x1920)',
      'Format Canva editable gratis'
    ],
    packageContent: [
      'Tautan Akses Template Canva',
      'Bonus Kalender Konten 30 Hari Ide Edukasi',
      'Panduan Export Gambar Kualitas HD'
    ],
    specifications: {
      'Aplikasi': 'Canva Gratis & Pro',
      'Tipe Akses': 'Canva Shared Template Link',
      'Lisensi': 'Unlimited Social Media Usage'
    },
    deliveryMethod: 'canva',
    downloadUrl: 'https://www.canva.com/design/DAF-DEMO-FEED/view',
    status: 'published',
    seoTitle: 'Template Canva Feed Instagram Edukatif & Bisnis – Toriq Digital Store',
    seoDescription: 'Koleksi 100+ template Canva feed dan carousel Instagram untuk konten edukasi dan promosi bisnis.',
    createdAt: '2026-03-05T13:20:00.000Z'
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'TORIQHEMAT15',
    discountPercent: 15,
    minPurchase: 50000,
    isActive: true,
    validUntil: '2026-12-31',
    usageCount: 42
  },
  {
    code: 'GURUJUARA',
    discountNominal: 25000,
    minPurchase: 75000,
    isActive: true,
    validUntil: '2026-12-31',
    usageCount: 88
  },
  {
    code: 'MAHASISWA20',
    discountPercent: 20,
    minPurchase: 60000,
    isActive: true,
    validUntil: '2026-12-31',
    usageCount: 63
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-01',
    authorName: 'Dra. Sri Wahyuni, M.Pd.',
    role: 'Guru SMA Negeri di Surabaya',
    rating: 5,
    comment: 'Template Canva dan Game Edukasi dari Toriq Digital Store sangat membantu saya menyiapkan media pembelajaran interaktif. Siswa di kelas jadi jauh lebih bersemangat saat materi disampaikan. Proses unduh instan dan admin WA sangat ramah!',
    productName: 'Template Canva Media Pembelajaran Guru',
    date: '12 Maret 2026'
  },
  {
    id: 'rev-02',
    authorName: 'Rizky Pratama, S.Kom.',
    role: 'Mahasiswa Pascasarjana & Freelancer',
    rating: 5,
    comment: 'Slide PPT untuk ujian sidang skripsi saya dipuji oleh dosen penguji karena desainnya yang bersih, terstruktur, dan tidak berlebihan. Harganya sangat terjangkau dibanding buat dari nol. Recommended banget!',
    productName: 'Template PPT Presentasi Profesional',
    date: '18 Maret 2026'
  },
  {
    id: 'rev-03',
    authorName: 'Hendra Gunawan',
    role: 'Wakil Kepala Sekolah Bidang Humas',
    rating: 5,
    comment: 'Source code website profil sekolahnya bersih dan mudah disesuaikan. Dokumentasi yang diberikan sangat runut sehingga kami bisa langsung pasang di hosting sekolah tanpa kendala.',
    productName: 'Website Profil Sekolah Modern',
    date: '22 Maret 2026'
  },
  {
    id: 'rev-04',
    authorName: 'Nurul Hidayati',
    role: 'Pemilik Usaha Edu-Toys & UMKM',
    rating: 5,
    comment: 'Langsung pakai landing page-nya untuk promo produk kami. Orderan masuk via WhatsApp jadi jauh lebih rapi dan pembeli merasa percaya karena website terlihat profesional.',
    productName: 'Landing Page Bisnis UMKM',
    date: '24 Maret 2026'
  }
];

export const INITIAL_FAQS = [
  {
    question: 'Bagaimana cara membeli produk digital di Toriq Digital Store?',
    answer: 'Pilih produk yang Anda butuhkan, klik tombol "Beli Sekarang" atau masukkan ke keranjang. Pada halaman checkout, masukkan nama, email aktif, dan nomor WhatsApp. Pilih metode pembayaran favorit Anda (QRIS, E-Wallet, atau Virtual Account). Setelah pembayaran terverifikasi, tautan unduh produk digital langsung muncul seketika di layar dan dikirimkan ke email Anda.'
  },
  {
    question: 'Bagaimana metode pembayaran yang tersedia?',
    answer: 'Kami menyediakan pembayaran otomatis dan instan menggunakan QRIS (mendukung GoPay, OVO, Dana, ShopeePay, LinkAja, BCA Mobile, dan seluruh aplikasi perbankan berstandar QRIS), serta Virtual Account Bank resmi (BCA, BRI, Mandiri, BNI). Kami juga menyediakan opsi verifikasi manual via WhatsApp jika diperlukan.'
  },
  {
    question: 'Kapan produk digital saya terima setelah bayar?',
    answer: 'Produk langsung dapat diakses seketika (instan) secara otomatis begitu pembayaran sukses terverifikasi. Tidak perlu menunggu berjam-jam. Anda dapat mengunduh file atau mengakses link template secara langsung dari halaman konfirmasi pesanan.'
  },
  {
    question: 'Apakah produk bisa digunakan selamanya (Lifetime Access)?',
    answer: 'Ya! Seluruh produk digital yang Anda beli di Toriq Digital Store memiliki lisensi akses selamanya (lifetime access). Anda bebas menggunakannya untuk kebutuhan pribadi, kelas mengajar, sekolah, maupun usaha sesuai ketentuan lisensi produk.'
  },
  {
    question: 'Bagaimana jika saya mengalami kendala saat download atau membuka file?',
    answer: 'Jangan khawatir! Tim Toriq Digital Store siap membantu Anda melalui layanan konsultasi WhatsApp resmi. Anda cukup menghubungi nomor kami atau klik tombol WhatsApp yang ada di pojok kanan bawah website, sebutkan nomor pesanan Anda, dan tim kami akan memandu sampai produk berhasil dibuka.'
  },
  {
    question: 'Apakah saya bisa konsultasi terlebih dahulu sebelum membeli?',
    answer: 'Tentu saja! Kami sangat senang berdiskusi dengan Anda. Silakan klik tombol "Konsultasi WhatsApp" di bagian atas atau pada halaman detail produk untuk menanyakan spesifikasi, kecocokan produk, atau rekomendasi sesuai kebutuhan Anda.'
  }
];

export const CATEGORIES_META = [
  {
    id: 'website',
    name: 'Website',
    icon: 'Globe',
    description: 'Source code & template website siap pakai untuk sekolah, UMKM, dan profil lembaga.',
    color: 'from-blue-600 to-indigo-600'
  },
  {
    id: 'game-edukasi',
    name: 'Game Edukasi',
    icon: 'Gamepad2',
    description: 'Game pembelajaran HTML5 interaktif anak usia dini, PAUD/TK, dan siswa sekolah.',
    color: 'from-emerald-600 to-teal-600'
  },
  {
    id: 'canva',
    name: 'Template Canva',
    icon: 'Palette',
    description: 'Desain media ajar guru, LKPD, modul pembelajaran, dan feed Instagram siap edit.',
    color: 'from-purple-600 to-pink-600'
  },
  {
    id: 'powerpoint',
    name: 'Template PowerPoint',
    icon: 'BarChart3',
    description: 'Slide presentasi profesional untuk sidang skripsi, pitching bisnis, dan materi ajar.',
    color: 'from-amber-600 to-orange-600'
  }
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'Toriq Digital Store',
  tagline: 'Solusi Digital Kreatif untuk Belajar, Bekerja & Berkarya',
  whatsappNumber: '6281234567890',
  supportEmail: 'toriqdigitalstore@gmail.com',
  isDemoPaymentMode: true,
  logoUrl: '',
  qrisImageUrl: '',
  bankAccounts: [
    {
      bankName: 'BCA (Bank Central Asia)',
      accountNumber: '8831293819',
      accountHolder: 'Toriq Al-Fathir'
    },
    {
      bankName: 'Bank Mandiri',
      accountNumber: '1370019283912',
      accountHolder: 'Toriq Al-Fathir'
    },
    {
      bankName: 'BRI (Bank Rakyat Indonesia)',
      accountNumber: '020601002938194',
      accountHolder: 'Toriq Al-Fathir'
    },
    {
      bankName: 'GoPay / OVO / Dana',
      accountNumber: '081234567890',
      accountHolder: 'Toriq Al-Fathir (Toriq Digital)'
    }
  ]
};

export const FOUNDER_PROFILE: FounderProfile = {
  name: 'Toriq Al-Fathir, S.Kom.',
  role: 'Founder, Senior Full-Stack Engineer & EdTech Product Architect',
  tagline: 'Membangun Produk Digital Berkualitas Tinggi yang Memberdayakan Pendidik, Siswa, & Pelaku Usaha Indonesia',
  photo: '/src/assets/images/founder_toriq_profile_1790415750455.jpg',
  bio: 'Berpengalaman lebih dari 7 tahun dalam rekayasa perangkat lunak web modern, instructional system design, dan pengembangan template visual profesional. Berangkat dari kegelisahan melihat guru dan mahasiswa kesulitan menyiapkan media ajar dan presentasi berkualitas, saya mendedikasikan Toriq Digital Store sebagai wadah solusi digital siap pakai yang terjangkau, elegan, dan langsung berdampak nyata bagi produktivitas pengguna.',
  experienceYears: 7,
  completedProjects: 140,
  clientSatisfaction: 99.4,
  skills: [
    'React & Next.js Ecosystem',
    'TypeScript & Node.js Architecture',
    'Tailwind CSS & Modern UI Systems',
    'HTML5 Educational Game Development',
    'Canva Pro Instructional Design',
    'Executive Keynote & PowerPoint Engineering',
    'PostgreSQL / Supabase & Rest APIs',
    'Digital Payment Gateway Integration'
  ],
  certifications: [
    'Certified Solutions Architect – Cloud Systems',
    'Professional Web Engineering Specialist (BNSP)',
    'Instructional Media & Curriculum Developer Distinction'
  ],
  socialLinks: {
    github: 'https://github.com/toriq-digital',
    linkedin: 'https://linkedin.com/in/toriq-alfathir',
    instagram: 'https://instagram.com/toriq.digitalstore',
    whatsapp: '6281234567890',
    email: 'toriqdigitalstore@gmail.com'
  }
};

export const INITIAL_PORTFOLIO: PortfolioProject[] = [
  {
    id: 'port-01',
    title: 'Sistem Informasi & Portal Terpadu Sekolah Bintang Cendekia',
    category: 'Web App',
    client: 'Yayasan Pendidikan Bintang Cendekia',
    year: '2025',
    description: 'Pembangunan portal sekolah modern lengkap dengan sistem PPDB online realtime, modul pembayaran SPP virtual account, dan dashboard nilai rapor siswa.',
    impact: 'Mempersingkat proses pendaftaran siswa baru dari 3 hari menjadi 15 menit dan meningkatkan citra digital sekolah hingga meraih akreditasi A unggul.',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Midtrans API'],
    image: '/src/assets/images/product_website_school_1790414745509.jpg',
    liveUrl: 'https://demo-school.toriqdigitalstore.com',
    featured: true
  },
  {
    id: 'port-02',
    title: 'Marbel Edu-Interactive: Paket Game Kognitif PAUD/TK Ramah Anak',
    category: 'Edu Game',
    client: 'Jaringan Sekolah Dasar & PAUD Terpadu Jawa Timur',
    year: '2025',
    description: 'Suite 12 mini game interaktif HTML5 untuk melatih kemampuan fonemik huruf, motorik halus mengenal angka, dan logika dasar spasial anak usia dini.',
    impact: 'Diimplementasikan pada 45+ ruang kelas interaktif smart board dengan retensi belajar siswa meningkat 42% dibanding metode konvensional.',
    techStack: ['HTML5 Canvas', 'Vanilla JS Engine', 'Web Audio API', 'CSS Grid Animations'],
    image: '/src/assets/images/product_game_edu_1790414761452.jpg',
    liveUrl: 'https://demo-game.toriqdigitalstore.com',
    featured: true
  },
  {
    id: 'port-03',
    title: 'Master Design System & 150+ Template Kurikulum Merdeka Guru',
    category: 'Canva Design',
    client: 'Komunitas Guru Kreatif Nusantara (KGKN)',
    year: '2026',
    description: 'Penyusunan sistem desain visual terstandar untuk lembar kerja siswa (LKPD), modul ajar tematik, dan infografis presentasi kelas berbasis Canva.',
    impact: 'Diunduh dan digunakan oleh lebih dari 5.000 guru di seluruh Indonesia, menghemat rata-rata 3.5 jam waktu persiapan mengajar tiap pekannya.',
    techStack: ['Canva Pro Developer API', 'SVG Vector Systems', 'Figma Design Tokens'],
    image: '/src/assets/images/product_canva_teach_1790414780226.jpg',
    liveUrl: 'https://www.canva.com',
    featured: true
  },
  {
    id: 'port-04',
    title: 'Master Deck Presentasi Sidang Akademik & Corporate Pitching 2026',
    category: 'Presentation',
    client: 'Klien Privat Pascasarjana & Startup Inkubator',
    year: '2026',
    description: 'Arsitektur 90+ slide presentasi visual berdensitas tinggi dengan grafik data otomatis Excel, transisi mikro halus, dan skema warna kontras tinggi.',
    impact: 'Telah membantu 300+ mahasiswa meraih predikat kelulusan cumlaude serta 14 startup lolos pendanaan tahap awal (seed round).',
    techStack: ['Microsoft PowerPoint', 'Google Slides API', 'Excel Data Links'],
    image: '/src/assets/images/product_ppt_deck_1790414793667.jpg',
    liveUrl: 'https://drive.google.com',
    featured: true
  }
];

export const INITIAL_SITE_CONFIG: SiteComponentConfig = {
  heroTitle: 'Produk Digital Berkualitas untuk Membantu Anda Bekerja, Belajar & Berkarya',
  heroHighlight: 'Bekerja, Belajar & Berkarya',
  heroSubtitle: 'Temukan website, game edukasi, template Canva, dan template PowerPoint siap pakai dengan desain profesional dan mudah digunakan.',
  announcementBadge: 'Toko Produk Digital Terpercaya · Akses Instan 24/7',
  primaryCtaText: 'Lihat Produk',
  secondaryCtaText: 'Konsultasi WhatsApp',
  heroImage: '/src/assets/images/hero_digital_showcase_1790414729855.jpg',
  trustPoints: [
    {
      id: 'tp-1',
      title: 'Produk Siap Pakai',
      description: 'Langsung pakai tanpa perlu mulai dari lembar kosong. Source code bersih dan template Canva/PPT mudah diedit.',
      icon: 'CheckCircle2'
    },
    {
      id: 'tp-2',
      title: 'Desain Profesional',
      description: 'Dirancang dengan visual proporsional, tipografi nyaman dibaca, serta hierarki yang terbukti efektif memikat audiens.',
      icon: 'Palette'
    },
    {
      id: 'tp-3',
      title: 'Hemat Waktu & Tenaga',
      description: 'Bebaskan diri Anda dari pusing desain berjam-jam sehingga bisa fokus mengajar, presentasi, atau mengembangkan bisnis.',
      icon: 'Clock'
    },
    {
      id: 'tp-4',
      title: 'Harga Terjangkau',
      description: 'Investasi hemat dengan lisensi pakai selamanya (lifetime access) tanpa langganan bulanan yang memberatkan.',
      icon: 'Tag'
    },
    {
      id: 'tp-5',
      title: 'Update & Kompatibilitas',
      description: 'File selalu disesuaikan dengan standar software terkini (PowerPoint, Canva Gratis/Pro, & Browser modern).',
      icon: 'RefreshCw'
    },
    {
      id: 'tp-6',
      title: 'Dukungan Konsultasi WhatsApp',
      description: 'Ada kendala saat membuka file? Tim Toriq Digital Store siap memandu dan mendampingi Anda via chat WhatsApp.',
      icon: 'MessageCircle'
    }
  ],
  quickReplies: [
    { id: 'qr-1', label: 'Cek Harga & Promo', text: 'Halo Toriq Digital Store, saya ingin tanya daftar harga promo produk digital terbaru.' },
    { id: 'qr-2', label: 'Cara Bayar', text: 'Halo Toriq Digital Store, bagaimana cara bayar via QRIS atau Virtual Account?' },
    { id: 'qr-3', label: 'Konsultasi Website', text: 'Halo Toriq Digital Store, saya tertarik konsultasi source code website sekolah / UMKM.' },
    { id: 'qr-4', label: 'Template Canva Guru', text: 'Halo Toriq Digital Store, apakah template Canva guru bisa diedit di akun Canva gratis?' },
    { id: 'qr-5', label: 'Template PPT Sidang', text: 'Halo Toriq Digital Store, saya ingin tanya format template presentasi PPT untuk sidang.' }
  ]
};

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-03-26T08:12:00.000Z',
    action: 'SYSTEM_BOOT',
    target: 'Toriq Database Engine',
    details: 'Database schema verified. 6 product tables indexed with UUID keys.'
  },
  {
    id: 'log-2',
    timestamp: '2026-03-26T08:15:30.000Z',
    action: 'SYNC_SETTINGS',
    target: 'Store Configuration',
    details: 'Store profile and WhatsApp hotline connection validated (+6281234567890).'
  },
  {
    id: 'log-3',
    timestamp: '2026-03-26T08:20:10.000Z',
    action: 'COUPON_INIT',
    target: 'Marketing Module',
    details: 'Coupons TORIQHEMAT15, GURUJUARA, and MAHASISWA20 activated.'
  }
];
