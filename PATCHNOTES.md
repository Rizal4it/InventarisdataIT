# Patch Notes - IT Inventory 101 Style Yogyakarta Malioboro

Penomoran versi: `MAJOR.MINOR.PATCH`

- **MAJOR**: perubahan besar pada arsitektur atau struktur data.
- **MINOR**: fitur baru atau revisi yang cukup besar.
- **PATCH**: perbaikan kecil.

Entri terbaru ada di bagian atas.

---

## v1.3.0 (29 November 2026)

`Code.gs` dan `Index.html` aplikasi inventory berubah. Aplikasi Generator Activation Key juga berubah (`Code.gs` dan `Index.html`), dan **keduanya harus diperbarui bersamaan**.

### Baru
- **Perpanjangan masa aktif bersifat menambah, bukan mengganti.** Kalau masa aktif masih berjalan, hari dari Activation Key ditambahkan di atas tanggal berakhir saat ini. Contoh: sisa 10 hari lalu memasukkan key +30 hari menjadi 40 hari. Kalau masa aktif sudah habis atau belum pernah aktif, hitungan dimulai dari saat key dimasukkan.
- **Activation Key kini membawa jumlah hari tambahan, bukan tanggal akhir.** Formatnya berubah dari `tanggal|tanda tangan` menjadi `hari|tanda tangan`. Key tetap terikat ke Request Token dan hanya bisa dipakai sekali.
- Portal Generator menampilkan "Tambahan: +30 hari" (bukan tanggal akhir), karena tanggal akhir baru ditentukan di aplikasi inventory. Pilihan masa berlaku di Generator diberi tanda plus dan diberi nama "Tambahan Masa Aktif".
- Teks di dialog aktivasi dijelaskan ulang: hari baru ditambahkan di atas masa aktif saat ini.
- Entri log aktivitas berbunyi "Lisensi ditambah N hari, aktif hingga ...".

### Dokumentasi
- `README.md` kini menjelaskan sistem aktivasi: cara memasang Generator, `MASTER_SECRET`, alur aktivasi dan perpanjangan, data di Script Properties, dan pemecahan masalah terkait aktivasi.

### Diperbaiki
- Tombol perisai (Aktivasi) tidak bisa dibuka lagi setelah aktivasi tanpa muat ulang halaman. Penyebabnya fungsi `openD` mengganti `id` judul dialog (v1.2.7), dan perbaikan pendukung pada v1.2.5 sampai v1.2.7.

### Catatan upgrade dari v1.2.7
1. Di project **inventory**: tempel `Code.gs` dan `Index.html` yang baru, lalu **Deploy > New version**.
2. Di project **Generator**: tempel `Code.gs` dan `Index.html` yang baru, lalu **Deploy > New version**.
3. Activation Key yang dibuat dengan Generator lama tidak berlaku lagi di inventory baru. Aplikasi akan menampilkan pesan agar Generator diperbarui.
4. Tidak perlu menjalankan `setup()` lagi.

### Yang sudah diuji
- Simulasi logika kunci dan tanggal dengan tiruan layanan Apps Script: aktivasi pertama +30 hari, aktivasi kedua menjadi 60 hari, setelah kedaluwarsa dihitung 30 hari dari sekarang, key yang dipakai dua kali ditolak, dan key format lama ditolak dengan pesan yang jelas.

### Yang belum teruji
- Belum dijalankan di Apps Script sungguhan. Alur yang perlu dicoba: masukkan key +30 hari, lalu klik perisai, ambil Request Token baru, buat key +30 hari lagi, masukkan, dan cek tanggalnya menjadi sekitar 60 hari.

---

## v1.2.7 (29 November 2026)

Hanya `Index.html` yang berubah. `Code.gs` tidak berubah.

### Diperbaiki
- **Tombol perisai (Aktivasi) gagal membuka dialog untuk kedua kalinya dengan pesan "Cannot set properties of null (setting 'textContent')".** Penyebabnya fungsi `openD` mengganti `id` judul dialog aktivasi (`actTitle`) menjadi `actDlg-t` setiap kali dialog dibuka. Setelah dialog terkunci muncul sekali saat aktivasi, judulnya tidak bisa ditemukan lagi, sehingga pembukaan berikutnya gagal. Setelah halaman dimuat ulang, dialog baru bisa dibuka sekali lagi. Sekarang `openD` hanya memberi `id` pada judul yang belum punya `id`. Selain itu, `showActivation` kini mencari judul dialog lewat elemen `h2` di dalam dialog, bukan lewat `id`, sehingga tidak bergantung lagi pada `id` tersebut.

