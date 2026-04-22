import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const INPUT_DIR = 'C:/Users/oashr/Documents/popp';
const OUTPUT_DIR = 'C:/Users/oashr/Documents/Mattress_Website/product-images';

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ULTRA-TIGHT crops — top surface of mattress ONLY, eliminating sides/floor/plastic edges
const imageConfigs = [
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.11 AM.jpeg',
    name: 'pillowtop-twin-angle',
    // Mattress from 3/4 angle with stack behind - crop to just the top+side profile
    crop: { left: 0.05, top: 0.22, width: 0.80, height: 0.32 },
    type: 'white',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.12 AM.jpeg',
    name: 'pillowtop-queen-top',
    // Top-down white surface - crop to just the quilted top
    crop: { left: 0.06, top: 0.16, width: 0.88, height: 0.35 },
    type: 'white',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.12 AM (1).jpeg',
    name: 'pillowtop-queen-front',
    // Front view showing thickness - just the profile band
    crop: { left: 0.04, top: 0.20, width: 0.92, height: 0.35 },
    type: 'white',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.12 AM (2).jpeg',
    name: 'pillowtop-twin-side',
    // Side view landscape - good angle, crop tight
    crop: { left: 0.08, top: 0.22, width: 0.82, height: 0.42 },
    type: 'white',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.12 AM (3).jpeg',
    name: 'floral-dark-corner',
    // Dark floral corner - crop to surface pattern
    crop: { left: 0.06, top: 0.28, width: 0.82, height: 0.32 },
    type: 'dark',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.13 AM.jpeg',
    name: 'floral-dark-front',
    // Dark floral front view
    crop: { left: 0.06, top: 0.22, width: 0.86, height: 0.36 },
    type: 'dark',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.13 AM (1).jpeg',
    name: 'floral-dark-full',
    // Dark floral full view from above
    crop: { left: 0.05, top: 0.20, width: 0.90, height: 0.36 },
    type: 'dark',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.13 AM (2).jpeg',
    name: 'floral-dark-warehouse',
    // Dark floral with warehouse - tight on mattress body
    crop: { left: 0.05, top: 0.22, width: 0.90, height: 0.34 },
    type: 'dark',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.13 AM (3).jpeg',
    name: 'floral-dark-angle',
    // Dark floral angled view
    crop: { left: 0.06, top: 0.20, width: 0.86, height: 0.38 },
    type: 'dark',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.13 AM (4).jpeg',
    name: 'pillowtop-side-detail',
    // White pillowtop side - crop to mattress body
    crop: { left: 0.06, top: 0.18, width: 0.86, height: 0.36 },
    type: 'white',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.13 AM (5).jpeg',
    name: 'pillowtop-queen-34',
    // White 3/4 view - crop to top surface
    crop: { left: 0.04, top: 0.20, width: 0.92, height: 0.34 },
    type: 'white',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.14 AM.jpeg',
    name: 'pillowtop-king-wide',
    // Wide king view - tight on mattress
    crop: { left: 0.04, top: 0.20, width: 0.92, height: 0.38 },
    type: 'white',
  },
  {
    file: 'WhatsApp Image 2026-03-30 at 1.00.14 AM (1).jpeg',
    name: 'pillowtop-twin-compact',
    // Compact twin - tight crop
    crop: { left: 0.08, top: 0.22, width: 0.82, height: 0.36 },
    type: 'white',
  },
];

const FINAL_W = 1200;
const FINAL_H = 800;

function createGradientBg(w, h, type) {
  if (type === 'dark') {
    return Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bg" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stop-color="#faf7f4"/>
          <stop offset="100%" stop-color="#e8e2db"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
    </svg>`);
  }
  return Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg" cx="50%" cy="45%" r="70%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#ebedf0"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)"/>
  </svg>`);
}

function createSoftShadow(w, h) {
  return Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="blur"><feGaussianBlur stdDeviation="8"/></filter>
      <radialGradient id="sh" cx="50%" cy="88%" rx="42%" ry="8%">
        <stop offset="0%" stop-color="black" stop-opacity="0.15"/>
        <stop offset="100%" stop-color="black" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#sh)"/>
  </svg>`);
}

function createEdgeFade(w, h) {
  // Feathered edges to blend mattress into background seamlessly
  return Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="white" stop-opacity="0.7"/>
        <stop offset="8%" stop-color="white" stop-opacity="0"/>
        <stop offset="92%" stop-color="white" stop-opacity="0"/>
        <stop offset="100%" stop-color="white" stop-opacity="0.7"/>
      </linearGradient>
      <linearGradient id="fadeT" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="white" stop-opacity="0.5"/>
        <stop offset="6%" stop-color="white" stop-opacity="0"/>
        <stop offset="94%" stop-color="white" stop-opacity="0"/>
        <stop offset="100%" stop-color="white" stop-opacity="0.6"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#fadeL)"/>
    <rect width="100%" height="100%" fill="url(#fadeT)"/>
  </svg>`);
}

