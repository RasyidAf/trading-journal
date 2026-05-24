# Product Requirement Document (PRD) – MASTER VERSION

**Nama Proyek:** Trading Dashboard & Kalender PnL (Fokus: Forex)  
**Tech Stack:** React JS (Front-End), Supabase (Database & Autentikasi), Vercel (Hosting)  
**Palet Warna Utama:** `#E8E8EB` · `#A9AAAF` · `#12131A`  
**Pendekatan Desain:** **Mobile-First** — antarmuka dirancang dan dioptimalkan untuk layar ponsel terlebih dahulu, kemudian diperluas ke layar lebih besar secara progresif.

---

## 1. Pendahuluan & Konsep Utama (Core System)

Aplikasi ini adalah jurnal trading personal berbasis web yang dirancang khusus untuk trader Forex. Sistem berfokus pada:

- Transparansi portofolio melalui **Sistem Akun Master Tunggal** (tanpa batasan sesi waktu).
- Visualisasi pertumbuhan dana lewat **grafik akumulatif (Equity Curve)**.
- Evaluasi konsistensi harian menggunakan **Color-Coded PnL Calendar** bergaya Binance.

---

## 2. Prinsip Desain Mobile-First

### 2.1 Filosofi Utama

Karena mayoritas pengguna akan mengakses jurnal trading dari ponsel mereka (baik saat memantau maupun mencatat transaksi), seluruh keputusan UI/UX wajib mengikuti pendekatan **Mobile-First**:

- **Mulai dari layar terkecil:** Semua komponen antarmuka dirancang dan diuji pertama kali pada viewport ponsel (~320px – 428px lebar).
- **Progressive Enhancement:** Setelah tampilan mobile solid, baru diperluas ke tablet (768px+) dan desktop (1024px+) dengan memanfaatkan ruang ekstra secara bijak — bukan sekadar "diperbesar".
- **Touch-first:** Seluruh elemen interaktif (tombol, dropdown, kalender, modal) harus memiliki ukuran tap target minimal **44×44px** dan jarak antar elemen cukup untuk mencegah salah sentuh.

### 2.2 Pedoman Layout per Breakpoint

| Breakpoint | Lebar Viewport | Perilaku Layout |
|---|---|---|
| **Mobile (Prioritas Utama)** | 320px – 428px | Single column; kalender full-width; grafik ringkas; tombol "Tambah Trade" sebagai FAB (Floating Action Button) di pojok kanan bawah; modal dan pop-up full-screen atau bottom sheet. |
| **Tablet** | 768px – 1023px | Kalender tetap satu kolom namun lebih lega; grafik dapat mengambil tinggi lebih besar; sidebar opsional disembunyikan di balik hamburger menu. |
| **Desktop** | ≥ 1024px | Layout dua kolom opsional (grafik + kalender berdampingan); modal tetap sebagai dialog tengah; FAB digantikan tombol toolbar standar. |

### 2.3 Penanganan Navigasi Mobile

- **Navigasi bawah (Bottom Navigation Bar)** opsional untuk akses cepat: Dashboard, Kalender, Pengaturan.
- **Hamburger menu** untuk fitur sekunder (Deposit/Withdrawal, Reset Akun, Logout) agar tidak memenuhi layar.
- **Swipe / gesture navigasi:** Kalender mendukung swipe kiri/kanan untuk berpindah bulan.

### 2.4 Optimasi Komponen untuk Mobile

| Komponen | Adaptasi Mobile |
|---|---|
| **Equity Curve Chart** | Tinggi maksimal 200–250px; tooltip diperbesar; pinch-to-zoom opsional. |
| **PnL Calendar** | Grid kalender tanpa border tebal; angka PnL harian ringkas; tap kotak tanggal langsung membuka bottom sheet detail transaksi. |
| **Form Tambah Trade** | Full-screen modal atau bottom sheet; input fields satu kolom vertikal; Date/Time Picker menggunakan native mobile picker (`input type="datetime-local"`). |
| **Modal Detail Transaksi** | Bottom sheet setinggi 60–80% layar; daftar transaksi dengan swipe-to-dismiss. |
| **Tombol "Tambah Trade"** | FAB (Floating Action Button) di pojok kanan bawah, kontras dengan `#12131A`, selalu di atas konten lain. |