### Catatan upgrade dari v1.2.6
1. Tempel `Index.html` yang baru. `Code.gs` tidak berubah.
2. Deploy **New version**.

### Yang belum teruji
- Belum dijalankan di Apps Script sungguhan. Alur yang perlu dicoba: reset aktivasi, masukkan Activation Key, pilih user, masuk, lalu klik tombol perisai tanpa muat ulang halaman, dan ulangi klik beberapa kali.

---

## v1.2.6 (29 November 2026)

Hanya `Index.html` yang berubah. `Code.gs` tidak berubah.

### Diperbaiki
- **Tombol perisai tidak bisa diklik setelah aktivasi tanpa muat ulang halaman.** Sisa status dialog aktivasi sekarang dibersihkan setiap kali pengguna berhasil masuk ke aplikasi, dan dialog selalu dibuka dari keadaan bersih saat tombol perisai diklik.
- Pencegah pembukaan ganda dialog sekarang hanya berlaku untuk dialog aktivasi yang terkunci. Klik tombol perisai tidak lagi bisa terblokir diam-diam.
- Kalau dialog aktivasi bermasalah, sekarang muncul pesan error di layar dan di Console browser, bukan tanpa reaksi.

### Catatan upgrade dari v1.2.5
1. Tempel `Index.html` yang baru. `Code.gs` tidak berubah.
2. Deploy **New version**.

### Yang belum teruji
- Perbaikan ini belum dijalankan di Apps Script sungguhan. Alur yang perlu dicoba: reset aktivasi, masukkan Activation Key, pilih user, masuk, lalu klik tombol perisai tanpa muat ulang halaman.

---

## v1.2.5 (29 November 2026)

Hanya `Index.html` yang berubah. `Code.gs` tidak berubah.

### Diperbaiki
- **Tombol perisai (Aktivasi) tidak membuka dialog setelah login.** Tombol ini sekarang memakai mekanisme klik yang sama dengan tombol lain di kanan atas (`data-a="lic"`), tidak lagi memakai `onclick` di dalam HTML.
- Dialog aktivasi tidak lagi dibuka dengan cara cadangan yang bisa membuatnya tidak terlihat. Kalau gagal dibuka, sekarang muncul pesan error, bukan diam saja.
- Request Token tidak lagi bisa tertimpa saat dialog aktivasi terpanggil berulang kali. Sebelumnya setiap pemanggilan membuat token baru di server, sehingga token yang tampil bisa berbeda dari yang tersimpan dan memunculkan pesan "Activation Key salah atau tidak cocok dengan Request Token".

### Catatan upgrade dari v1.2.4
1. Tempel `Index.html` yang baru. `Code.gs` tidak berubah.
2. Deploy **New version**.

### Yang belum teruji
- Perbaikan ini belum dijalankan di Apps Script sungguhan. Sintaks JavaScript sudah dicek, tetapi klik tombol perisai setelah aktivasi perlu dicoba langsung. Jika masih tidak merespon, buka Console browser (F12) lalu kirim pesan error merahnya.

---

## v1.2.4 (18 November 2026)

Hanya `Index.html` yang berubah.

### Diubah
- **Kolom password tampil sebagai 6 kotak.** Setiap digit menempati satu kotak, jadi langsung terlihat sudah berapa digit yang terisi. Berlaku di halaman login, Ganti password saya (tiga kolom), dan Tambah user.
- Tombol mata kini berada tepat di samping kotak, bukan menimpa kolom isian.
- Contoh format password awal (170895) pindah dari isi kolom ke teks labelnya.

### Cara kerjanya
- Setiap password tetap **satu kolom isian sungguhan** yang digambar sebagai 6 kotak, bukan enam kolom terpisah. Dengan begitu tempel (paste), pengisian otomatis dari pengelola password, dan pembaca layar tetap berfungsi, sesuai panduan web modern untuk kolom kode digit.
- Ukuran kotak menyesuaikan lebar layar dan ukuran teks sistem, sehingga tidak meluap di HP maupun saat teks diperbesar 200%.

### Catatan upgrade dari v1.2.3
1. Tempel `Index.html` yang baru. `Code.gs` tidak berubah.
2. Deploy **New version**.

