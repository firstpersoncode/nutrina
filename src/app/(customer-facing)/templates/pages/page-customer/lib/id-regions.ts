/**
 * Indonesian provinces and their major cities/regencies (kota/kabupaten).
 * Curated for MVP dropdowns — not exhaustive. City list is filtered by the
 * selected province for a cascading select.
 */
export interface Province {
  name: string;
  cities: string[];
}

export const ID_PROVINCES: Province[] = [
  { name: "Aceh", cities: ["Banda Aceh", "Lhokseumawe", "Langsa", "Sabang", "Meulaboh"] },
  { name: "Sumatera Utara", cities: ["Medan", "Binjai", "Pematangsiantar", "Tebing Tinggi", "Sibolga", "Tanjungbalai", "Padang Sidempuan"] },
  { name: "Sumatera Barat", cities: ["Padang", "Bukittinggi", "Padang Panjang", "Payakumbuh", "Pariaman", "Sawahlunto", "Solok"] },
  { name: "Riau", cities: ["Pekanbaru", "Dumai"] },
  { name: "Kepulauan Riau", cities: ["Tanjungpinang", "Batam"] },
  { name: "Jambi", cities: ["Jambi", "Sungai Penuh"] },
  { name: "Sumatera Selatan", cities: ["Palembang", "Prabumulih", "Lubuklinggau", "Pagar Alam"] },
  { name: "Bangka Belitung", cities: ["Pangkalpinang"] },
  { name: "Bengkulu", cities: ["Bengkulu"] },
  { name: "Lampung", cities: ["Bandar Lampung", "Metro"] },
  { name: "DKI Jakarta", cities: ["Jakarta Pusat", "Jakarta Utara", "Jakarta Barat", "Jakarta Selatan", "Jakarta Timur", "Kepulauan Seribu"] },
  { name: "Jawa Barat", cities: ["Bandung", "Bekasi", "Bogor", "Cimahi", "Cirebon", "Depok", "Sukabumi", "Tasikmalaya", "Banjar"] },
  { name: "Banten", cities: ["Serang", "Cilegon", "Tangerang", "Tangerang Selatan"] },
  { name: "Jawa Tengah", cities: ["Semarang", "Surakarta", "Magelang", "Pekalongan", "Salatiga", "Tegal"] },
  { name: "DI Yogyakarta", cities: ["Yogyakarta", "Sleman", "Bantul", "Kulon Progo", "Gunungkidul"] },
  { name: "Jawa Timur", cities: ["Surabaya", "Malang", "Kediri", "Blitar", "Madiun", "Mojokerto", "Pasuruan", "Probolinggo", "Batu"] },
  { name: "Bali", cities: ["Denpasar", "Badung", "Gianyar", "Tabanan", "Buleleng"] },
  { name: "Nusa Tenggara Barat", cities: ["Mataram", "Bima"] },
  { name: "Nusa Tenggara Timur", cities: ["Kupang", "Ende", "Maumere"] },
  { name: "Kalimantan Barat", cities: ["Pontianak", "Singkawang"] },
  { name: "Kalimantan Tengah", cities: ["Palangka Raya"] },
  { name: "Kalimantan Selatan", cities: ["Banjarmasin", "Banjarbaru"] },
  { name: "Kalimantan Timur", cities: ["Samarinda", "Balikpapan", "Bontang"] },
  { name: "Kalimantan Utara", cities: ["Tarakan", "Tanjung Selor"] },
  { name: "Sulawesi Utara", cities: ["Manado", "Bitung", "Tomohon", "Kotamobagu"] },
  { name: "Gorontalo", cities: ["Gorontalo"] },
  { name: "Sulawesi Tengah", cities: ["Palu"] },
  { name: "Sulawesi Barat", cities: ["Mamuju"] },
  { name: "Sulawesi Selatan", cities: ["Makassar", "Parepare", "Palopo"] },
  { name: "Sulawesi Tenggara", cities: ["Kendari", "Baubau"] },
  { name: "Maluku", cities: ["Ambon", "Tual"] },
  { name: "Maluku Utara", cities: ["Ternate", "Tidore Kepulauan", "Sofifi"] },
  { name: "Papua", cities: ["Jayapura"] },
  { name: "Papua Barat", cities: ["Manokwari", "Sorong"] },
  { name: "Papua Selatan", cities: ["Merauke"] },
  { name: "Papua Tengah", cities: ["Nabire", "Timika"] },
  { name: "Papua Pegunungan", cities: ["Wamena"] },
  { name: "Papua Barat Daya", cities: ["Sorong"] },
];

export const PROVINCE_NAMES: string[] = ID_PROVINCES.map((p) => p.name);

export function citiesForProvince(province: string): string[] {
  return ID_PROVINCES.find((p) => p.name === province)?.cities ?? [];
}