---

## 3. Manajemen Akun, Autentikasi, & Saldo

### 3.1 Sistem Autentikasi (Supabase Auth)

- Pengguna wajib **Sign Up** dan **Sign In** menggunakan Email + Password via Supabase Auth.
- Seluruh data diproteksi privat menggunakan `user_id`. Antar pengguna tidak bisa saling melihat data.
- Jika pengguna belum login, akses dashboard diblokir dan dialihkan ke halaman Welcome/Login.
- **Mobile:** Halaman login/register dirancang sederhana, satu kolom, tanpa scroll horizontal.

### 3.2 Setup Awal & Tipe Akun (Currency / Account Type)

Pada login pertama kali, sistem menampilkan pop-up setup modal awal. Pengguna wajib memilih salah satu dari 3 Tipe Akun:

| Tipe Akun | Simbol | Contoh Tampilan |
|-----------|--------|-----------------|
| **USD ($)** | `$` | +$10.00 |
| **Cent (¢)** | `¢` atau `USc` | +1,000¢ |
| **IDR (Rp)** | `Rp` | +Rp170.000 |

- **Mobile:** Modal setup menggunakan bottom sheet atau dialog tengah yang tidak terpotong di layar kecil.

### 3.3 Aturan Kurs Fixed (Fixed Rate)

Sistem menggunakan nilai tukar tetap untuk konversi PnL dari USD standar internasional ke mata uang lokal:

- **$1 USD = Rp17.000**
- **$1 USD = 100 Cent**

### 3.4 Fitur Manajemen Saldo Dinamis

Di pojok halaman utama tersedia menu untuk memodifikasi **Current Equity**:

| Aksi | Efek terhadap Saldo | Efek terhadap Grafik PnL |
|------|---------------------|---------------------------|
| **Deposit** | Menambah saldo berjalan | Tidak memengaruhi |
| **Withdrawal** | Mengurangi saldo berjalan | Tidak memengaruhi |
| **Reset Akun** | Menghapus seluruh riwayat trade, meminta input modal awal baru dari nol | Data grafik ikut ter-reset |

- **Mobile:** Menu Deposit/Withdrawal/Reset Akun diakses dari ikon "…" (more) di pojok kanan atas atau dari hamburger menu.

---

## 4. Spesifikasi Fitur Antarmuka (UI/UX)

### 4.1 Tombol Global "Tambah Trade"

- **Mobile:** Berbentuk **FAB (Floating Action Button)** bulat, terletak di pojok kanan bawah layar, warna kontras terhadap background, selalu di atas (z-index tinggi).
- **Desktop:** Berbentuk tombol toolbar standar di area header atau di samping kalender.
- Saat diklik, pop-up formulir input transaksi muncul (full-screen di mobile, dialog tengah di desktop).

### 4.2 Grafik Pertumbuhan Akun (Equity Curve Chart)

- **Jenis:** Line Chart, diletakkan di bagian atas halaman utama.
- **Rentang:** Menampilkan data per bulan sesuai bulan kalender yang sedang aktif dilihat pengguna.
- **Logika Kontinuitas:** Saat pengguna mengganti bulan (contoh: Mei → Juni), titik awal grafik bulan Juni otomatis melanjutkan dari nilai saldo terakhir di akhir bulan Mei.
- **Mobile:** Tinggi maksimal 200–250px agar tidak mendominasi layar; menggulir ke bawah tetap nyaman melihat kalender di bawahnya.

### 4.3 Kalender Trading Bulanan (Binance-Style PnL Calendar)