### Yang sudah diuji
- Di Chromium dengan keyboard sungguhan: huruf disaring, maksimal 6 digit, tempel 9 digit terpotong menjadi 6, Enter pada 6 digit benar masuk, password salah memunculkan pesan, ganti password berhasil, serta tampilan di desktop, HP, mode gelap, dan teks 200% tanpa geser ke samping (12 pemeriksaan lolos).
- Rangkaian tes otomatis yang lebih besar dari versi sebelumnya (119 tes tampilan) tidak bisa kujalankan ulang karena lingkungan ujinya terhapus. Perubahan ini hanya menyentuh HTML dan CSS empat kolom, tanpa mengubah logika JavaScript.

---

## v1.2.3 (18 November 2026)

Putaran kedua pemeriksaan dengan panduan web modern (mode gelap, aksesibilitas, desain responsif, skala teks, navigasi, indikator memuat, animasi, performa, dan font cadangan). `Index.html` dan sedikit `Code.gs` berubah.

### Baru
- **Tema mengikuti sistem perangkat.** Tampilan awal mengikuti pengaturan terang atau gelap di perangkat dan ikut berubah saat pengaturan itu berubah. Tombol tema di kanan atas tetap ada sebagai pilihan manual. Memilih tema yang sama dengan sistem berarti kembali mengikuti sistem.
- **Ikut ukuran teks sistem operasi** (Chrome dan Edge terbaru). Semua ukuran huruf kini memakai `rem`, batas tampilan HP memakai `em`, dan tinggi layar memakai `dvh`.
- **Tautan "Lewati ke konten utama"** untuk pengguna keyboard. Fokus juga pindah ke judul halaman setiap kali berpindah menu.

### Diperbaiki
- **Kontras warna di bawah standar WCAG AA (4,5:1).** Teks label status (Aktif, Service, Rusak) di mode terang, tombol biru dan tombol hapus di mode gelap, serta sebagian teks abu-abu dibuat lebih gelap atau lebih terang sampai lolos.
- **Menu tidak bisa dijangkau keyboard.** Item menu sebelumnya tautan tanpa alamat. Sekarang tautan sungguhan di dalam daftar, bernama "Menu utama", dan halaman aktif ditandai `aria-current="page"`.
- **Halaman meluap ke samping saat teks diperbesar** (150% sampai 200%) di HP. Baris tombol dan judul kartu sekarang turun baris, dan nama aplikasi di bar atas dipotong dengan elipsis.
- Urutan judul (heading) dirapikan dari h1 langsung ke h3 menjadi h1 ke h2. Halaman login kini berupa `<main>`.
- Animasi tidak lagi dimatikan total saat pengguna memilih gerakan berkurang. Animasi hiasan dihentikan, sedangkan garis indikator memuat dilambatkan menjadi 3 detik agar tetap terlihat berjalan.
- Garis indikator memuat dan pesan "Mengunggah" kini memakai peran yang tepat untuk pembaca layar (`progressbar` dan `status`).
- Indikator fokus keyboard kini berwarna penuh sehingga kontrasnya cukup.

### Diubah
- Google Fonts dimuat tanpa memblokir tampilan awal, dengan ukuran font cadangan yang disetarakan agar teks tidak bergeser saat font tiba.
- Pencarian menunggu 150 milidetik setelah berhenti mengetik sebelum menyaring.
- Tombol berukuran minimal, bukan ukuran tetap, sehingga bisa membesar bersama teks.
- Gambar logo diberi ukuran bawaan agar tata letak stabil.

### Catatan upgrade dari v1.2.2
1. Tempel `Code.gs` **dan** `Index.html` yang baru. `Code.gs` berubah sedikit: menambahkan meta tag tema dan skala teks, karena Apps Script mengabaikan meta tag yang ditulis langsung di file HTML.
2. Tidak perlu menjalankan `setup()`.
3. Deploy **New version**.

### Yang sudah diuji
- 119 tes tampilan, 10 tes tema sistem, dan 70 tes backend (simulasi), semuanya lolos.
- Di Chromium: tema gelap dan terang mengikuti sistem, tombol tema kembali ke sistem saat dipilih sama, fokus keyboard terlihat, animasi sesuai pengaturan gerakan, dan 24 kombinasi halaman dan ukuran teks (100%, 150%, 200%) tanpa geser ke samping.

