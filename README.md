# IT Inventory - 101 Style Yogyakarta Malioboro

Dashboard inventaris IT untuk 101 Style Hotel Yogyakarta Malioboro. Berjalan sebagai web app **Google Apps Script** dengan data tersimpan di **Google Sheets** dan dokumen tersimpan di **Google Drive**.

Sistem ini dibuat oleh **Haffian - IT Training**.

Versi saat ini: **1.3.0** (lihat `PATCHNOTES.md` untuk riwayat perubahan).

---

## Fitur

- Login dengan memilih nama dari dropdown, lalu memasukkan password 6 digit angka pada kolom yang tampil sebagai 6 kotak, sehingga mudah dilihat apakah angkanya sudah lengkap.
- Lima modul bawaan: **Hardware**, **Addressing**, **Kartu Lift**, **Akun Email**, **VHP PMS**.
- Menu custom: pengguna bisa membuat modul baru dengan kolom sesuai kebutuhan.
- Tambah, edit, hapus data, pencarian, dan filter status.
- Pencarian global di Beranda yang mencari ke semua modul sekaligus.
- Upload dokumen (PDF atau foto) ke Google Drive, lengkap dengan pratinjau dan tombol unduh.
- Manajemen user untuk IT Coordinator: tambah user dan reset password.
- Setiap akun bisa mengganti password sendiri.
- Log aktivitas, tombol refresh, dan tema yang mengikuti pengaturan terang atau gelap di perangkat (bisa diubah manual lewat tombol di kanan atas).
- Tampilan responsif: kartu dan tombol mengambang di HP, tabel di desktop.
- Sistem aktivasi berbatas waktu: aplikasi hanya bisa dipakai selama masa aktif berlaku, dan masa aktif diperpanjang lewat Activation Key dari aplikasi Generator terpisah (lihat bagian Aktivasi dan perpanjangan).

## Isi proyek

| File | Fungsi |
|---|---|
| `Code.gs` | Backend: login, aktivasi, baca dan tulis Sheets, upload dan baca file Drive |
| `Index.html` | Tampilan dashboard (HTML, CSS, JavaScript dalam satu file) |
| `PATCHNOTES.md` | Riwayat perubahan per versi |

Aplikasi aktivasi punya project Apps Script sendiri, terpisah dari project ini:

| File (project Generator) | Fungsi |
|---|---|
| `Code.gs` | Membuat Activation Key dari Request Token |
| `Index.html` | Halaman Generator Activation Key |

## Struktur Google Sheets

Semua sheet dibuat otomatis oleh fungsi `setup()`.

| Sheet | Isi |
|---|---|
| Hardware, Addressing, Kartu Lift, Akun Email, VHP PMS | Data tiap modul |
| Menus | Daftar menu custom (nama, kolom, warna, prefix ID) |
| Log | Riwayat aktivitas |
| Users | Akun dan hash password (sheet ini disembunyikan) |
| (arsip) ... | Menu custom yang sudah dihapus, disimpan tersembunyi |

Aturan kolom di sheet modul:

- Kolom A adalah `_id` dengan format `PREFIX-NOMOR`, misalnya `HW-001`. Prefix bawaan: HW (Hardware), IP (Addressing), KL (Kartu Lift), EM (Akun Email), VHP (VHP PMS). Menu custom memakai singkatan namanya.
- Jangan ubah kolom `_id` secara manual.
- Field dokumen punya satu kolom tambahan di sebelahnya berisi link Drive.
- Baris yang diketik langsung di Sheets otomatis diberi `_id` saat aplikasi dibuka atau di-refresh.

## Cara memasang

1. Buka Google Sheets yang akan dipakai sebagai database. Kalau masih berformat `.xlsx`, ubah dulu lewat File > Save as Google Sheets.
2. Buka **Extensions > Apps Script**.
3. Hapus isi `Code.gs` bawaan, lalu tempel isi file `Code.gs` dari proyek ini.
4. Klik tanda **+** di samping Files, pilih **HTML**, beri nama persis `Index`, lalu tempel isi `Index.html`.
5. Buka **Project Settings > Script Properties**, tambahkan properti `MASTER_SECRET` dengan nilai rahasia buatanmu sendiri (teks acak yang panjang). Catat nilainya, karena project Generator harus memakai nilai yang sama persis.
6. Pilih fungsi `setup` di menu atas, klik **Run**, lalu setujui izin akses (Sheets dan Drive).
7. Klik **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone** (atau akses organisasi kalau semua staf punya akun Google di organisasi yang sama)
8. Buka URL yang berakhiran `/exec`.
9. Pada pemakaian pertama aplikasi belum aktif, jadi dialog aktivasi langsung tampil. Lanjutkan ke bagian **Aktivasi dan perpanjangan** di bawah.

### Memasang Generator Activation Key

Dikerjakan sekali di project Apps Script yang terpisah (boleh dibuat dari Google Sheets kosong atau lewat script.google.com).

