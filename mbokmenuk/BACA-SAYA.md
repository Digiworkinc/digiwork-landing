# Website Ayam Goreng Mbok Menuk

## Mencoba di komputer
Buka terminal di folder ini, jalankan `python3 -m http.server`, lalu buka http://localhost:8000.
(Membuka index.html dengan klik dua kali tidak memuat menu, pakai `pratinjau.html` untuk itu.)

## Mengunggah
Tarik folder ini ke Netlify Drop (app.netlify.com/drop) atau impor ke Vercel.

## Mengganti data
- Menu dan harga: `data/menu.json`
- Cabang, menit antar, alamat, jam buka, peta, cerita, testimoni, GoFood/GrabFood: `data/info.json`.
  Isian kosong tampil sebagai [ISI].
  - petaEmbed: alamat `src` dari Google Maps > Bagikan > Sematkan peta
  - petaArah: tautan Google Maps biasa
  - testimoni: [{"nama":"...","bintang":5,"komentar":"..."}] (pakai ulasan asli)
- `pratinjau.html` adalah salinan satu file; tidak ikut berubah saat data diganti.
- Nomor WhatsApp juga tertulis di index.html.