### Belum bisa diuji di sini
- Apakah Apps Script meneruskan pengaturan terang atau gelap perangkat ke dalam bingkai aplikasi. Jika tidak, tampilan awal terang dan tombol tema tetap berfungsi.
- Pengaturan ukuran teks sistem operasi sungguhan (diuji dengan meniru perubahan ukuran akar) dan pembaca layar sungguhan.

---

## v1.2.2 (18 November 2026)

Pemeriksaan tampilan terhadap enam panduan web modern (form, dialog, notifikasi, tombol mode gelap, adaptasi perangkat, dan tabel responsif). Hanya `Index.html` yang berubah.

### Diperbaiki
- **Dialog menutupi halaman login saat sesi habis.** Sekarang semua dialog ikut ditutup ketika sesi berakhir.
- **Pesan error tidak terlihat.** Pesan seperti file lebih dari 8 MB, password lama salah, atau nama user kembar tampil sebagai toast di belakang dialog. Sekarang pesannya tampil di dalam dialog, kolom bermasalah ditandai (`aria-invalid`), dan fokus pindah ke kolom itu.
- **Tombol Simpan dan Batal terdorong keluar layar di HP** pada form yang panjang. Footer dialog sekarang menempel di bawah.

### Diubah
- **Form:** `autocomplete` pada password tidak lagi dimatikan (memakai `current-password` dan `new-password`, nama pengguna memakai `username`). Kolom pencarian punya label dan dibungkus `<search>`. Kolom wajib diberi tanda `*`. Pesan validasi browser berbahasa Indonesia. Koreksi otomatis dan huruf kapital otomatis dimatikan pada kolom ID, IP, MAC, dan email. Tombol ikon mata memakai `aria-pressed`.
- **Dialog:** klik di luar dialog menutupnya (`closedby="any"` dengan cadangan untuk browser yang belum mendukung). Setiap dialog punya nama untuk pembaca layar.
- **Notifikasi (toast):** tampil di lapisan atas (popover manual) sehingga tidak tertutup dialog, diumumkan ke pembaca layar, punya tombol tutup, berhenti menghitung mundur saat difokus, dan pesan error menetap sampai ditutup. Pesan biasa hilang setelah 4,5 detik (sebelumnya 2,2 detik).
- **Mode gelap:** tema diterapkan sebelum halaman tampil sehingga tidak berkedip, tersinkron antar tab, dan label tombol menyebut aksinya. Tampilan awal tetap terang sesuai permintaanmu.
- **Tabel:** berpindah ke tampilan kartu berdasarkan lebar tempatnya, bukan lebar layar (misalnya pada layar menengah dengan sidebar). Area tabel bisa digulir dengan keyboard dan header kolom diberi `scope`.
- **Perangkat sentuh:** tombol dan kolom isian minimal 44 px. `scroll-padding` mencegah kolom yang difokus tertutup bar atas atau tombol mengambang. Ikon dekoratif disembunyikan dari pembaca layar. Judul dan paragraf memakai pembungkusan teks yang lebih rapi.
- Koneksi ke Google Fonts dibuka lebih awal (`preconnect`).

### Catatan upgrade dari v1.2.1
1. Tempel `Index.html` yang baru. `Code.gs` tidak berubah.
2. Deploy **New version**.

### Yang sudah diuji
- 107 tes tampilan dan 70 tes backend (simulasi), semuanya lolos.
- Di Chromium: toast tampil di atas dialog modal, klik di luar dialog menutupnya, tombol tutup toast berfungsi, dan tabel berpindah ke kartu pada lebar wadah di bawah 720 px (layar 1000 px dan 390 px).

### Belum bisa diuji di sini
- Pengumuman toast oleh pembaca layar sungguhan (NVDA, VoiceOver) dan perilaku di dalam Apps Script.

---

## v1.2.1 (18 November 2026)

Perbaikan hasil pemeriksaan ulang (kode diuji dengan simulasi Apps Script dan dirender di browser).

### Diperbaiki
- **Sheet penuh di 1000 baris.** Sheet baru hanya punya 1000 baris, sehingga setelah sekitar 1000 aktivitas sheet `Log` gagal ditulis dan membuat login dan simpan data ikut error. Sekarang baris ditambah otomatis saat sheet penuh (berlaku juga untuk sheet data).
- **Tombol hapus terpotong di desktop.** Pada layar laptop (sekitar 1366 px) tabel Hardware terlalu lebar sehingga tombol hapus tersembunyi dan harus digeser ke samping. Kolom teks sekarang boleh turun baris dan kolom aksi selalu terlihat penuh.
- Keterangan "Sistem ini dibuat oleh Haffian - IT Training" tampil dua kali di desktop (sidebar dan Beranda). Sekarang di desktop hanya di sidebar, sedangkan di HP tetap di Beranda.

