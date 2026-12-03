# IT Inventory - 101 Style Yogyakarta Malioboro

Dashboard inventaris IT untuk 101 Style Hotel Yogyakarta Malioboro. Berjalan sebagai web app **Google Apps Script** dengan data tersimpan di **Google Sheets** dan dokumen tersimpan di **Google Drive**.

## Diagram Arsitektur

```mermaid
flowchart LR
    subgraph Client["Browser Pengguna"]
        UI["Index.html<br/>(HTML + CSS + JS)"]
        PDF["pdf.js<br/>(preview PDF)"]
        LS["localStorage<br/>(tema)"]
    end

    subgraph GAS["Google Apps Script"]
        WEB["Web App /exec"]
        CODE["Code.gs<br/>(API backend)"]
        CACHE["CacheService<br/>(users 5m, mods 10m,<br/>sesi 6 jam, lock 15m)"]
        LIC["Lisensi<br/>(checkLicense_)"]
        PROP["Script Properties<br/>MASTER_SECRET<br/>LIC_EXPIRY<br/>DOC_FOLDER<br/>PENDING_NONCE"]
    end

    subgraph Google["Google Workspace"]
        SHEETS[("Google Sheets<br/>Hardware, Addressing,<br/>Kartu Lift, Akun Email,<br/>VHP PMS, Menus, Log, Users")]
        DRIVE[("Google Drive<br/>folder dokumen<br/>(DOC_FOLDER)")]
    end

    subgraph Aktivasi["Activation App / Portal"]
        ACT["Portal Generator<br/>(pihak IT Training)<br/>input Request Token<br/>→ hasil Activation Key"]
    end

    UI -->|"google.script.run<br/>(JSON)"| WEB
    WEB --> CODE
    CODE --> LIC
    LIC --> PROP
    CODE --> CACHE
    CODE -->|"SpreadsheetApp"| SHEETS
    CODE -->|"DriveApp"| DRIVE
    PROP -->|"MASTER_SECRET<br/>(HMAC-SHA256)"| LIC
    ACT -.->|"Activation Key<br/>(disalin manual)"| UI
    UI --> PDF
    UI --> LS
```
Versi saat ini: **1.2.7** (lihat `PATCHNOTES.md` untuk riwayat perubahan).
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

## Isi proyek

| File / Folder | Fungsi |
|---|---|
| `Inventory IT app/Code.gs` | Backend Google Apps Script: login & sesi, lisensi/aktivasi, baca-tulis Google Sheets, upload/baca file Google Drive, manajemen user & menu custom, log aktivitas |
| `Inventory IT app/Index.html` | Tampilan dashboard dalam satu file (HTML, CSS, JavaScript): login, modul, pencarian, dialog form, preview PDF via pdf.js, tema terang/gelap |
| `Activation App/` | Portal generator **Activation Key** (dipakai pihak IT Training): menerima Request Token dari aplikasi, lalu menghasilkan Activation Key berisi jumlah hari tambahan |
| `PATCHNOTES.md` | Riwayat perubahan per versi (changelog) |
| `README.md` | Dokumentasi utama: fitur, cara pasang, hak akses, keamanan, pemecahan masalah |

## Struktur Google Sheets

