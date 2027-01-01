# ErMotion Studio

Editor animasi 2D untuk desain Photoshop, CorelDRAW, dan SVG. ErMotion bekerja lokal dan mencakup komposisi contoh Orbit yang bisa langsung diputar atau diedit.

## Buka aplikasi

- **Desktop Windows 10/11 x64** — klik dua kali `dist/ErMotion-Studio.exe`. Aplikasi portabel sudah membawa runtime sendiri. Home menampilkan proyek lokal dan menyediakan **New Project** serta **Import Project**.
- **Browser** — jalankan `npm ci` untuk memasang dependensi, lalu buka `index.html` di Chrome atau Edge. Untuk impor CDR, jalankan `npm start` (`node src/server/server.mjs`) dengan Node.js 22+, lalu buka [ErMotion Studio](http://127.0.0.1:4173).

Impor CDR di kedua versi memakai halaman pertama dan memproses salinan sementara melalui instalasi CorelDRAW di Windows. Pustaka desktop dan browser tersimpan di profil masing-masing. Pindahkan pekerjaan lewat berkas `.ermotion`.

Jalur SVG tersedia jika koneksi CorelDRAW gagal atau untuk memilih halaman lain. Di CorelDRAW, ekspor halaman yang diinginkan sebagai SVG dengan **teks sebagai kurva**, **bitmap tertanam**, dan atribut presentasi atau CSS internal. [Panduan SVG CorelDRAW](https://product.corel.com/help/CorelDRAW/Documentation-Windows/CorelDRAW-en/CorelDRAW-Scalable-Vector-Graphics-SVG.html)

## Home dan pustaka proyek

- **New Project** membuat komposisi dengan nama, resolusi, durasi, dan frame rate yang dipilih. Menu **Import Project** menambahkan proyek dari berkas `.ermotion` atau JSON berformat ErMotion. Dari editor atau **Asset Library**, impor PSD, CDR, dan SVG juga tersedia. Mengimpor desain mengisi komposisi kosong atau membuka proyek baru bila komposisi sudah berisi artwork.
- **Recent Projects** dan **All Projects** menyediakan pencarian nama, pengurutan, grid, dan daftar. Kartu proyek menampilkan thumbnail dari satu frame pratinjau, ukuran dokumen, durasi, dan waktu perubahan terakhir. Buka menu tiga titik untuk mengubah nama, menduplikat, mengekspor, atau memindahkan proyek ke **Trash**. Gunakan **Trash** untuk memulihkan proyek.
- **Templates** membuat proyek baru dari Orbit, Title Card, atau Vertical Intro. **Create with ErAi** membuka komposisi siap edit dan dialog ErAi Assistant. **Settings** menyimpan preferensi tampilan dan menyediakan pengaturan ErAi. **Render Queue** menampilkan riwayat dan hasil ekspor video pada sesi yang sedang berjalan.
- **Asset Library** menampilkan artwork vektor, raster, dan media dari proyek yang dipilih. **Lampirkan audio** menanam berkas audio ke proyek sehingga audio ikut terbawa ketika `.ermotion` dipindahkan. Kontrol **Putar** memutar pratinjau lampiran. Audio lampiran tersedia di pustaka dan format proyek. Ekspor MP4 dan WebM memakai jalur video editor yang sudah ada.

## Penyimpanan dan pemulihan

- Proyek disimpan otomatis setelah tiga detik tanpa pengeditan. **Ctrl+S** memicu penyimpanan lokal. **Home** di editor menunggu penyimpanan selesai sebelum pindah halaman. Aplikasi desktop juga melakukan ini saat jendela ditutup secara normal. Bila indikator menunjukkan **Save Failed**, detailnya tersedia di tooltip dan **Ctrl+S** dapat dipakai untuk mencoba lagi.
- Desktop memakai SQLite `projects.sqlite3` di direktori `userData` Electron. Dokumen, metadata, status Sampah, dan salinan pemulihan disimpan dengan transaksi SQLite dan WAL. Browser memakai IndexedDB pada origin dan profil yang dipakai untuk membuka ErMotion. Browser dan desktop masing-masing memigrasikan satu draf lama dari `localStorage` pada saat data lama tersedia.
- Perubahan yang menunggu autosave mendapat snapshot awal dan checkpoint berkala. Jika aplikasi terhenti, membuka proyek dari Home akan memulihkan checkpoint yang valid. Bila versi tersimpan rusak, ErMotion mencoba salinan sebelumnya. Impor proyek yang tidak valid ditolak tanpa membuat entri baru. Referensi aset yang hilang diberi pemberitahuan dan layer lain tetap dapat diedit.
- Berkas portabel `.ermotion` tetap memakai JSON versi 1. Dokumen membawa konfigurasi komposisi, artwork, urutan layer, keyframe, filter SVG, dan media tertanam. ErMotion juga menyimpan posisi playhead, pilihan layer, dan konfigurasi tampilan editor sebagai data opsional. Gunakan **Ekspor .ermotion** dari menu proyek atau **Ekspor → Proyek ErMotion** di editor. Pada desktop, ekspor menulis ke berkas sementara sebelum mengganti berkas tujuan.

## Impor Photoshop

Pilih **Impor** atau seret berkas `.psd` ke jendela ErMotion. Impor berjalan lokal dan tidak memerlukan Photoshop atau CorelDRAW. Gunakan PSD RGB untuk hasil warna yang paling mendekati dokumen asli.

Setiap layer yang memiliki piksel masuk sebagai layer raster tersendiri. Nama, urutan tumpukan, posisi, opasitas, dan status tampilnya dibawa dari PSD. Isi grup muncul sebagai layer terpisah di Timeline. Teks, shape, dan Smart Object memakai gambar yang tersimpan dalam PSD. Mask piksel dan clipping antarlayer gambar diterapkan pada piksel saat impor.

Efek Photoshop seperti Stroke, Drop Shadow, smart filter, dan adjustment layer dapat berbeda atau hilang. ErMotion menampilkan pemberitahuan jika mendeteksi komposit yang dukungannya terbatas. Simpan proyek `.ermotion` untuk membawa layer dan keyframe saat membuka kembali proyek, terutama bila draf melebihi kapasitas penyimpanan browser.

## Buat animasi

1. Saat mengimpor CDR atau SVG, pilih **Pertahankan grup** untuk unit desain yang sudah dikelompokkan, atau **Pisahkan objek di dalam grup** untuk mengendalikan elemen sendiri-sendiri.
2. Setelah impor, desain terbuka di editor. Buka tab **Auto Animate**, lalu klik gaya untuk memutar pratinjau komposisi. Gunakan **Terapkan** untuk menyimpan keyframe atau **Batal** untuk menutup pratinjau.
3. Pilih layer untuk mengatur posisi, skala, rotasi, opasitas, atau titik putar. Klik berlian di samping properti untuk membuat keyframe di posisi playhead.
4. Geser playhead ke waktu lain dan ubah nilainya. Pada properti yang sudah beranimasi, perubahan membuat atau memperbarui keyframe. Buka baris layer di **Timeline** untuk memindahkan keyframe.
5. Pilih keyframe awal segmen. Buka **Kurva easing**, lalu pilih preset percepatan atau seret handle Bézier.
6. Atur ukuran, durasi, dan frame rate lewat nama komposisi di bagian atas. Buka **Ekspor** untuk menyimpan proyek, PNG, atau video.

Tab **Auto Animate** menyediakan 250 gaya dan variasi dalam grid ikon dan nama. Gunakan pemilih kategori untuk menelusuri 50 pilihan pada masing-masing kategori Masuk, Keluar, Aksen, Spasial, dan Loop. Jika ada artwork di depan latar penuh, latar tersebut tetap diam.

Atur **Durasi per layer** dan **Jeda antar-layer** dalam detik. Jeda mengatur selisih waktu mulai tiap layer. Nilai 0 memulai semua layer bersamaan. Perubahan langsung memperbarui pratinjau gaya yang dipilih. Jika waktunya melebihi panjang komposisi, ErMotion menampilkan durasi dan jeda efektif. Gunakan tombol reset untuk kembali ke pengaturan bawaan gaya. Klik **Terapkan** untuk menyimpan keyframe, atau gunakan **Ctrl+Z** untuk mengurungkan gaya yang sudah diterapkan.

| Pintasan | Tindakan |
| --- | --- |
| Spasi, J / K / L | Putar atau jeda. J mundur, K menjeda, L maju. Tekan J atau L lagi untuk mempercepat. |
| ← / →, Shift+← / → | Geser satu frame atau sepuluh frame |
| ↑ / ↓, Home / End | Ke keyframe sebelumnya atau berikutnya, atau ke awal atau akhir komposisi |
| Alt+K, Delete | Tambah keyframe pada properti aktif, atau hapus keyframe terpilih atau layer aktif |
| Ctrl+D, F2 | Duplikat atau ubah nama layer aktif |
| Ctrl+Z, Ctrl+Shift+Z atau Ctrl+Y | Urungkan atau ulangi perubahan |
| Ctrl+S, Ctrl+I, Ctrl+M | Simpan proyek, impor, atau buka dialog ekspor |
| + / −, Shift+Z, F | Ubah zoom timeline, tampilkan seluruh timeline, atau sesuaikan pratinjau |
| F1 atau ? | Buka panduan pintasan di editor |

## Kompatibilitas

- ErMotion mengedit transformasi layer. Bentuk path, efek khusus CorelDRAW, dan hierarki grup bergantung pada hasil ekspor SVG. Gunakan bitmap tertanam untuk artwork raster. Untuk transparansi grup, filter, atau clipping, ErMotion mempertahankan grup sebagai satu layer.
- Ekspor MP4 memakai H.264 Baseline. Lebar atau tinggi yang ganjil dibulatkan ke piksel genap berikutnya agar sesuai dengan format video. Frame rate dan durasi mengikuti Timeline. WebM tersedia sebagai format ekspor terpisah.
- Aplikasi Windows memakai FFmpeg yang disertakan untuk menghasilkan H.264 Baseline. Jika browser mendukung H.264 Baseline, ErMotion memakai WebCodecs. Server lokal di luar Windows x64 dapat menggunakan FFmpeg dengan `libx264` dari PATH.
- Konversi CDR memakai instalasi CorelDRAW yang terdaftar di Windows melalui COM. Untuk versi CDR yang lebih baru dari CorelDRAW terpasang, ekspor SVG dari versi yang bisa membuka desain.

## Membuat ulang .exe

Di Windows x64 dengan Node.js, jalankan `npm ci` lalu `npm run build:win`. Hasil portabel ada di `dist/ErMotion-Studio.exe`.

Build Windows memakai executable FFmpeg dari `@ffmpeg-installer/win32-x64` di bawah GPLv3, dengan revisi FFmpeg `f22fcd4483`. [Paket FFmpeg untuk Windows](https://www.npmjs.com/package/@ffmpeg-installer/win32-x64), [Sumber FFmpeg](https://github.com/FFmpeg/FFmpeg/tree/f22fcd4483).

## Pemeliharaan dan validasi

| Berkas | Tanggung jawab |
| --- | --- |
| `src/renderer/dashboard.js`, `src/renderer/dashboard.css` | Navigasi Home, kartu proyek, tampilan daftar, template, pustaka aset, pengaturan, dan riwayat render |
| `src/shared/auto-animate.js`, `test/auto-animate.test.mjs` | Katalog 250 gaya, pengaturan durasi dan jeda, pengurutan layer, penggabungan keyframe, dan tes animasi komposisi |
| `src/renderer/studio-projects.js` | Siklus buka dan simpan editor, autosave, checkpoint, thumbnail, pemulihan, dan migrasi draf |
| `src/shared/project-model.js`, `src/shared/project-types.d.ts` | Validasi dokumen dan kontrak data penyimpanan |
| `src/main/project-store.mjs` | Pustaka desktop SQLite dan ekspor berkas atomik |
| `src/main/project-preload.cjs`, `src/main/desktop-main.mjs` | IPC khusus proyek melalui preload sandboxed dan dialog ekspor desktop |
| `src/renderer/project-library.js` | Implementasi IndexedDB serta pemilihan backend desktop atau browser |
| `index.html`, `src/renderer/studio.js`, `src/renderer/engine.js`, `src/server/studio-assets.mjs` | Integrasi tampilan, alur editor dan impor, kompatibilitas `.ermotion`, serta registrasi aset aplikasi |
| `src/server/server.mjs`, `src/server/corel-bridge.mjs`, `src/server/mp4-baseline.mjs`, `src/server/ai-agent.mjs` | Server lokal, jembatan impor CorelDRAW, encoder MP4 H.264 Baseline, dan agent AI |
| `assets/desktop-icon.ico` | Ikon aplikasi desktop Windows |
| `eslint.config.mjs`, `tsconfig.json`, `test/project-store.test.mjs` | Lint, pemeriksaan tipe modul penyimpanan dan IPC, serta tes persistensi dan pemulihan |
| `package.json`, `package-lock.json` | Skrip validasi dan daftar berkas yang disertakan dalam build Windows |

Jalankan `npm run lint`, `npm run typecheck`, dan `npm test` sebelum `npm run build:win`. Tes penyimpanan mencakup transaksi SQLite, restart, checkpoint, konflik versi, migrasi, dan ekspor atomik.