### Catatan upgrade dari v1.2.0
1. Tempel `Code.gs` dan `Index.html` yang baru.
2. Tidak perlu menjalankan `setup()`.
3. Deploy **New version**.

### Yang sudah diuji
- Backend (simulasi): login, kunci akun, bootstrap dan muat bertahap, simpan, edit, hapus, ID per menu, menu custom, user dan reset password, upload dan baca dokumen, serta pembatasan akses file di luar folder.
- Tampilan (simulasi browser): alur login, simpan dan hapus tampil seketika, pembatalan saat server gagal, ganti password, mode gelap, upload, dan input berbahaya (XSS).
- Render di Chromium: tata letak desktop 1366 px dan HP 390 px (tanpa geser ke samping).

### Belum bisa diuji di sini
- Perilaku layanan Google sungguhan: izin Drive, tombol Unduh di dalam Apps Script, pratinjau PDF (pdf.js dari internet), dan kecepatan sebenarnya.

---

## v1.2.0 (18 November 2026)

Fokus: mempercepat aplikasi. Waktu sebelum dan sesudah belum diukur, jadi cek lewat menu **Executions** di Apps Script setelah upgrade.

### Diubah
- **Simpan dan hapus data tampil seketika.** Perubahan langsung muncul di layar, server menyimpan di belakang layar. Jika penyimpanan gagal, muncul pesan dan data dikembalikan dari Sheets.
- **Hanya modul yang berubah yang dimuat ulang** setelah simpan atau hapus, bukan semua sheet.
- **Login lebih ringan.** Data awal dikirim bersama respons login (sebelumnya dua perjalanan ke server). Yang dimuat dulu hanya Hardware (untuk Beranda) dan jumlah data tiap modul. Modul lain menyusul di latar belakang, dan membuka modul yang belum selesai dimuat akan memprioritaskannya. Pencarian di Beranda menampilkan catatan jika sebagian data masih dimuat.
- **Cache di server.** Daftar user (5 menit) dan daftar menu (10 menit) tidak lagi dibaca dari sheet di setiap panggilan. Cache dibersihkan otomatis saat ada perubahan lewat aplikasi.
- Cek sesi tidak lagi menulis ke cache di setiap panggilan. Sesi sekarang berlaku tepat 6 jam sejak login (sebelumnya diperpanjang setiap aktivitas).
- Link dokumen hanya diperiksa ke Drive jika baru atau berubah, jadi menyimpan baris yang sudah punya dokumen lebih cepat.
- Tambah user, reset password, buat menu, dan hapus menu tidak lagi memicu muat ulang seluruh data.
- Log aktivitas di layar diperbarui langsung setelah aksi, tanpa menunggu server.

### Baru
- Fungsi server `getModules` untuk memuat modul tertentu saja. Tombol refresh tetap memuat ulang semuanya lewat `bootstrap`.

### Tidak diubah
- Jumlah putaran hash password tetap 500 supaya keamanan login tidak turun.

### Catatan upgrade dari v1.1.0
1. Tempel `Code.gs` dan `Index.html` yang baru.
2. Tidak perlu menjalankan `setup()`.
3. Deploy **New version**.

### Catatan
- Perubahan manual langsung di sheet `Users` atau `Menus` bisa butuh sampai 5 sampai 10 menit untuk terbaca karena cache.
- Menjalankan `bootstrap` langsung dari editor Apps Script selalu menghasilkan error `SESI_HABIS` karena fungsi itu butuh token login. Itu bukan bug. Lihat kecepatan sebenarnya di menu **Executions** saat aplikasi dipakai.

---

## v1.1.0 (18 November 2026)

### Baru
- Upload dokumen sungguhan untuk modul Kartu Lift dan VHP PMS. File PDF atau foto (maksimal 8 MB) disimpan di folder Google Drive, bukan hanya nama filenya.
- Pratinjau dokumen asli: foto tampil langsung, PDF dirender per halaman (20 halaman pertama), dilengkapi tombol **Unduh**.
- Kolom link Drive otomatis muncul di sebelah kolom dokumen pada sheet.
- File lama masuk tempat sampah Drive saat dokumen diganti atau datanya dihapus.
- Logo 101 Style Hotel Yogyakarta Malioboro dipakai pada halaman login dan sidebar.

