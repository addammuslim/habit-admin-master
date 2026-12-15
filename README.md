# AuraMaster - Master Admin Panel, Moka POS & Tiered Loyalty (PHP Native + HTML5 + CSS3 + jQuery)

**AuraMaster** adalah aplikasi Master Admin Dashboard, Kasir Moka POS + Midtrans Payment Gateway, dan Program Loyalty Bertingkat berbasis **PHP Native, HTML5, CSS3, Tailwind CSS, JavaScript, jQuery, DataTables, Chart.js, & MySQL/LocalStorage** — **100% berjalan di XAMPP/Apache tanpa Node.js, tanpa Vite, tanpa TypeScript, dan tanpa npm/Composer**.

Seluruh komponen antarmuka (`components/*`) dan halaman modul (`pages/*`) dimuat dinamis lewat JavaScript/jQuery, sedangkan autentikasi & proxy API Midtrans Snap berjalan langsung menggunakan **PHP Native** (`api/midtrans.php`, `backend/*`).

---

## Fitur Utama

1. **Multi-Client Theme Presets (1-Click Switcher)**
   - 6 preset bisnis siap pakai: Skincare, Fashion, Restaurant, Coffee Shop, Electronics, dan Personal Brand.
   - CSS Variables (`--primary-rgb`, `--secondary-rgb`, `--surface-rgb`, dll.) dengan dukungan Light & Dark Mode.
2. **Moka POS Kasir + Mode Layar Penuh (Kiosk)**
   - Katalog sentuh responsif, filter kategori, pencarian SKU & shortcut `F2` barcode scanner dengan audio beep.
   - Keranjang transaksi dengan qty stepper, catatan item, jenis pesanan (Dine-In / Take-Away / Delivery), nomor meja, Hold/Open Bills, diskon promo & tukar poin loyalty.
   - Payment Gateway Simulator: QRIS Dinamis, Tunai dengan hitung kembalian otomatis, Kartu EDC, Virtual Account, serta struk thermal printable 58mm/80mm.
   - Tombol Fullscreen/Kiosk menyembunyikan seluruh navigasi admin dengan tombol kecil `Admin Panel` untuk kembali kapan saja.
3. **Program Loyalty Bertingkat (Tiered Membership)**
   - 4 tingkat keanggotaan otomatis: Bronze (1.0x), Silver (1.25x), Gold (1.5x), Platinum (2.0x).
   - Katalog Reward (voucher diskon, gratis produk, gratis ongkir) dan penyesuaian poin manual (`± Poin`).
4. **23 Halaman `.html` Lengkap dengan jQuery DataTables**
   - Dashboard Analitik, Moka POS, Tiered Loyalty, Loyalty V2 (Kalender Stamp 30 Kotak), Products, Orders, Customers, Promotions, Laporan Harian Oktober 2026 (31 hari DataTables + CSV), Profit & Loss (P&L), Expenses, Articles CMS, CMS Pages, About CMS, FAQ Accordion, Media Library, Backup & Restore JSON, Contact Inbox, Activity Logs, Users & RBAC, Website Settings (12 Tab), UI Component Kit, dan Auth/Error Pages (Login, Register, Forgot Password, Lock Screen, 404, 403, 500, Maintenance).
5. **Persistensi LocalStorage + Backup/Restore JSON Nyata**
   - Seluruh perubahan produk, transaksi POS, poin member, dan pengaturan tersimpan otomatis di browser `localStorage` (`auramaster_pure_html_v1`).

---

## Struktur Project (100% Pure HTML5)

```text
auramaster-admin/
├── index.html                    # Entry point HTML5 + CDN (Tailwind, jQuery, DataTables, Chart.js)
├── components/                   # Komponen UI reusable (.html)
│   ├── sidebar.html
│   ├── topbar.html
│   ├── footer.html
│   ├── search-modal.html
│   └── modal.html
├── pages/                        # 23 halaman modul (.html)
│   ├── dashboard.html
│   ├── pos.html
│   ├── loyalty.html
│   ├── loyalty-v2.html
│   ├── products.html
│   ├── orders.html
│   ├── customers.html
│   ├── promotions.html
│   ├── reports.html
│   ├── profit-loss.html
│   ├── expenses.html
│   ├── articles.html
│   ├── cms-pages.html
│   ├── about-cms.html
│   ├── faq.html
│   ├── media.html
│   ├── backup.html
│   ├── contact-inbox.html
│   ├── activity-logs.html
│   ├── users-roles.html
│   ├── settings.html
│   ├── utilities.html
│   └── auth-pages.html
└── assets/
    ├── css/admin.css             # Master CSS3 Design System & DataTables styling
    ├── images/                   # Aset gambar lokal (.jpg)
    └── js/
        ├── data.js               # Data demo & preset multi-klien
        ├── store.js              # LocalStorage store, formatters, modal, toast, DataTables & Chart helper
        ├── views-commerce.js     # Controller jQuery halaman commerce, POS, loyalty & keuangan
        ├── views-cms.js          # Controller jQuery halaman CMS, sistem, settings & auth
        └── app.js                # Loader komponen/halaman .html & inisialisasi aplikasi
```

---

## Cara Menjalankan (XAMPP / PHP Native)

Karena seluruh CSS, library vendor (`tailwind.css`, `datatables.min.css`, `admin.css`, `jquery`, `DataTables`, `Chart.js`, `zxing`), dan backend Midtrans sudah menggunakan **PHP Native** tanpa Node.js/npm:

- **XAMPP (Apache + MySQL + PHP):**
  1. Pastikan folder project berada di `htdocs/master-admin/`.
  2. Jalankan **Apache** dan **MySQL** di XAMPP Control Panel.
  3. Buka di browser: `http://localhost/master-admin/`.
  4. Untuk mengaktifkan **Midtrans Snap**, isi Client Key & Server Key di menu **Settings → Payment Gateway** atau langsung di `backend/midtrans_config.php`.
# habit-admin-master
