# KKN Kolaboratif Desa Kayumas 2026

Situs dokumentasi KKN di Desa Kayumas, Kecamatan Arjasa, Kabupaten Situbondo.
Fiqri Ariel Pradhana mengembangkan situs ini dan Website Potensi UMKM Desa Kayumas.

## Menjalankan di Windows

Ekstrak ZIP terlebih dahulu. Buka folder `KKN-Kayumas-2026` yang berisi `package.json` di VS Code. Gunakan Node.js 22.13 atau lebih baru dengan npm. Dari Terminal di folder tersebut, jalankan kedua perintah ini secara berurutan.

```sh
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000) di browser. Gunakan Ctrl+C untuk menghentikan server. Instalasi awal memerlukan internet. Jika PowerShell memblokir npm.ps1, pilih terminal Command Prompt di VS Code atau gunakan npm.cmd.

## Interaksi versi 4

- Halaman dibuka dalam tema terang. Setelah tombol bulan atau matahari ditekan, pilihan baru tersimpan di browser.
- Intro empat detik menampilkan biji kopi, daun, gunung, dan jabat tangan dari lambang Kayumas. Gunakan tombol **Putar intro** di beranda untuk mengulangnya atau Esc untuk melewati. Pengaturan kurangi gerakan pada perangkat melewati intro secara otomatis.
- Ketuk kartu untuk membaliknya. Tekan dan tarik kartu ke bagian lain. Tahan di dekat tepi bawah layar agar halaman otomatis bergerak turun, atau di tepi atas untuk naik. Lepaskan agar kartu kembali. Kartu tidak berbalik sendiri selama dipegang.

## Versi produksi

```sh
npm run build
npm start
```

Gunakan hosting yang mendukung Next.js dan Node.js agar rute server `/api/album` dapat berjalan. Paket ini menyertakan kode sumber, konfigurasi, kunci versi dependensi, dan aset lokal. Folder hasil build dan dependensi dibuat di komputer saat menjalankan perintah di atas.

## Mengganti isi dan desain

| Bagian | Berkas |
| --- | --- |
| Teks utama, navigasi, dan urutan bagian | `app/page.jsx` |
| Anggota, program, dan referensi Drive | `app/data.js` |
| Intro biji kopi dan logo | `app/Splash.jsx`, `app/intro.css` |
| Tipografi dan warna | `app/edition.css`, `app/globals.css` |
| Gerak ID card dan lanyard | `app/Badge.jsx`, `app/badge.css`, `public/cards` |
| Cerita, rompi, dan After Movie | `app/Story.jsx`, `app/vest.js`, `app/vest-worker.js` |
| Potret interaktif | `app/Portraits.jsx`, `app/photoRelief.js`, `app/portraits.css` |
| Musik dan kontrol suara | `app/Player.jsx`, `public/audio` |
| Galeri | `app/Gallery.jsx`, `app/album-index.json`, `app/api/album/route.js` |

Font Kayumas Swash mengadaptasi Bodoni Moda dengan ornamen pada huruf kapital. Lisensi font ada di `public/fonts`. Sebelum membagikan proyek secara terbuka, pastikan izin penggunaan musik dan foto sesuai kebutuhan publikasi.

## Album Google Drive

Pilih salah satu folder utama untuk langsung melihat kisi pratinjau. Subfolder bisa dipilih untuk mempersempit hasil. Pengunjung dapat membuka folder aslinya di [Google Drive](https://drive.google.com/drive/folders/13eL1uyj-dPugY-AIsGj7HMAbi1B_goBI?usp=sharing).

Indeks bawaan memuat 1.558 entri dari 36 folder utama dan 11 subfolder. Indeks berisi referensi file. Foto dan video Drive yang dibuka tetap memerlukan internet serta izin lihat. Sumber publik kadang hanya mengembalikan 50 entri pertama. Folder tanpa file publik dapat terlihat kosong.

Untuk memuat daftar publik dengan paginasi, aktifkan Google Drive API di Google Cloud. Batasi kunci untuk Google Drive API, lalu buat `.env.local` di sebelah `package.json` dan isi satu baris berikut dengan kunci milikmu.

```dotenv
GOOGLE_DRIVE_API_KEY=ganti_dengan_kunci_server
```

Jalankan ulang server. Saat dihosting, isi variabel yang sama lewat pengaturan server. Simpan kunci hanya di server dan jangan unggah `.env.local`. Data folder dapat tersimpan di cache server hingga lima menit. Kunci ini tidak memberi akses ke file pribadi.

## Musik dan After Movie

Pemutar memilih satu dari dua lagu secara acak dengan volume awal 50%. Jika browser menahan autoplay, ketuk tombol musik atau berinteraksi dengan halaman untuk memulai. Pengguna tetap bisa menjeda dan mengganti lagu.

After Movie menggunakan YouTube IFrame Player API untuk video [4VMl530zAuY](https://www.youtube.com/watch?v=4VMl530zAuY). Tidak perlu file MP4 atau kunci YouTube. Jika pemutar ditolak, poster menyediakan tombol **Tonton di YouTube**. Untuk mengizinkan pemutaran tertanam, pemilik video dapat memeriksa opsi penyematan di YouTube Studio dan batasan yang berlaku untuk videonya.