```mermaid
erDiagram
    USERS {
        string Nama PK
        string Jabatan
        int Admin "0/1"
        string Salt
        string Hash
        int Sementara "0/1"
        string PasswordSementara
    }
    MENUS {
        string key PK
        string title
        string sheet
        string fields "JSON array field"
        string color
        int aktif "0/1"
        string prefix "contoh: HW, IP, KL"
    }
    LOG {
        string Waktu
        string Item
        string Aksi
        string Oleh
    }
    HARDWARE {
        string _id PK "HW-001"
        string id "Serial/ID"
        string tipe "PC/Laptop/Printer/AP"
        string merk
        string dept
        string os
        string status "Aktif/Service/Rusak"
    }
    ADDRESSING {
        string _id PK "IP-001"
        string dept
        string perangkat
        string ip
        string mac
        string ket
    }
    KARTU_LIFT {
        string _id PK "KL-001"
        string seri
        string jenis "Master/Service Lift"
        string pemegang
        string status
        string ket
        string pdf
        string pdf_url "Link Drive"
    }
    AKUN_EMAIL {
        string _id PK "EM-001"
        string addr "Alamat Email"
        string pass "Password (plaintext)"
        string dept
        string ket
    }
    VHP_PMS {
        string _id PK "VHP-001"
        string user
        string nama
        string grup
        string dept
        string pdf
        string pdf_url "Link Drive"
    }
    CUSTOM_MODULE {
        string _id PK "PREFIX-001"
        string kolom_dinamis "sesuai definisi Menus.fields"
    }

    USERS ||--o{ LOG : "melakukan aksi"
    USERS ||--o{ MENUS : "membuat menu custom"
    MENUS ||--o{ CUSTOM_MODULE : "mendefinisikan sheet + prefix + fields"
    LOG }o--|| MENUS : "mencatat aksi pada"
    HARDWARE ||--o{ LOG : "tercatat di"
    ADDRESSING ||--o{ LOG : "tercatat di"
    KARTU_LIFT ||--o{ LOG : "tercatat di"
    AKUN_EMAIL ||--o{ LOG : "tercatat di"
    VHP_PMS ||--o{ LOG : "tercatat di"
```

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
5. Pilih fungsi `setup` di menu atas, klik **Run**, lalu setujui izin akses (Sheets dan Drive).
6. Klik **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone** (atau akses organisasi kalau semua staf punya akun Google di organisasi yang sama)
7. Buka URL yang berakhiran `/exec`.

## Cara memperbarui

1. Tempel kode terbaru ke `Code.gs` dan `Index.html`.
2. Jalankan `setup` lagi jika `PATCHNOTES.md` menyebutkannya (aman dijalankan berulang kali).
3. Klik **Deploy > Manage deployments**, ikon pensil, pilih **New version**, lalu **Deploy**.

Tanpa langkah New version, perubahan kode tidak akan tampil di URL web app.

## Akun awal

| Nama | Jabatan | Password awal |
|---|---|---|
| Haffian | IT Training | 111111 |
| Norma Kumala | IT Coordinator | 222222 |
| Fajar | IT Auditor | 333333 |

Segera ganti password lewat tombol kunci di pojok kanan atas setelah login pertama. Password yang disarankan adalah 6 digit tanggal lahir.

## Keamanan Akun (login, sesi, lock, reset)

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant UI as Index.html
    participant API as Code.gs
    participant CA as CacheService
    participant SH as Sheet Users
    participant PR as Script Properties

    U->>UI: Pilih nama + isi 6 digit password
    UI->>API: login(name, pin)
    API->>PR: baca MASTER_SECRET / LIC_EXPIRY
    API->>API: checkLicense_()

    alt Lisensi habis
        API-->>UI: LISENSI_HABIS
        UI->>UI: tampilkan dialog aktivasi
    else Lisensi aktif
        API->>CA: cek counter gagal (f_ + name)
        alt gagal >= MAX_FAIL (5)
            API-->>UI: Akun terkunci 15 menit
        else belum terkunci
            API->>CA: ambil cache users (5 menit)
            alt cache miss
                API->>SH: baca sheet Users
                SH-->>API: salt + hash + flag admin
                API->>CA: simpan 5 menit
            end
            API->>API: hash_(salt, pin) == u.hash ?
            alt password salah
                API->>CA: increment counter (TTL 15 menit)
                API-->>UI: Password salah
            else password benar
                API->>CA: hapus counter gagal
                API->>CA: simpan sesi s_TOKEN (TTL 6 jam)
                API->>SH: tulis ke sheet Log
                API-->>UI: token + bootPayload
            end
        end
    end

    Note over U,API: Setiap API lain memanggil auth_(token)<br/>→ checkLicense_ + cek cache sesi + user_()
    Note over API,SH: Reset password / tambah user hanya oleh admin_()<br/>(IT Coordinator)
    Note over API,PR: Token sesi TIDAK otomatis dicabut saat<br/>reset password — berlaku hingga 6 jam
