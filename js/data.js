/*
 * Console Vault — hardware database
 * ---------------------------------
 * Each entry carries BOTH human-readable display strings and raw numeric
 * fields (suffixed with the unit, e.g. clockGHz, tflops, ramGB) so the
 * comparison engine can rank consoles without parsing text.
 *
 * Notes on accuracy:
 *  - Teraflops (tflops) are single-precision FP32 figures where a modern
 *    number exists. Pre-2010 consoles predate the "TFLOPS" marketing era;
 *    their shader throughput is listed in GFLOPS in the display string and
 *    converted to TFLOPS for the numeric field (e.g. PS3 RSX ≈ 0.192 TF).
 *  - Switch 2 GPU throughput is Nvidia-custom Ampere; ~1.71 TFLOPS FP32
 *    docked is the widely-reported technical estimate (Nintendo has not
 *    published an official figure), flagged with an asterisk in the string.
 *  - Launch prices are USD at each console's home-region debut.
 */

const CONSOLES = [
  /* ============================== SONY ============================== */
  {
    id: 'ps5',
    name: 'PlayStation 5',
    brand: 'Sony',
    generation: 9,
    year: 2020,
    price: 499,
    priceNote: '$499 (disc) / $399 (Digital Edition)',
    cpu: {
      model: 'AMD "Oberon" custom',
      arch: 'x86-64 Zen 2',
      cores: 8, threads: 16,
      clock: 'up to 3.5 GHz (variable)', clockGHz: 3.5
    },
    gpu: {
      model: 'AMD RDNA 2 custom',
      tflops: 10.28,
      clock: 'up to 2.23 GHz (variable)'
    },
    ram: {
      size: '16 GB', sizeGB: 16, type: 'GDDR6',
      bandwidth: '448 GB/s', bandwidthGB: 448
    },
    storage: {
      type: 'SSD', size: '825 GB custom NVMe SSD', sizeGB: 825,
      expandable: 'Yes — M.2 NVMe slot + USB (for PS4 games)'
    },
    media: {
      format: 'Ultra HD Blu-ray disc + digital',
      discDrive: true,
      detail: 'Disc edition reads 4K UHD Blu-ray; Digital Edition has no drive'
    },
    resolution: 'Up to 8K, 4K @ 120 Hz, HDR',
    backwardCompat: 'PS4 (near-complete)',
    online: 'PlayStation Network / PS Plus',
    color: 0xf5f5f7,
    shape: 'ps5'
  },
  {
    id: 'ps4',
    name: 'PlayStation 4',
    brand: 'Sony',
    generation: 8,
    year: 2013,
    price: 399,
    cpu: {
      model: 'AMD "Jaguar" custom',
      arch: 'x86-64',
      cores: 8, threads: 8,
      clock: '1.6 GHz', clockGHz: 1.6
    },
    gpu: {
      model: 'AMD GCN (Radeon) custom',
      tflops: 1.84,
      clock: '800 MHz'
    },
    ram: {
      size: '8 GB', sizeGB: 8, type: 'GDDR5',
      bandwidth: '176 GB/s', bandwidthGB: 176
    },
    storage: {
      type: 'HDD', size: '500 GB HDD', sizeGB: 500,
      expandable: 'Yes — user-replaceable 2.5" drive + USB'
    },
    media: {
      format: 'Blu-ray / DVD disc + digital',
      discDrive: true,
      detail: 'Standard Blu-ray drive (not 4K UHD)'
    },
    resolution: '1080p (up to 4K/HDR on PS4 Pro)',
    backwardCompat: 'None native (PS Now streaming)',
    online: 'PlayStation Network / PS Plus',
    color: 0x1a1a1e,
    shape: 'ps4'
  },
  {
    id: 'ps3',
    name: 'PlayStation 3',
    brand: 'Sony',
    generation: 7,
    year: 2006,
    price: 499,
    priceNote: '$499 (20 GB) / $599 (60 GB)',
    cpu: {
      model: 'Cell Broadband Engine',
      arch: 'PowerPC (1 PPE + 7 SPE)',
      cores: 8, threads: 10,
      clock: '3.2 GHz', clockGHz: 3.2
    },
    gpu: {
      model: 'Nvidia RSX "Reality Synthesizer"',
      tflops: 0.192,
      clock: '550 MHz'
    },
    ram: {
      size: '512 MB', sizeGB: 0.5, type: '256 MB XDR + 256 MB GDDR3',
      bandwidth: '25.6 GB/s (XDR)', bandwidthGB: 25.6
    },
    storage: {
      type: 'HDD', size: '20–60 GB HDD', sizeGB: 60,
      expandable: 'Yes — user-replaceable 2.5" drive'
    },
    media: {
      format: 'Blu-ray disc + digital',
      discDrive: true,
      detail: 'First mainstream Blu-ray player'
    },
    resolution: '1080p',
    backwardCompat: 'PS1 (all); PS2 (launch 60 GB / 20 GB models only)',
    online: 'PlayStation Network',
    color: 0x0a0a0c,
    shape: 'ps3'
  },
  {
    id: 'ps2',
    name: 'PlayStation 2',
    brand: 'Sony',
    generation: 6,
    year: 2000,
    price: 299,
    cpu: {
      model: 'Emotion Engine',
      arch: 'MIPS III (128-bit)',
      cores: 1, threads: 1,
      clock: '294.9 MHz', clockGHz: 0.295
    },
    gpu: {
      model: 'Graphics Synthesizer',
      tflops: 0.0062,
      clock: '147 MHz'
    },
    ram: {
      size: '32 MB', sizeGB: 0.03125, type: 'RDRAM',
      bandwidth: '3.2 GB/s', bandwidthGB: 3.2
    },
    storage: {
      type: 'Memory card', size: '8 MB memory card', sizeGB: 0.0078,
      expandable: 'HDD via expansion bay (select models)'
    },
    media: {
      format: 'DVD / CD disc',
      discDrive: true,
      detail: 'Best-selling console ever; doubled as a DVD player'
    },
    resolution: '480i / 480p',
    backwardCompat: 'PS1 (near-complete)',
    online: 'Network Adapter (add-on)',
    color: 0x111114,
    shape: 'ps2'
  },

  /* ========================== MICROSOFT ============================ */
  {
    id: 'xsx',
    name: 'Xbox Series X',
    brand: 'Microsoft',
    generation: 9,
    year: 2020,
    price: 499,
    cpu: {
      model: 'AMD custom',
      arch: 'x86-64 Zen 2',
      cores: 8, threads: 16,
      clock: '3.8 GHz (3.66 GHz w/ SMT)', clockGHz: 3.8
    },
    gpu: {
      model: 'AMD RDNA 2 custom',
      tflops: 12.15,
      clock: '1.825 GHz'
    },
    ram: {
      size: '16 GB', sizeGB: 16, type: 'GDDR6',
      bandwidth: '560 GB/s (10 GB) + 336 GB/s (6 GB)', bandwidthGB: 560
    },
    storage: {
      type: 'SSD', size: '1 TB custom NVMe SSD', sizeGB: 1000,
      expandable: 'Yes — proprietary storage expansion card + USB'
    },
    media: {
      format: 'Ultra HD Blu-ray disc + digital',
      discDrive: true,
      detail: '4K UHD Blu-ray drive (Series S is digital-only)'
    },
    resolution: 'Up to 8K, 4K @ 120 Hz, HDR',
    backwardCompat: 'Xbox One, Xbox 360 & original Xbox (select)',
    online: 'Xbox network / Game Pass',
    color: 0x18181a,
    shape: 'xsx'
  },
  {
    id: 'xone',
    name: 'Xbox One',
    brand: 'Microsoft',
    generation: 8,
    year: 2013,
    price: 499,
    priceNote: '$499 (with Kinect)',
    cpu: {
      model: 'AMD "Jaguar" custom',
      arch: 'x86-64',
      cores: 8, threads: 8,
      clock: '1.75 GHz', clockGHz: 1.75
    },
    gpu: {
      model: 'AMD GCN (Radeon) custom',
      tflops: 1.31,
      clock: '853 MHz'
    },
    ram: {
      size: '8 GB', sizeGB: 8, type: 'DDR3 (+ 32 MB eSRAM)',
      bandwidth: '68.3 GB/s', bandwidthGB: 68.3
    },
    storage: {
      type: 'HDD', size: '500 GB HDD', sizeGB: 500,
      expandable: 'Yes — external USB drive'
    },
    media: {
      format: 'Blu-ray / DVD disc + digital',
      discDrive: true,
      detail: 'Standard Blu-ray drive'
    },
    resolution: '1080p (up to 4K/HDR on Xbox One X)',
    backwardCompat: 'Xbox 360 & original Xbox (select)',
    online: 'Xbox Live / Game Pass',
    color: 0x141416,
    shape: 'xone'
  },
  {
    id: 'x360',
    name: 'Xbox 360',
    brand: 'Microsoft',
    generation: 7,
    year: 2005,
    price: 299,
    priceNote: '$299 (Core) / $399 (Premium)',
    cpu: {
      model: 'IBM "Xenon"',
      arch: 'PowerPC (tri-core)',
      cores: 3, threads: 6,
      clock: '3.2 GHz', clockGHz: 3.2
    },
    gpu: {
      model: 'ATI "Xenos"',
      tflops: 0.24,
      clock: '500 MHz'
    },
    ram: {
      size: '512 MB', sizeGB: 0.5, type: 'GDDR3 (unified)',
      bandwidth: '22.4 GB/s', bandwidthGB: 22.4
    },
    storage: {
      type: 'HDD', size: '20 GB detachable HDD', sizeGB: 20,
      expandable: 'Yes — proprietary HDD / memory unit + USB'
    },
    media: {
      format: 'DVD (dual-layer) disc + digital',
      discDrive: true,
      detail: 'Optional HD DVD drive add-on'
    },
    resolution: '720p / 1080p (upscaled)',
    backwardCompat: 'Original Xbox (partial, emulated)',
    online: 'Xbox Live',
    color: 0xe8e8e6,
    shape: 'x360'
  },

  /* =========================== NINTENDO ============================ */
  {
    id: 'switch2',
    name: 'Nintendo Switch 2',
    brand: 'Nintendo',
    generation: 9,
    year: 2025,
    price: 449,
    cpu: {
      model: 'Nvidia Tegra custom (T239)',
      arch: 'ARM (8× Cortex-A78C)',
      cores: 8, threads: 8,
      clock: '~1.1 GHz', clockGHz: 1.1
    },
    gpu: {
      model: 'Nvidia Ampere custom',
      tflops: 1.71,
      clock: '~1 GHz docked (est.)'
    },
    ram: {
      size: '12 GB', sizeGB: 12, type: 'LPDDR5X',
      bandwidth: '102 GB/s (docked)', bandwidthGB: 102
    },
    storage: {
      type: 'UFS', size: '256 GB internal', sizeGB: 256,
      expandable: 'Yes — microSD Express'
    },
    media: {
      format: 'Game Card (cartridge) + digital',
      discDrive: false,
      detail: 'No optical drive; some titles ship as "Game-Key Cards"'
    },
    resolution: 'Up to 4K docked / 1080p @ 120 Hz handheld, HDR',
    backwardCompat: 'Nintendo Switch (most titles)',
    online: 'Nintendo Switch Online',
    color: 0x2b2b30,
    shape: 'switch2'
  },
  {
    id: 'switch',
    name: 'Nintendo Switch',
    brand: 'Nintendo',
    generation: 8,
    year: 2017,
    price: 299,
    cpu: {
      model: 'Nvidia Tegra X1',
      arch: 'ARM (4× Cortex-A57)',
      cores: 4, threads: 4,
      clock: '1.02 GHz (docked)', clockGHz: 1.02
    },
    gpu: {
      model: 'Nvidia Maxwell (GM20B)',
      tflops: 0.393,
      clock: '768 MHz docked / 307.2 MHz handheld'
    },
    ram: {
      size: '4 GB', sizeGB: 4, type: 'LPDDR4',
      bandwidth: '25.6 GB/s', bandwidthGB: 25.6
    },
    storage: {
      type: 'eMMC', size: '32 GB internal', sizeGB: 32,
      expandable: 'Yes — microSDXC'
    },
    media: {
      format: 'Game Card (cartridge) + digital',
      discDrive: false,
      detail: 'No optical drive; hybrid home/handheld console'
    },
    resolution: '1080p docked / 720p handheld',
    backwardCompat: 'None',
    online: 'Nintendo Switch Online',
    color: 0x1c1c1f,
    shape: 'switch'
  },
  {
    id: 'wii',
    name: 'Nintendo Wii',
    brand: 'Nintendo',
    generation: 7,
    year: 2006,
    price: 249,
    cpu: {
      model: 'IBM "Broadway"',
      arch: 'PowerPC',
      cores: 1, threads: 1,
      clock: '729 MHz', clockGHz: 0.729
    },
    gpu: {
      model: 'ATI "Hollywood"',
      tflops: 0.012,
      clock: '243 MHz'
    },
    ram: {
      size: '88 MB', sizeGB: 0.086, type: '24 MB 1T-SRAM + 64 MB GDDR3',
      bandwidth: '3.9 GB/s', bandwidthGB: 3.9
    },
    storage: {
      type: 'Flash', size: '512 MB internal flash', sizeGB: 0.5,
      expandable: 'Yes — SD / SDHC card'
    },
    media: {
      format: 'Wii Optical Disc (DVD-based)',
      discDrive: true,
      detail: 'Reads 12 cm Wii discs and 8 cm GameCube discs'
    },
    resolution: '480p (EDTV/HDTV)',
    backwardCompat: 'GameCube (discs + controllers)',
    online: 'Nintendo Wi-Fi Connection / WiiConnect24',
    color: 0xf2f2f0,
    shape: 'wii'
  },
  {
    id: 'gamecube',
    name: 'Nintendo GameCube',
    brand: 'Nintendo',
    generation: 6,
    year: 2001,
    price: 199,
    cpu: {
      model: 'IBM "Gekko"',
      arch: 'PowerPC',
      cores: 1, threads: 1,
      clock: '485 MHz', clockGHz: 0.485
    },
    gpu: {
      model: 'ATI "Flipper"',
      tflops: 0.0097,
      clock: '162 MHz'
    },
    ram: {
      size: '40 MB', sizeGB: 0.039, type: '24 MB 1T-SRAM + 16 MB DRAM',
      bandwidth: '2.6 GB/s', bandwidthGB: 2.6
    },
    storage: {
      type: 'Memory card', size: 'Memory Card (up to 16 MB / 251 blocks)', sizeGB: 0.016,
      expandable: 'Swappable memory cards'
    },
    media: {
      format: 'miniDVD (8 cm proprietary optical, 1.5 GB)',
      discDrive: true,
      detail: 'Compact proprietary discs to deter piracy'
    },
    resolution: '480i / 480p',
    backwardCompat: 'None (Game Boy Player add-on)',
    online: 'Broadband/Modem Adapter (very limited)',
    color: 0x4b3b8f,
    shape: 'gamecube'
  },

  /* ============================= SEGA ============================= */
  {
    id: 'dreamcast',
    name: 'Sega Dreamcast',
    brand: 'Sega',
    generation: 6,
    year: 1999,
    price: 199,
    priceNote: '$199 (NA, 1999)',
    cpu: {
      model: 'Hitachi SH-4',
      arch: 'SuperH RISC (128-bit FPU)',
      cores: 1, threads: 1,
      clock: '200 MHz', clockGHz: 0.2
    },
    gpu: {
      model: 'NEC/VideoLogic PowerVR2 (CLX2)',
      tflops: 0.0034,
      clock: '100 MHz'
    },
    ram: {
      size: '26 MB', sizeGB: 0.025, type: '16 MB main + 8 MB video + 2 MB sound',
      bandwidth: '0.8 GB/s', bandwidthGB: 0.8
    },
    storage: {
      type: 'Memory card', size: 'VMU (128 KB visual memory unit)', sizeGB: 0.000122,
      expandable: 'Swappable VMU cards'
    },
    media: {
      format: 'GD-ROM (proprietary ~1.2 GB optical)',
      discDrive: true,
      detail: 'First console with a built-in modem for online play'
    },
    resolution: '480i / 480p (VGA)',
    backwardCompat: 'None',
    online: 'Built-in 56k modem (SegaNet / Dreamarena)',
    color: 0xe6e4dc,
    shape: 'dreamcast'
  }
];

