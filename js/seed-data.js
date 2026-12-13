/**
 * Data Master Awal — SIM SARPRAS SMAN 3 Kota Sukabumi
 * Digunakan sekali lewat tombol "Isi Data Awal ke Spreadsheet" di menu Pengaturan (akun Waka).
 * Anda bisa menambah atau mengubah ruangan & petugas langsung dari aplikasi setelah terisi.
 */
window.SarprasSeed = {
  // Daftar Petugas Awal (PIN awal sebaiknya segera diganti lewat menu Pengaturan / Ganti PIN)
  staff: [
    { id: "STF_01", name: "Petugas Kebersihan 1", nip: "-", role: "PETUGAS", shift: "Pagi (06:30-14:30)", phone: "", status: "AKTIF", pin: "1111" },
    { id: "STF_02", name: "Petugas Kebersihan 2", nip: "-", role: "PETUGAS", shift: "Pagi (06:30-14:30)", phone: "", status: "AKTIF", pin: "2222" },
    { id: "STF_03", name: "Petugas Kebersihan 3", nip: "-", role: "PETUGAS", shift: "Pagi (06:30-14:30)", phone: "", status: "AKTIF", pin: "3333" },
    { id: "STF_04", name: "Petugas Kebersihan 4", nip: "-", role: "PETUGAS", shift: "Siang (08:00-16:00)", phone: "", status: "AKTIF", pin: "4444" },
    { id: "STF_05", name: "Petugas Kebersihan 5", nip: "-", role: "PETUGAS", shift: "Siang (08:00-16:00)", phone: "", status: "AKTIF", pin: "5555" }
  ],

  // Daftar Ruangan & Koordinat Denah Awal (x, y, w, h dalam piksel kanvas denah)
  areas: [
    // Lantai 1 — Area Administrasi & Layanan
    { id: "AR_01", code: "R-KS",   name: "Ruang Kepala Sekolah", category: "Kantor",  floor: "1",    wing: "Utama",   zone: "Zona A", x: 40,  y: 40,  w: 170, h: 100, officer: "Petugas Kebersihan 1", schedule: "Harian (Pagi & Siang)", status: "BELUM" },
    { id: "AR_02", code: "R-TU",   name: "Ruang Tata Usaha",     category: "Kantor",  floor: "1",    wing: "Utama",   zone: "Zona A", x: 230, y: 40,  w: 180, h: 100, officer: "Petugas Kebersihan 1", schedule: "Harian (Pagi & Siang)", status: "BELUM" },
    { id: "AR_03", code: "R-GR",   name: "Ruang Guru",           category: "Kantor",  floor: "1",    wing: "Utama",   zone: "Zona A", x: 430, y: 40,  w: 220, h: 100, officer: "Petugas Kebersihan 1", schedule: "Harian (Pagi & Siang)", status: "BELUM" },
    { id: "AR_04", code: "PERPUS", name: "Perpustakaan",         category: "Layanan", floor: "1",    wing: "Barat",   zone: "Zona B", x: 670, y: 40,  w: 200, h: 100, officer: "Petugas Kebersihan 2", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_05", code: "UKS",    name: "Ruang UKS & BK",       category: "Layanan", floor: "1",    wing: "Barat",   zone: "Zona B", x: 890, y: 40,  w: 160, h: 100, officer: "Petugas Kebersihan 2", schedule: "Harian (Pagi)",         status: "BELUM" },

    // Lantai 1 — Kelas & Toilet
    { id: "AR_06", code: "X-1",    name: "Kelas X-1",            category: "Kelas",   floor: "1",    wing: "Selatan", zone: "Zona C", x: 40,  y: 190, w: 150, h: 95,  officer: "Petugas Kebersihan 2", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_07", code: "X-2",    name: "Kelas X-2",            category: "Kelas",   floor: "1",    wing: "Selatan", zone: "Zona C", x: 210, y: 190, w: 150, h: 95,  officer: "Petugas Kebersihan 2", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_08", code: "X-3",    name: "Kelas X-3",            category: "Kelas",   floor: "1",    wing: "Selatan", zone: "Zona C", x: 380, y: 190, w: 150, h: 95,  officer: "Petugas Kebersihan 3", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_09", code: "LAB-K",  name: "Lab Komputer",         category: "Lab",     floor: "1",    wing: "Timur",   zone: "Zona C", x: 550, y: 190, w: 180, h: 95,  officer: "Petugas Kebersihan 3", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_10", code: "WC-1A",  name: "Toilet Siswa Lt. 1",   category: "Sanitasi",floor: "1",    wing: "Timur",   zone: "Zona C", x: 750, y: 190, w: 150, h: 95,  officer: "Petugas Kebersihan 3", schedule: "2x Sehari (Pagi & Siang)", status: "BELUM" },
    { id: "AR_11", code: "WC-GR",  name: "Toilet Guru",          category: "Sanitasi",floor: "1",    wing: "Timur",   zone: "Zona A", x: 920, y: 190, w: 130, h: 95,  officer: "Petugas Kebersihan 1", schedule: "2x Sehari (Pagi & Siang)", status: "BELUM" },

    // Lantai 2 — Kelas & Lab
    { id: "AR_12", code: "XI-1",   name: "Kelas XI-1",           category: "Kelas",   floor: "2",    wing: "Selatan", zone: "Zona D", x: 40,  y: 350, w: 150, h: 95,  officer: "Petugas Kebersihan 4", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_13", code: "XI-2",   name: "Kelas XI-2",           category: "Kelas",   floor: "2",    wing: "Selatan", zone: "Zona D", x: 210, y: 350, w: 150, h: 95,  officer: "Petugas Kebersihan 4", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_14", code: "XII-1",  name: "Kelas XII-1",          category: "Kelas",   floor: "2",    wing: "Utara",   zone: "Zona D", x: 380, y: 350, w: 150, h: 95,  officer: "Petugas Kebersihan 4", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_15", code: "LAB-IPA",name: "Lab IPA",              category: "Lab",     floor: "2",    wing: "Timur",   zone: "Zona D", x: 550, y: 350, w: 180, h: 95,  officer: "Petugas Kebersihan 4", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_16", code: "WC-2A",  name: "Toilet Siswa Lt. 2",   category: "Sanitasi",floor: "2",    wing: "Timur",   zone: "Zona D", x: 750, y: 350, w: 150, h: 95,  officer: "Petugas Kebersihan 4", schedule: "2x Sehari (Pagi & Siang)", status: "BELUM" },

    // Area Luar & Fasilitas Umum
    { id: "AR_17", code: "MASJID", name: "Masjid Sekolah",       category: "Ibadah",  floor: "LUAR", wing: "Tengah",  zone: "Zona E", x: 40,  y: 510, w: 200, h: 105, officer: "Petugas Kebersihan 5", schedule: "Harian (Pagi & Siang)", status: "BELUM" },
    { id: "AR_18", code: "LAP",    name: "Lapangan Upacara",     category: "Outdoor", floor: "LUAR", wing: "Tengah",  zone: "Zona E", x: 260, y: 510, w: 260, h: 105, officer: "Petugas Kebersihan 5", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_19", code: "GH",     name: "Green House & Taman",  category: "Outdoor", floor: "LUAR", wing: "Barat",   zone: "Zona E", x: 540, y: 510, w: 190, h: 105, officer: "Petugas Kebersihan 5", schedule: "Harian (Pagi)",         status: "BELUM" },
    { id: "AR_20", code: "KANTIN", name: "Area Kantin & Parkir", category: "Outdoor", floor: "LUAR", wing: "Timur",   zone: "Zona E", x: 750, y: 510, w: 200, h: 105, officer: "Petugas Kebersihan 5", schedule: "Harian (Siang)",        status: "BELUM" }
  ],

  // Contoh Stok Awal Gudang Kebersihan
  warehouse: [
    { id: "WH_01", code: "KBR-01", name: "Cairan Pel Lantai (Karbol)", category: "Cairan Pembersih", unit: "Jerigen", stock: 12, minStock: 4, location: "Gudang Utama" },
    { id: "WH_02", code: "KBR-02", name: "Pembersih Kloset / Keramik", category: "Cairan Pembersih", unit: "Botol",   stock: 15, minStock: 5, location: "Gudang Utama" },
    { id: "WH_03", code: "KBR-03", name: "Sabun Cuci Tangan",          category: "Sanitasi",         unit: "Botol",   stock: 10, minStock: 4, location: "Gudang Utama" },
    { id: "WH_04", code: "ALT-01", name: "Sapu Ijuk",                  category: "Alat Kebersihan",  unit: "Buah",    stock: 14, minStock: 5, location: "Gudang Utama" },
    { id: "WH_05", code: "ALT-02", name: "Kain Pel + Gagang",          category: "Alat Kebersihan",  unit: "Set",     stock: 10, minStock: 3, location: "Gudang Utama" },
    { id: "WH_06", code: "KBR-04", name: "Kantong Sampah Besar (Pack)",category: "Habis Pakai",      unit: "Pack",    stock: 20, minStock: 6, location: "Gudang Utama" }
  ],

  // Contoh Jadwal Perawatan Berkala
  maintenance: [
    { id: "MNT_01", areaId: "AR_03", areaName: "Ruang Guru",       equipment: "AC Split (4 Unit)",      intervalDays: 90, lastService: "2026-10-01", nextService: "2026-12-30", status: "TERJADWAL", notes: "Cuci filter & cek freon" },
    { id: "MNT_02", areaId: "AR_09", areaName: "Lab Komputer",     equipment: "AC & Kelistrikan Panel", intervalDays: 90, lastService: "2026-10-15", nextService: "2027-01-13", status: "TERJADWAL", notes: "Cek suhu & MCB" },
    { id: "MNT_03", areaId: "AR_17", areaName: "Masjid Sekolah",   equipment: "Sound System & Toren Air",intervalDays: 60, lastService: "2026-11-01", nextService: "2026-12-31", status: "TERJADWAL", notes: "Kuras toren & cek mikrofon" }
  ]
};