```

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

## Keamanan dan batasan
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

## Proses Aktivasi Lisensi

## Proses Aktivasi Lisensi

```mermaid
flowchart LR
    A["User buka aplikasi"] --> B{"checkLicense_()<br/>LIC_EXPIRY > now ?"}
    B -->|Ya| Z["Aplikasi berjalan normal"]
    B -->|Tidak| C["UI tangkap LISENSI_HABIS<br/>buka dialog aktivasi"]

    C --> D["UI panggil getActivationRequest()"]
    D --> E["Server buat nonce acak<br/>simpan PENDING_NONCE"]
    E --> F["payload = CLIENT_ID | nonce"]
    F --> G["sig = HMAC-SHA256(payload, MASTER_SECRET)<br/>base64 web-safe, 16 char"]
    G --> H["Request Token = payload | sig<br/>ditampilkan ke user"]

    H --> I["User salin Request Token<br/>ke Portal Generator (Activation App)"]
    I --> J["Portal hitung<br/>sig = HMAC-SHA256(CLIENT_ID | nonce | days, MASTER_SECRET)"]
    J --> K["Activation Key = days | sig<br/>(mis. 30 | xxxxxxxx)"]

    K --> L["User tempel Activation Key<br/>di dialog aplikasi"]
    L --> M["UI panggil submitActivationKey(key)"]
    M --> N{"Format valid?<br/>days 1..3650,<br/>PENDING_NONCE ada?"}
    N -->|Tidak| O["Tampilkan error<br/>format tidak valid"]
    N -->|Ya| P{"sig == HMAC(CLIENT_ID | nonce | days) ?"}
    P -->|Tidak| Q["Tampilkan error<br/>key salah / tidak cocok"]
    P -->|Ya| R["base = max(now, LIC_EXPIRY)<br/>expiry = base + days*24jam"]
    R --> S["Simpan LIC_EXPIRY<br/>hapus PENDING_NONCE<br/>cache lic_ok 1 jam"]
    S --> T["Log: Lisensi ditambah X hari"]
    T --> U["Kembali ke getLicenseInfo()<br/>UI refresh / tampil login"]
    U --> Z

    classDef warn fill:#FFF3CD,stroke:#8A5A00,stroke-width:2px,color:#000
    classDef bad  fill:#F8D7DA,stroke:#842029,stroke-width:2px,color:#000
    classDef ok   fill:#D1E7DD,stroke:#0F5132,stroke-width:2px,color:#000
    classDef info fill:#CFE2FF,stroke:#084298,stroke-width:2px,color:#000
    classDef net  fill:#E2E3E5,stroke:#41464B,stroke-width:2px,color:#000

    class B warn
    class N,P bad
    class Z ok
    class D,E,F,G,H,M,R,S,T,U info
    class A,C,I,J,K,L,O,Q net