- **Layout:** Grid kalender satu bulan penuh (Minggu – Sabtu).
- **Default:** Bulan berjalan saat ini.
- **Navigasi:** Tombol `<` (Bulan Sebelumnya) dan `>` (Bulan Selanjutnya).
- **Mobile:** Mendukung **swipe gesture** kiri/kanan untuk navigasi bulan.
- **Zona Waktu:** Seluruh perhitungan PnL harian menggunakan **WIB (UTC+7)**. Transaksi yang tercatat di atas pukul 23:59 WIB akan masuk ke kotak kalender hari berikutnya.
- **Logika Akumulasi Harian:** Total PnL pada tanggal yang sama dijumlahkan.

#### Aturan Pewarnaan Kotak Kalender

| Kondisi | Warna |
|--------|-------|
| **Profit** (Total PnL Harian > 0) | Hijau muda — menampilkan total keuntungan harian |
| **Loss** (Total PnL Harian < 0) | Merah/pink muda — menampilkan total kerugian harian |
| **Kosong** (tidak ada aktivitas) | Netral (abu-abu/putih) |

#### Fitur Klik Detail Tanggal

- Ketika kotak tanggal diklik, muncul **pop-up modal** yang menampilkan daftar rincian setiap transaksi pada hari tersebut:
  - Waktu transaksi
  - Nama Pair
  - Tipe Posisi (Buy/Sell)
  - Lot
  - Harga Entry
  - Harga Exit
  - Catatan
- **Mobile:** Detail tampil dalam **bottom sheet** setinggi 60–80% layar; bisa ditutup dengan swipe ke bawah atau tap di luar area.

---

## 5. Formulir Input & Logika Perhitungan PnL Otomatis

### 5.1 Komponen Form Input Trade

Formulir penambahan transaksi menggunakan dropdown pilihan pair forex (terbatas) dengan field berikut:

| Field | Keterangan |
|-------|-------------|
| **Waktu Transaksi** (Date & Time Picker) | **Default:** otomatis terisi waktu real-time WIB (UTC+7). **Manual:** pengguna bebas mengubah ke tanggal/jam masa lalu. **Mobile:** menggunakan native picker browser (`datetime-local`). |
| **Pair / Aset** (Dropdown) | Terbatas pada: `XAUUSD`, `EURUSD`, `GBPUSD`, `USDJPY`, `AUDUSD`, `USDCAD`, `EURJPY`, `GBPJPY` |
| **Arah Posisi** (Trade Type) | `Buy` (Long) atau `Sell` (Short) |
| **Ukuran Posisi** (Lot) | Nilai numerik, contoh: `0.01`, `0.1`, `1.00` |
| **Harga Entry** | Harga saat masuk ke market |
| **Harga Exit** | Harga saat keluar/close posisi |
| **Catatan** (Notes) | Teks bebas untuk evaluasi psikologis atau teknikal |

- **Mobile:** Semua field tersusun dalam satu kolom vertikal, full-screen modal, dengan keyboard-aware scrolling (input tidak tertutup keyboard).

### 5.2 Rumus Perhitungan PnL Otomatis (Berbasis Akun Standar USD)

Sistem menghitung PnL dasar dalam USD berdasarkan jenis pair:

#### A. Pair Mayor (5 Desimal: EURUSD, GBPUSD, AUDUSD, USDCAD)
> 1 Pip = 0.00010, Nilai per pip = $10 per lot standar

```
PnL (Buy)  = ((Harga Exit − Harga Entry) / 0.0001) × Lot × $10
PnL (Sell) = ((Harga Entry − Harga Exit) / 0.0001) × Lot × $10
```

#### B. Pair JPY (3 Desimal: USDJPY, GBPJPY, EURJPY)
> 1 Pip = 0.010, Nilai per pip = $10 per lot standar

```
PnL (Buy)  = ((Harga Exit − Harga Entry) / 0.01) × Lot × $10
PnL (Sell) = ((Harga Entry − Harga Exit) / 0.01) × Lot × $10
```

#### C. Komoditas Logam / Gold (XAUUSD)
> 1 Pip = 0.10, Nilai per pip = $1 per lot standar

