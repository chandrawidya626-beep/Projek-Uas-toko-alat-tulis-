# 🖊️ ATK STORE MANAGEMENT

Aplikasi pengelolaan toko alat tulis (barang, stok, transaksi, laporan).
**UAS Pemrograman Web 1 – Universitas Pamulang Kampus Serang – Absen 5 – Inventory & Sales Management**

GitHub: [chandrawidya626-beep](https://github.com/chandrawidya626-beep)

## Teknologi
HTML5 (semantic), CSS3 (responsive), JavaScript, jQuery 3.7 (CDN), DOM, EventListener, LocalStorage. Tanpa framework & backend.

## Cara Menjalankan
1. Ekstrak folder `atk-store-management`.
2. Klik dua kali `index.html` (atau di VS Code: klik kanan → *Open with Live Server*).
3. Koneksi internet dibutuhkan untuk memuat jQuery dan font (CDN).

## Struktur & Fungsi File
| File | Fungsi |
|---|---|
| `index.html` | Dashboard: total produk, stok, transaksi, pendapatan, ringkasan, stok menipis |
| `barang.html` | Tambah, edit, hapus, cari, filter kategori barang |
| `transaksi.html` | Keranjang, total, uang pelanggan, kembalian, simpan, riwayat |
| `laporan.html` | Daftar transaksi, filter tanggal, total, cetak |
| `css/style.css` | Seluruh tampilan + responsive + gaya cetak |
| `js/app.js` | Data awal, fungsi LocalStorage, helper, sidebar/navbar/footer, logika dashboard |
| `js/barang.js` | CRUD barang, validasi form, pencarian jQuery |
| `js/transaksi.js` | Keranjang, validasi stok & pembayaran, kurangi stok, simpan transaksi |
| `js/laporan.js` | Filter tanggal, hitung total, tombol cetak |

## Penjelasan Bagian JavaScript (untuk presentasi)
- **Function**: `getData`, `setData`, `rupiah`, `renderDashboard`, `tampil`, `validasi`, dst.
- **Selection (if/else)**: validasi form, cek stok, cek `bayar < total`, filter tanggal.
- **Looping**: `forEach` untuk membuat baris tabel & menghitung total; `for...of` untuk cek stok.
- **Object & Array**: produk `{id, nama, kategori, harga, stok}`; transaksi `{id, tanggal, items[], total, bayar, kembali}`.
- **DOM Manipulation**: `innerHTML`, `textContent`, `classList.toggle`.
- **EventListener**: `submit`, `click`, `input`, `change`, `DOMContentLoaded`.
- **jQuery**: pencarian barang (`$('#cari').on('input')` + `.toggle()`), notifikasi `fadeIn/fadeOut`.
- **LocalStorage**: kunci `atk_products` dan `atk_transactions` (data tetap ada setelah refresh).
- Reset data: buka DevTools → Application → Local Storage → hapus kedua kunci → refresh.

## Panduan Pengumpulan UAS
1. **Upload ke GitHub** (terminal di dalam folder proyek):
   ```bash
   git init
   git add .
   git commit -m "UAS Pemrograman Web 1 - ATK Store Management"
   git branch -M main
   git remote add origin https://github.com/chandrawidya626-beep/atk-store-management.git
   git push -u origin main
   ```
   (Buat dulu repository kosong bernama `atk-store-management` di github.com.)
2. **Publikasi website**: repo → *Settings* → *Pages* → Source: *Deploy from a branch* → `main` / `(root)` → Save.
   Link: `https://chandrawidya626-beep.github.io/atk-store-management/`
3. **Video (maks. 30 menit)**: tunjukkan dashboard → tambah/edit/hapus/cari barang → transaksi (coba stok kurang & bayar kurang) → laporan & cetak → jelaskan kode.
4. **Kumpulkan** link GitHub, link website, dan video lewat https://forms.gle/ZyV225CfAcmPhkuNA pada hari UAS.