1. Buat project Apps Script baru. Tempel isi `Code.gs` dari folder Generator.
2. Klik tanda **+** di samping Files, pilih **HTML**, beri nama persis `Index`, lalu tempel isi `Index.html` dari folder Generator.
3. Buka **Project Settings > Script Properties**, tambahkan `MASTER_SECRET` dengan nilai **yang sama persis** dengan project inventory.
4. Klik **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: sebaiknya **Only myself**, karena siapa pun yang bisa membuka Generator dan memegang Request Token bisa membuat Activation Key.

## Cara memperbarui

1. Tempel kode terbaru ke `Code.gs` dan `Index.html`.
2. Jalankan `setup` lagi jika `PATCHNOTES.md` menyebutkannya (aman dijalankan berulang kali).
3. Klik **Deploy > Manage deployments**, ikon pensil, pilih **New version**, lalu **Deploy**.

Tanpa langkah New version, perubahan kode tidak akan tampil di URL web app.

Jika `PATCHNOTES.md` menyebutkan Generator ikut berubah, perbarui project Generator dengan cara yang sama (tempel kode terbaru, lalu New version). Format Activation Key berubah pada v1.3.0, jadi aplikasi inventory dan Generator harus diperbarui bersamaan.

## Akun awal

| Nama | Jabatan | Password awal |
|---|---|---|
| Haffian | IT Training | 111111 |
| Norma Kumala | IT Coordinator | 222222 |
| Fajar | IT Auditor | 333333 |

Segera ganti password lewat tombol kunci di pojok kanan atas setelah login pertama. Password yang disarankan adalah 6 digit tanggal lahir.

## Hak akses

| Aksi | Semua user | IT Coordinator |
|---|---|---|
| Lihat, tambah, edit, hapus data | Ya | Ya |
| Buat menu custom | Ya | Ya |
| Ganti password sendiri | Ya | Ya |
| Tambah user | Tidak | Ya |
| Reset password user lain | Tidak | Ya (sistem membuat password sementara acak) |
| Hapus menu custom | Tidak | Ya |
| Hapus akun user | Tidak | Tidak (memang tidak tersedia) |

Password sementara hasil reset tampil di daftar Manajemen user sampai user yang bersangkutan menggantinya sendiri.

## Pengaturan di Code.gs

| Konstanta | Fungsi |
|---|---|
| `SEED_DEMO` | `true` mengisi data contoh saat `setup()`. Ubah ke `false` jika tidak diperlukan |
| `SESSION_TTL` | Lama sesi login (bawaan 6 jam) |
| `MAX_FAIL`, `LOCK_SEC` | Batas salah password (5 kali) dan lama penguncian (15 menit) |
| `MAX_FILE` | Batas ukuran dokumen (bawaan 8 MB) |
| `CLIENT_ID` | Identitas unik aplikasi ini di dalam Request Token (bawaan `101-STYLE-MLBR`). Jangan diubah setelah aktivasi berjalan, karena Activation Key terikat ke nilai ini |

## Aktivasi dan perpanjangan

Aplikasi ini hanya bisa dipakai selama masa aktif berlaku. Masa aktif diperpanjang dengan **Activation Key** yang dibuat di aplikasi **Generator Activation Key** (project Apps Script terpisah). Aplikasi inventory tidak bisa membuat key sendiri.

### Cara kerja singkat

1. Aplikasi inventory membuat **Request Token** (berisi `CLIENT_ID`, kode acak sekali pakai, dan tanda tangan).
2. Generator memeriksa tanda tangan itu dengan `MASTER_SECRET`, lalu membuat **Activation Key** untuk jumlah hari yang dipilih.
3. Aplikasi inventory memeriksa Activation Key, lalu menambahkan hari tersebut ke masa aktifnya.

### Aktivasi pertama atau saat masa aktif habis

1. Buka aplikasi. Dialog **Aktivasi Sistem** tampil otomatis, dan tombol tutupnya disembunyikan.
2. Klik **Salin** di kolom **Request Token**.
3. Buka Generator, tempel Request Token, pilih tambahan hari (30, 90, 180, atau 365), lalu klik **Generate Activation Key** dan salin hasilnya.
4. Kembali ke aplikasi inventory, tempel Activation Key, lalu klik **Aktifkan Sistem**.
5. Pilih user dan masuk seperti biasa.

### Memperpanjang saat masih aktif

1. Setelah login, klik **tombol perisai** di kanan atas. Dialog menampilkan tanggal berakhir saat ini.
2. Ulangi langkah 2 sampai 4 di atas.

Hari baru **ditambahkan di atas sisa masa aktif**, tidak mengganti. Contoh: sisa 10 hari lalu memasukkan key +30 hari menjadi 40 hari. Jika masa aktif sudah habis atau belum pernah aktif, hitungan dimulai dari saat key dimasukkan.

### Aturan penting

- Activation Key terikat ke Request Token yang **sedang tampil** dan hanya bisa dipakai **sekali**. Membuka dialog aktivasi lagi (atau klik tombol perisai lagi) membuat Request Token baru, jadi key yang dibuat dari token lama tidak berlaku. Selesaikan satu putaran salin dan tempel tanpa menutup dialog.
- `MASTER_SECRET` di project inventory dan project Generator harus sama persis. Jika berbeda, Generator menolak Request Token.
- Key dari Generator versi lama (berformat tanggal) tidak diterima oleh versi 1.3.0 ke atas. Perbarui keduanya bersamaan.
- Saat masa aktif habis, data di Google Sheets dan Drive tidak dihapus. Aplikasi hanya meminta aktivasi lagi sebelum bisa dipakai.