/* Brand accent colors used across the UI + 3D LED accents */
const BRAND_COLORS = {
  Sony:      '#2e6cff',
  Microsoft: '#4caf50',
  Nintendo:  '#e60012',
  Sega:      '#ff7b00'
};

/* Generation labels for grouping / filtering */
const GENERATIONS = {
  6: '6th Gen (1998–2001)',
  7: '7th Gen (2005–2006)',
  8: '8th Gen (2012–2017)',
  9: '9th Gen (2020–2025)'
};

/*
 * Power score: cross-generation console power spans ~4 orders of magnitude,
 * so a raw TFLOPS bar would render every pre-2010 console as invisible.
 * We use a log-weighted blend of GPU throughput, RAM and memory bandwidth,
 * normalized so the most powerful console in the set scores 100.
 */
function computePowerScore(c) {
  const gpu = Math.log10(c.gpu.tflops * 1000 + 1);      // GFLOPS, log scale
  const ram = Math.log10(c.ram.sizeGB * 1024 + 1);      // MB, log scale
  const bw  = Math.log10(c.ram.bandwidthGB + 1);
  return gpu * 5 + ram * 2 + bw * 1.5;
}

/* Attach a normalized 0–100 score to every console (100 = strongest overall) */
(function normalizePowerScores() {
  const raw = CONSOLES.map(computePowerScore);
  const max = Math.max(...raw);
  CONSOLES.forEach((c, i) => { c.powerScore = Math.round((raw[i] / max) * 100); });
})();

function getConsoleById(id) {
  return CONSOLES.find(c => c.id === id);
}
