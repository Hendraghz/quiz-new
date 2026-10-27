// 40 soal = 4 tim x 10 soal. Tiap tim mendapat 2 soal dari tiap kategori:
// kota, makanan, universitas, pekerjaan, tokoh.
// Hint dibuat umum; kekhususan dijaga lewat clue emote.
// Komentar di ujung baris = logika rebus (untuk panitia, bisa dihapus).

export const QUESTIONS = [
  // ===== Tim 1 (soal 1-10) =====
  [
    "🗓️🆕",
    "Nama kota",
    "Salah satu ibu kota provinsi di Indonesia",
    "Pekanbaru",
  ], // pekan + baru
  ["🍧🌈", "Nama makanan", "Salah satu minuman khas Indonesia", "Es campur"], // es + warna-warni (campur)
  [
    "🔓🎓",
    "Nama universitas",
    "Salah satu universitas di Indonesia",
    "Universitas Terbuka",
  ], // terbuka = open
  ["👨🗣️📚", "Nama pekerjaan", "Salah satu profesi", "Guru"], // pria + bicara + banyak buku = mengajar
  ["🏸🥇👩", "Nama tokoh", "Salah satu tokoh Indonesia", "Susi Susanti"], // bulu tangkis + emas + wanita + Indonesia
  [
    "🏘️🧂",
    "Nama kota",
    "Salah satu ibu kota provinsi di Indonesia",
    "Banjarmasin",
  ], // banjar + masin (asin)
  ["🟨⚽", "Nama makanan", "Salah satu jajanan Indonesia", "Tahu bulat"], // tahu (kuning) + bulat (bola)
  ["🎓🏙️🌸", "Nama universitas", "Salah satu universitas di Indonesia", "ITB"], // topi sarjana + kota + kembang (Bandung)
  ["🔥💧🚨", "Nama pekerjaan", "Salah satu profesi", "Pemadam kebakaran"], // api + air + sirine
  ["👨‍🎤🎶❌", "Nama tokoh", "Salah satu tokoh Indonesia", "Iwan Fals"], // penyanyi pria + lagu + fals

  // ===== Tim 2 (soal 11-20) =====
  ["🥣🦴", "Nama makanan", "Salah satu jajanan Indonesia", "Bubur sumsum"], // bubur + sumsum tulang
  [
    "🏆🛕",
    "Nama kota",
    "Salah satu ibu kota provinsi di Indonesia",
    "Jayapura",
  ], // jaya (menang) + pura (kuil)
  ["📚🌑➡️☀️", "Nama tokoh", "Salah satu tokoh Indonesia", "R.A. Kartini"], // gelap → terang + buku (Habis Gelap Terbitlah Terang)
  [
    "💧🪜",
    "Nama universitas",
    "Salah satu universitas di Indonesia",
    "Universitas Airlangga",
  ], // air + tangga (plesetan: airtangga → Airlangga)
  ["⛵🧭👨", "Nama pekerjaan", "Salah satu profesi", "Nakhoda"], // kapal layar + kompas + orang
  [
    "🐔👊🌶️",
    "Nama makanan",
    "Salah satu makanan khas Indonesia",
    "Ayam geprek",
  ], // ayam + pukul + pedas
  ["🌉🐟", "Nama kota", "Salah satu kota di Indonesia", "Palembang"], // jembatan (Ampera) + ikan (pempek)
  [
    "🎓🐔🌅",
    "Nama universitas",
    "Salah satu universitas di Indonesia",
    "Universitas Hasanuddin",
  ], // topi wisuda + ayam jantan + timur (Ayam Jantan dari Timur)
  ["✈️🧠🇮🇩", "Nama tokoh", "Salah satu tokoh Indonesia", "B.J. Habibie"], // pesawat + kecerdasan + Indonesia
  ["⚖️🔨👨", "Nama pekerjaan", "Salah satu profesi", "Hakim"], // timbangan + palu + orang

  // ===== Tim 3 (soal 21-30) =====
  [
    "🎓1️⃣1️⃣3️⃣",
    "Nama universitas",
    "Salah satu universitas di Indonesia",
    "Universitas Sebelas Maret",
  ], // sarjana + 11 + 3 (11 Maret)
  ["🐘📜", "Nama tokoh", "Salah satu tokoh Indonesia", "Gajah Mada"], // gajah + sumpah (Palapa)
  ["⛰️⬆️", "Nama kota", "Salah satu kota di Indonesia", "Bukittinggi"], // bukit + tinggi
  ["🧊🥴", "Nama makanan", "Salah satu minuman khas Indonesia", "Es teler"], // es + teler (mabuk)
  ["🗣️🔄🌐", "Nama pekerjaan", "Salah satu profesi", "Penerjemah"], // bicara + alih + bahasa
  ["❌3️⃣", "Nama kota", "Salah satu kota di Indonesia", "Salatiga"], // sala(h) + tiga
  ["🏎️👨", "Nama tokoh", "Salah satu tokoh Indonesia", "Rio Haryanto"], // mobil F1 + pria
  ["🍲🐂🔚", "Nama makanan", "Salah satu makanan khas Indonesia", "Sop buntut"], // sop + sapi + ujung (buntut)
  [
    "3️⃣🗡️",
    "Nama universitas",
    "Salah satu universitas di Indonesia",
    "Universitas Trisakti",
  ], // tri + keris (sakti)
  ["📐🏠🏛️", "Nama pekerjaan", "Salah satu profesi", "Arsitek"], // penggaris + rumah + gedung

  // ===== Tim 4 (soal 31-40) =====
  ["🎬🪑", "Nama pekerjaan", "Salah satu profesi", "Sutradara"], // kursi sutradara
  ["🦁👑", "Nama kota", "Salah satu kota di Indonesia", "Singaraja"], // singa + raja
  ["🍰🤏", "Nama makanan", "Salah satu jajanan Indonesia", "Kue cubit"], // cubit = pinch
  ["🐎🗡️🇮🇩", "Nama tokoh", "Salah satu tokoh Indonesia", "Pangeran Diponegoro"], // kuda + pedang + Indonesia
  ["🎓🐘", "Nama universitas", "Salah satu universitas di Indonesia", "UGM"], // sarjana + gajah (Gadjah Mada)
  ["🥬🍋", "Nama makanan", "Salah satu makanan khas Indonesia", "Sayur asem"], // asem = asam (lemon)
  ["💊🏪", "Nama pekerjaan", "Salah satu profesi", "Apoteker"], // obat + toko (apotek)
  ["💧🌸", "Nama kota", "Salah satu kota di Indonesia", "Banyuwangi"], // banyu (air) + wangi
  ["⛽⬆️", "Nama tokoh", "Salah satu tokoh Indonesia", "Bahlil"], // pom bensin + merah + naik
  [
    "🎓🌙⭐🕌",
    "Nama universitas",
    "Salah satu universitas di Indonesia",
    "UIN",
  ], // sarjana + bulan bintang + masjid
].map(([clue, category, hint, answer], index) => ({
  id: index + 1,
  clue,
  category,
  hint,
  answer,
}));