```
PnL (Buy)  = ((Harga Exit − Harga Entry) / 0.1) × Lot × $1
PnL (Sell) = ((Harga Entry − Harga Exit) / 0.1) × Lot × $1
```

### 5.3 Logika Konversi Akhir Berdasarkan Tipe Akun

Setelah PnL dasar (USD) dihitung, sistem mengonversi sesuai tipe akun sebelum menyimpan ke database:

| Tipe Akun | Rumus Konversi |
|-----------|----------------|
| **USD** | `PnL Final = PnL USD` (tanpa perubahan) |
| **Cent** | `PnL Final = PnL USD × 100` |
| **IDR** | `PnL Final = PnL USD × 17.000` |

---

## 6. Struktur Tabel Database (Supabase)

### Tabel 1: `user_profiles`

| Nama Kolom | Tipe Data | Keterangan |
|------------|-----------|-------------|
| `id` | `UUID` (PK) | Primary Key |
| `user_id` | `UUID` (FK) | Relasi ke `auth.users` milik Supabase |
| `account_type` | `TEXT` | `'usd'` / `'cent'` / `'idr'` |
| `current_equity` | `NUMERIC` | Saldo berjalan, otomatis bertambah/berkurang |

### Tabel 2: `equity_adjustments`

| Nama Kolom | Tipe Data | Keterangan |
|------------|-----------|-------------|
| `id` | `UUID` (PK) | Primary Key |
| `user_id` | `UUID` (FK) | Relasi ke `user_profiles.user_id` |
| `type` | `TEXT` | `'initial_setup'` / `'deposit'` / `'withdrawal'` |
| `amount` | `NUMERIC` | Nominal penyesuaian saldo |
| `created_at` | `TIMESTAMPTZ` | Waktu perubahan saldo |

### Tabel 3: `trades`

| Nama Kolom | Tipe Data | Keterangan |
|------------|-----------|-------------|
| `id` | `UUID` (PK) | Primary Key |
| `user_id` | `UUID` (FK) | Relasi ke `user_profiles.user_id` |
| `trade_date` | `TIMESTAMPTZ` | Tanggal & waktu transaksi (mendukung filter WIB/UTC+7) |
| `asset_name` | `TEXT` | Nama pair, contoh: `'EURUSD'`, `'XAUUSD'` |
| `trade_type` | `TEXT` | `'buy'` / `'sell'` |
| `lot_size` | `NUMERIC` | Ukuran lot transaksi |
| `entry_price` | `NUMERIC` | Harga entry market |
| `exit_price` | `NUMERIC` | Harga exit / close market |
| `pnl` | `NUMERIC` | Nilai PnL final (sudah dikonversi sesuai `account_type`) |
| `notes` | `TEXT` | Catatan / evaluasi psikologi & teknikal |

---

## 7. Catatan Implementasi

- **Zona Waktu & Format Database:** Seluruh komponen Front-End (React) wajib mengirim waktu dalam format **ISO string dengan offset zona waktu** agar konsisten dengan tipe `TIMESTAMPTZ` di Supabase. Contoh: `2025-06-15T14:30:00+07:00`.
- **Row Level Security (RLS):** Pastikan Supabase RLS diaktifkan pada ketiga tabel, sehingga setiap pengguna hanya dapat mengakses data miliknya sendiri (berdasarkan `user_id`).
- **Palet Warna UI:** Gunakan `#E8E8EB` (terang/netral), `#A9AAAF` (aksen sekunder), dan `#12131A` (gelap/teks utama) sebagai fondasi warna utama antarmuka.
- **Mobile-First CSS Framework / Strategy:** Gunakan CSS media query dengan `min-width` (mobile-first), atau utility-first framework seperti Tailwind CSS dengan prefix responsif (`sm:`, `md:`, `lg:`) agar pengembangan dari mobile ke desktop berjalan alami.
- **Testing Mobile:** Setiap fitur wajib diuji pada setidaknya 3 ukuran layar ponsel berbeda (iPhone SE 375px, iPhone 14 390px, Android kecil 360px) sebelum dianggap siap.