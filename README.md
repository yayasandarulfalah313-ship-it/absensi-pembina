# 📋 Aplikasi Absensi Pembina

Aplikasi web sederhana untuk mencatat absensi harian pembina.  
Data disimpan di **localStorage** browser (offline-first).

## ✨ Fitur
- Login pembina (nama + jabatan)
- Absen masuk & pulang dengan timestamp otomatis
- Riwayat absensi per pembina
- Hitung durasi kerja otomatis
- Export data ke CSV
- Hapus data per tanggal / semua data
- Responsive (mobile-friendly)

## 🚀 Deploy ke GitHub Pages
1. Buat repository baru di GitHub, misal: `absensi-pembina`
2. Upload 4 file: `index.html`, `styles.css`, `script.js`, `README.md`
3. Buka **Settings → Pages**
4. Pilih branch `main` dan folder `/ (root)`
5. Klik **Save** → tunggu 1-2 menit
6. Akses di: `https://<username>.github.io/absensi-pembina/`

## 💾 Penyimpanan Data
Data disimpan di `localStorage` browser masing-masing pengguna.
- Key: `absensi_user` (data login)
- Key: `absensi_records` (data absensi)

> ⚠️ Jika ingin data tersinkron antar perangkat, integrasikan dengan **Firebase Firestore** atau **Google Sheets API**.

## 📄 Lisensi
MIT © 2026