```

## Cara Aktivasi & Perpanjangan Lisensi

Aplikasi ini memakai lisensi berbasis **Request Token → Activation Key** dengan HMAC-SHA256. Masa aktif disimpan di Script Property `LIC_EXPIRY`. Jika `LIC_EXPIRY` kosong atau sudah lewat, semua API akan menolak dengan error `LISENSI_HABIS` dan UI otomatis membuka dialog aktivasi.

### Prasyarat (sekali saja, oleh pemilik deployment)

1. Buka **Apps Script → Project Settings → Script Properties**.
2. Tambahkan properti:
   - `MASTER_SECRET` — string acak panjang (min. 32 karakter). **Jangan dibagikan.**
3. Pastikan `CLIENT_ID` di `Code.gs` (`'101-STYLE-MLBR'`) sama dengan yang dipakai Portal Generator.
4. Deploy ulang (**Deploy → Manage deployments → New version**) setelah mengubah properti.

> `MASTER_SECRET` wajib sama antara aplikasi dan Portal Generator. Jika berbeda, semua Activation Key akan ditolak.

### Aktivasi pertama (30 hari)

1. Buka URL Web App (`.../exec`).
2. Karena `LIC_EXPIRY` belum diisi, muncul dialog **"Aktivasi Sistem (30 Hari)"**.
3. Klik **Salin** pada kolom **Request Token** (format: `CLIENT_ID|NONCE|SIG`).
4. Buka **Portal Generator** (`Activation App/`), tempel Request Token.
5. Tentukan jumlah hari (1–3650), lalu klik **Generate**.
6. Salin **Activation Key** (format: `HARI|SIG`, mis. `30|AbCdEf...`).
7. Kembali ke aplikasi, tempel Activation Key di kolom **"Masukkan Activation Key"**, klik **Aktifkan Sistem**.
8. Jika valid, muncul toast "Aktivasi berhasil" dan halaman login tampil.

### Perpanjangan (menambah hari)

1. Login seperti biasa.
2. Klik tombol **Status Aktivasi** (ikon perisai) di kanan atas.
3. Dialog **"Status & Perpanjangan Lisensi"** menampilkan tanggal kedaluwarsa saat ini.
4. Ulangi langkah 3–7 di atas. **Hari baru ditambahkan di atas masa aktif yang masih berjalan** (bukan mengganti), jadi aman memperpanjang sebelum habis.
5. Contoh: sisa 10 hari + Activation Key 30 hari = total 40 hari.

### Jika lisensi sudah kedaluwarsa

- Dialog aktivasi **tidak bisa ditutup** (tombol close disembunyikan) sampai aktivasi berhasil.
- Data di Sheets **tidak hilang** — hanya akses API yang diblokir.
- Setelah aktivasi berhasil, halaman login dimuat ulang otomatis.

### Pemecahan masalah aktivasi

| Gejala | Penyebab | Solusi |
|---|---|---|
| `MASTER_SECRET belum diatur` | Script Property kosong | Isi `MASTER_SECRET` di Project Settings |
| `Tidak ada permintaan aktivasi yang tertunda` | `PENDING_NONCE` hilang / halaman di-refresh | Tutup dialog, buka lagi, salin Request Token baru |
| `Format Activation Key tidak valid` | Key bukan `HARI|SIG` atau Portal versi lama | Pastikan Portal Generator versi terbaru (mengirim jumlah hari) |
| `Activation Key salah atau tidak cocok` | `MASTER_SECRET` beda, atau `CLIENT_ID` beda, atau nonce sudah dipakai | Samakan `MASTER_SECRET` & `CLIENT_ID`; minta Request Token baru |
| `LISENSI_HABIS` terus muncul | `LIC_EXPIRY` tidak tersimpan | Cek Executions; pastikan `submitActivationKey` sukses |
| Activation Key berlaku tapi tidak bertambah | Jam server/deployment berbeda | Perpanjangan dihitung dari `max(now, LIC_EXPIRY)`, jadi tidak mungkin mundur |

### Catatan keamanan

- Activation Key **tidak mengandung tanggal akhir**, hanya jumlah hari — sehingga tidak bisa dipalsukan tanpa `MASTER_SECRET`.
- `PENDING_NONCE` hanya sekali pakai dan dihapus setelah aktivasi sukses.
- Jangan commit `MASTER_SECRET` ke repo. Simpan hanya di Script Properties.

## Pemecahan masalah

| Masalah | Solusi |
|---|---|
| "Sheet ... belum ada" | Jalankan `setup()` terlebih dahulu |
| Perubahan kode tidak muncul | Deploy **New version**, bukan hanya menyimpan kode |
| Daftar nama di login tidak muncul | Cek koneksi, pastikan `setup()` sudah dijalankan, lalu muat ulang halaman |
| "Sesi berakhir" | Login kembali (sesi berlaku 6 jam) |
| Akun terkunci | Tunggu 15 menit, lalu coba lagi |
| Upload gagal | Pastikan file PDF atau foto (JPG, PNG, GIF, WEBP) dan tidak lebih dari 8 MB |
| Muncul permintaan izin baru | Setujui izin akses Drive, lalu deploy New version |

---

Dibuat oleh Haffian - IT Training.
