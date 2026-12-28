const entries = [
  ["KOMODO", "Indonesia", "Kadal raksasa yang dijuluki ora.", 12, 0, "Menurun"],
  [
    "OOTB",
    "Internal",
    "Nama event internal kita (singkatan 4 huruf).",
    14,
    0,
    "Mendatar",
  ],
  [
    "BROMO",
    "Indonesia",
    "Gunung tempat upacara Yadnya Kasada di Indonesia.",
    17,
    0,
    "Menurun",
  ],
  ["TOKYO", "Dunia", "Ibu kota Jepang.", 8, 1, "Mendatar"],
  [
    "KEHUJANAN",
    "Aneh",
    "Supaya tidak basah saat hujan, jangan sampai ...",
    10,
    1,
    "Menurun",
  ],
  ["MEREM", "Aneh", "Orang tidur biasanya ...", 7, 2, "Menurun"],
  ["BAWAH", "Aneh", "Buah kalau jatuh pasti ke ...", 5, 3, "Menurun"],
  ["ORIGAMI", "Dunia", "Seni melipat kertas dari Jepang.", 12, 3, "Mendatar"],
  [
    "KETAWA",
    "Aneh",
    "Kalau Pa Widi nge jokes biasanya kita... ",
    0,
    4,
    "Mendatar",
  ],
  [
    "BATIK",
    "Indonesia",
    "Kain bermotif yang bisa di buat berbagai macam teknik salah satunya perintang malam.",
    15,
    5,
    "Menurun",
  ],
  [
    "TAJMAHAL",
    "Dunia",
    "Mausoleum marmer putih di Agra, India.",
    4,
    6,
    "Mendatar",
  ],
  ["KAIRO", "Dunia", "Ibu kota Mesir.", 14, 6, "Mendatar"],
  [
    "BOROBUDUR",
    "Indonesia",
    "Candi Buddha terkenal di Magelang.",
    3,
    7,
    "Menurun",
  ],
  ["NIL", "Dunia", "Sungai yang mengalir melewati Kairo.", 13, 7, "Menurun"],
  [
    "PISA",
    "Dunia",
    "Kota di Italia yang terkenal dengan menara miringnya.",
    7,
    8,
    "Menurun",
  ],
  [
    "PELANGIMIZAN",
    "Internal",
    "Nama penerbit buku anak di bawah grup Mizan.",
    7,
    8,
    "Mendatar",
  ],
  [
    "ANGKLUNG",
    "Indonesia",
    "Alat musik bambu yang digoyangkan.",
    17,
    8,
    "Menurun",
  ],
  ["RENDANG", "Indonesia", "Masakan daging khas Minangkabau.", 0, 9, "Menurun"],
  [
    "BONCOS",
    "Aneh",
    "Habis jajan saat tanggal tua sampai dompet kosong, kita jadi ...",
    2,
    10,
    "Mendatar",
  ],
  ["PARIS", "Dunia", "Ibu kota Prancis.", 9, 11, "Menurun"],
  ["BANGKOK", "Dunia", "Ibu kota Thailand.", 11, 11, "Mendatar"],
  [
    "ANDES",
    "Dunia",
    "Pegunungan di sisi barat Amerika Selatan.",
    12,
    11,
    "Menurun",
  ],
  [
    "DILUAR",
    "Aneh",
    "Sebelum masuk rumah, kita pasti berada ... (2 kata)",
    0,
    12,
    "Mendatar",
  ],
  [
    "FUNTASTICLEARNING",
    "Internal",
    "Judul buku MIZAN yang mengajak belajar dengan cara seru salah satunya matching puzzle nomor.",
    2,
    14,
    "Mendatar",
  ],
];

export const columns = 19;
export const rows = 16;
const starts = [
  ...new Set(entries.map(([, , , x, y]) => y * columns + x)),
].sort((a, b) => a - b);
export const clues = entries
  .map(([answer, theme, prompt, x, y, direction]) => {
    const start = y * columns + x;
    const step = direction === "Mendatar" ? 1 : columns;
    return {
      answer,
      theme,
      prompt,
      direction,
      number: starts.indexOf(start) + 1,
      cells: Array.from(answer, (_, i) => start + i * step),
    };
  })
  .sort((a, b) => a.number - b.number);

export const board = Array.from({ length: rows * columns }, (_, cell) => ({
  number: starts.includes(cell) ? starts.indexOf(cell) + 1 : null,
  entries: clues.filter((clue) => clue.cells.includes(cell)),
}));