### Diubah
- Format `_id` di spreadsheet sekarang rapi per menu: `HW-001`, `IP-001`, `KL-001`, `EM-001`, `VHP-001`. Menu custom memakai singkatan nama menu. Nomor tidak dipakai ulang walau baris dihapus.
- Menu user (nama, mode terang atau gelap, ganti password, keluar) di desktop dipindah dari sidebar ke pojok kanan atas, sama seperti tampilan HP.
- Nama tempat diganti dari "101 Style Malioboro" menjadi "101 Style Yogyakarta Malioboro" di judul tab, sidebar, dan judul web app.
- Pencarian tidak lagi ikut mencocokkan `_id` dan link Drive.

### Diperbaiki
- Ikon mata muncul dua kali pada kolom password. Ikon bawaan browser (Edge dan Safari) sekarang disembunyikan sehingga tinggal satu.
- Teks "Ini simulasi pembukaan dokumen fisik" pada pratinjau dokumen dihapus karena fitur sudah sungguhan.

### Catatan upgrade dari v1.0.0
1. Tempel `Code.gs` dan `Index.html` yang baru.
2. Jalankan `setup()` sekali lagi dan setujui izin akses Google Drive. Langkah ini juga menambah kolom link dan mengganti `_id` acak menjadi format baru.
3. Deploy **New version**.

### Yang perlu diuji setelah upgrade
- Tombol **Unduh** pada pratinjau (bergantung izin download di Apps Script).
- Pratinjau PDF (memakai pdf.js dari internet, ada pesan cadangan jika gagal).
- Baris demo "Form_HCM.pdf" dan "IT_Request_1907.pdf" hanya punya nama file tanpa file di Drive. Unggah ulang lewat Edit.

---

## v1.0.0 (18 November 2026)

Konversi dari prototipe tampilan menjadi aplikasi sungguhan di Google Apps Script dan Google Sheets.

### Baru
- Backend `Code.gs`: data tersimpan di Google Sheets dan dibaca semua staf secara bersamaan, tidak hilang saat halaman di-refresh.
- Tampilan `Index.html` yang terhubung ke backend lewat `google.script.run`.
- Tombol refresh kini benar-benar memuat ulang data dari Google Sheets.
- Fungsi `setup()` yang membuat semua sheet, header, akun awal, dan data contoh (`SEED_DEMO`).
- Baris yang diketik manual di Sheets otomatis terbaca dan diberi `_id`.
- Sheet `Log` mencatat aktivitas (login, input, update, hapus, perubahan user). Aplikasi menampilkan 100 entri terakhir.
- Menu custom tersimpan di sheet `Menus` dan setiap menu punya sheet datanya sendiri.

### Keamanan
- Password disimpan sebagai hash dengan salt (SHA-256 berulang), bukan teks asli. Sheet `Users` disembunyikan.
- Sesi login 6 jam. Salah password 5 kali mengunci akun 15 menit.
- Penulisan data memakai kunci (LockService) agar tidak bentrok saat dua orang menyimpan bersamaan.
- Hapus menu custom hanya bisa dilakukan IT Coordinator, dan menu yang dihapus diarsipkan tersembunyi, bukan dihapus permanen.

### Fitur dari tahap desain (ikut terbawa)
- Login lewat dropdown nama, lalu password 6 digit angka dengan ikon lihat password.
- Manajemen user untuk IT Coordinator: tambah user dan reset password (password sementara acak yang tetap terlihat di daftar sampai user menggantinya). Akun tidak bisa dihapus.
- Setiap akun bisa mengganti password sendiri (password lama, baru, ulangi).
- Mode terang dan gelap (default terang), tombol refresh, pencarian global di Beranda, dan filter status.
- Tampilan HP: kartu data, tab menu yang menempel di atas, tombol tambah mengambang, form muncul dari bawah layar.
- Tampilan desktop: sidebar dan tabel lebar dengan warna berbeda untuk tiap modul.
- Keterangan "Sistem ini dibuat oleh Haffian - IT Training" di halaman login, sidebar, dan Beranda.

---

## Template entri berikutnya

```
## vX.Y.Z (tanggal)

### Baru
- ...

### Diubah
- ...

### Diperbaiki
- ...

### Catatan upgrade
- Langkah yang perlu dijalankan (misalnya setup() atau Deploy New version).
```