// Emberfall Tactics — entrypoint penulis sendiri.
// Tugas program ini sempit dan jelas: menyalin folder game statis beserta
// screenshot ke direktori keluaran grader, lalu meminta pustaka vendor
// menyusun dossier.json yang dibaca juri. Semua aturan main, validasi
// simulasi, dan tampilan hidup di game/; berkas ini hanya gerbang serah
// terima supaya entri yang dinilai persis entri yang diuji lokal.
//
// Jalankan lokal:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Di dalam kontainer grader, keluaran bawaan adalah /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(rootDir, 'game');
const shotsDir = join(rootDir, 'screenshots');

// Batas resmi kompetisi tactics ini. Angka-angkanya bukan pilihan gaya:
// dossier yang melewati salah satu batas ditolak gerbang sebelum dinilai,
// jadi program memeriksanya di sini dan gagal dengan pesan yang terbaca.
const emberfallCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`emberfall entrypoint: ${message}`);
  process.exit(1);
}

function requirePath(path: string, label: string): void {
  if (!existsSync(path)) fail(`${label} tidak ditemukan di ${path}`);
}

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

function screenshotNames(): string[] {
  if (!existsSync(shotsDir)) return [];
  return readdirSync(shotsDir)
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
}

// Pemeriksaan awal sebelum menyalin apa pun: halaman utama harus ada,
// screenshot harus 3-4 berkas dan tidak ada yang kegemukan. Lebih baik
// gagal di sini dengan alasan jelas daripada dossier ditolak diam-diam.
requirePath(join(gameDir, 'index.html'), 'game/index.html');
const shots = screenshotNames();
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ berisi ${shots.length} gambar; kompetisi meminta 3 atau 4`);
}
for (const name of shots) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > 262144) fail(`screenshots/${name} sebesar ${bytes} byte, melewati batas 262144`);
}

mkdirSync(outputDir, { recursive: true });
cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(outputDir, emberfallCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(
    `emberfall: dossier siap — ${countFiles(gameDir)} berkas game, ` +
      `${shots.length} screenshot (cover ${shots[0]}), keluaran di ${outputDir}`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    fail(`dossier ditolak: ${err.message}`);
  }
  throw err;
}