### Data yang disimpan di Script Properties (project inventory)

| Properti | Isi |
|---|---|
| `MASTER_SECRET` | Kunci rahasia untuk memeriksa dan menandatangani token. Harus diisi sebelum aplikasi dipakai |
| `LIC_EXPIRY` | Tanggal dan jam berakhir masa aktif (angka milidetik). Jangan diubah manual kecuali ingin mengatur ulang |
| `PENDING_NONCE` | Kode acak dari Request Token terakhir. Dihapus otomatis setelah key berhasil dipakai |

Untuk mengatur ulang aktivasi (misalnya saat uji coba), hapus properti `LIC_EXPIRY`. Aplikasi akan meminta aktivasi lagi pada pemuatan berikutnya.

## Keamanan dan batasan

- Jaga kerahasiaan `MASTER_SECRET` dan batasi akses ke project Generator. Siapa pun yang memegang `MASTER_SECRET` atau bisa memakai Generator bisa membuat Activation Key sendiri.
- Password disimpan sebagai hash dengan salt, bukan teks asli. Meski begitu, password 6 digit angka tetap mudah ditebak jika sheet `Users` bocor. Batasi siapa yang menjadi editor Google Sheets ini.
- Password pada modul **Akun Email** tersimpan sebagai teks biasa karena harus bisa ditampilkan kembali.
- Mereset password user tidak langsung mengeluarkan sesi yang sedang aktif milik user itu. Sesi berakhir sendiri paling lama 6 jam sejak login.
- Dokumen di Drive bersifat privat dan hanya bisa dibuka lewat aplikasi oleh user yang sudah login.
- Saat login hanya data Hardware dan jumlah data tiap modul yang dimuat dulu, modul lain menyusul di latar belakang. Menyimpan dan menghapus data tampil seketika, lalu server menyimpan di belakang layar.
- Daftar user (5 menit) dan daftar menu (10 menit) disimpan di cache server. Perubahan lewat aplikasi langsung berlaku, tetapi perubahan manual di sheet `Users` atau `Menus` bisa butuh beberapa menit untuk terbaca.
- Sesi login berlaku tepat 6 jam sejak login, tanpa diperpanjang otomatis.
- Untuk mengecek kecepatan sebenarnya, buka Apps Script lalu menu **Executions**. Jangan menjalankan `bootstrap` atau fungsi API lain langsung dari editor, karena fungsi itu butuh token login dan akan menampilkan error `SESI_HABIS`.
- Pratinjau PDF memakai pustaka pdf.js dari internet. Jika gagal tampil, gunakan tombol Unduh.
- Tema mengikuti pengaturan sistem perangkat. Karena aplikasi berjalan di dalam bingkai Apps Script, pengaturan sistem bisa tidak terdeteksi di beberapa browser. Jika itu terjadi, pakai tombol tema di kanan atas. Pilihan manual disimpan di browser dan bisa tidak tersimpan di beberapa browser.
- Ukuran teks mengikuti pengaturan teks sistem operasi hanya di browser yang mendukung (Chrome dan Edge terbaru). Di browser lain, tampilan tetap bisa diperbesar dengan zoom.

## Pemecahan masalah

| Masalah | Solusi |
|---|---|
| "Sheet ... belum ada" | Jalankan `setup()` terlebih dahulu |
| Perubahan kode tidak muncul | Deploy **New version**, bukan hanya menyimpan kode |
| Daftar nama di login tidak muncul | Cek koneksi, pastikan `setup()` sudah dijalankan, lalu muat ulang halaman |
| "Sesi berakhir" | Login kembali (sesi berlaku 6 jam) |
| Akun terkunci | Tunggu 15 menit, lalu coba lagi |
| "MASTER_SECRET belum diatur" | Tambahkan `MASTER_SECRET` di Project Settings > Script Properties, lalu muat ulang |
| "Request Token palsu atau MASTER_SECRET tidak cocok!" (di Generator) | Pastikan `MASTER_SECRET` di Generator sama persis dengan di aplikasi inventory |
| "Activation Key salah atau tidak cocok dengan Request Token" | Request Token berubah setiap dialog dibuka. Ambil token yang sedang tampil, buat key dari token itu, lalu tempel tanpa menutup dialog |
| "Format Activation Key tidak valid. Pastikan Portal Generator sudah versi terbaru." | Perbarui Generator ke versi yang sama dengan aplikasi inventory |
| "Tidak ada permintaan aktivasi yang tertunda" | Muat ulang halaman atau klik tombol perisai lagi untuk membuat Request Token baru |
| Upload gagal | Pastikan file PDF atau foto (JPG, PNG, GIF, WEBP) dan tidak lebih dari 8 MB |
| Muncul permintaan izin baru | Setujui izin akses Drive, lalu deploy New version |

---

Dibuat oleh Haffian - IT Training.