async function processImage(config) {
  const inputPath = path.join(INPUT_DIR, config.file);
  const outputWebp = path.join(OUTPUT_DIR, `${config.name}.webp`);
  const outputJpg = path.join(OUTPUT_DIR, `${config.name}.jpg`);

  const metadata = await sharp(inputPath).metadata();
  const w = metadata.width;
  const h = metadata.height;

  const cropLeft = Math.round(w * config.crop.left);
  const cropTop = Math.round(h * config.crop.top);
  const cropWidth = Math.min(Math.round(w * config.crop.width), w - cropLeft);
  const cropHeight = Math.min(Math.round(h * config.crop.height), h - cropTop);

  // Step 1: Crop ultra-tight
  let buf = await sharp(inputPath)
    .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
    .toBuffer();

  // Step 2: Median filter to smooth plastic wrinkle texture (3px radius)
  buf = await sharp(buf).median(3).toBuffer();

  // Step 3: Aggressive color correction
  if (config.type === 'white') {
    // BLOW OUT whites — plastic reflections vanish into pure white
    buf = await sharp(buf)
      .gamma(2.6)                          // Massive shadow lift
      .modulate({
        brightness: 1.55,                  // Push everything bright
        saturation: 0.45,                  // Kill all color cast
      })
      .linear(1.3, 20)                    // Crush highlights to white
      .normalize()
      .toBuffer();

    // Second pass: further flatten the top surface
    buf = await sharp(buf)
      .modulate({ brightness: 1.15 })
      .toBuffer();
  } else {
    // Dark floral: enhance pattern, reduce sheen
    buf = await sharp(buf)
      .gamma(1.5)
      .modulate({
        brightness: 1.25,
        saturation: 1.2,                   // Make gold pattern pop
      })
      .normalize()
      .linear(1.05, 8)
      .toBuffer();
  }

  // Step 4: Smart sharpen — recover detail lost from median blur
  buf = await sharp(buf)
    .sharpen({ sigma: 1.5, m1: 0.8, m2: 2.5 })
    .toBuffer();

  // Step 5: Resize for final canvas
  const targetW = Math.round(FINAL_W * 0.82);
  const targetH = Math.round(FINAL_H * 0.68);

  buf = await sharp(buf)
    .resize(targetW, targetH, { fit: 'inside', withoutEnlargement: false })
    .toBuffer();

  const resizedMeta = await sharp(buf).metadata();
  const mW = resizedMeta.width;
  const mH = resizedMeta.height;

  // Step 6: Feather edges of mattress image to blend into background
  const edgeFade = createEdgeFade(mW, mH);
  buf = await sharp(buf)
    .composite([{ input: edgeFade, blend: 'over' }])
    .toBuffer();

  // Step 7: Compose onto clean background
  const bg = createGradientBg(FINAL_W, FINAL_H, config.type);
  const shadow = createSoftShadow(FINAL_W, FINAL_H);

  const mLeft = Math.round((FINAL_W - mW) / 2);
  const mTop = Math.round((FINAL_H - mH) / 2);

  const final = await sharp(bg)
    .resize(FINAL_W, FINAL_H)
    .composite([
      { input: shadow, blend: 'over' },
      { input: buf, left: mLeft, top: Math.max(0, mTop), blend: 'over' },
    ])
    .toBuffer();

  await sharp(final).webp({ quality: 90, effort: 6 }).toFile(outputWebp);
  await sharp(final).jpeg({ quality: 92, mozjpeg: true }).toFile(outputJpg);

  const s1 = fs.statSync(outputWebp).size;
  const s2 = fs.statSync(outputJpg).size;
  console.log(`  ✓ ${config.name} → WebP: ${(s1/1024).toFixed(0)}KB | JPG: ${(s2/1024).toFixed(0)}KB`);
}

async function main() {
  console.log(`Processing ${imageConfigs.length} images — studio grade...\n`);
  for (const c of imageConfigs) {
    try { await processImage(c); }
    catch (e) { console.error(`  ✗ ${c.name}: ${e.message}`); }
  }
  console.log(`\n✓ Done → ${OUTPUT_DIR}`);
}

main();
