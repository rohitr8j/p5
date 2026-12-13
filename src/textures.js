import * as THREE from 'three';

export const FLAVORS = {
  kokum: {
    id: 'kokum',
    name: 'KOKUM COLA',
    hindi: 'कोकम मसाला',
    subtitle: 'Konkan Kokum · Roasted Jeera · Spiced Cola',
    liquidColor: 0xc91b14,
    glassTint: 0xffe8e2,
    cardBg: '#b81d24',
    cardText: '#f4f2ea',
    labelAccent: '#111510',
    labelSecondary: '#7fff00',
    tagline: 'BOLD, TANGY & UNAPOLOGETICALLY DESI',
    fizzLevel: 5,
    spiceLevel: 4,
    notes: 'Sun-dried Ratnagiri kokum petals steeped with crushed black pepper, ginger root, and caramelized jaggery fizz.',
    serve: 'Over crushed ice with a wedge of Gondhoraj lime and a pinch of kala namak.',
  },
  nimbu: {
    id: 'nimbu',
    name: 'NIMBU BANTA',
    hindi: 'नींबू बंटा',
    subtitle: 'Gondhoraj Lime · Kala Namak · Crushed Mint',
    liquidColor: 0x5ee600,
    glassTint: 0xd8ffb0,
    cardBg: '#7fff00',
    cardText: '#111510',
    labelAccent: '#111510',
    labelSecondary: '#7fff00',
    tagline: 'OLD DELHI STREETS IN A GLASS BOTTLE',
    fizzLevel: 5,
    spiceLevel: 3,
    notes: 'Hand-pressed aromatic Bengal lime, roasted cumin seeds, Himalayan pink salt, and crisp icy carbonation.',
    serve: 'Straight from the bottle after a loud swing-top pop, or in a chilled cutting glass.',
  },
  kalakhatta: {
    id: 'kalakhatta',
    name: 'KALA KHATTA',
    hindi: 'काला खट्टा',
    subtitle: 'Wild Jamun · Kokum · Chaat Masala Fizz',
    liquidColor: 0x62176b,
    glassTint: 0xf1def5,
    cardBg: '#5b1e5d',
    cardText: '#f4f2ea',
    labelAccent: '#7c1d7e',
    labelSecondary: '#7fff00',
    tagline: 'NOSTALGIC CHUSKI, GROWN-UP REBELLION',
    fizzLevel: 4,
    spiceLevel: 4,
    notes: 'Velvety purple jamun pulp balanced with tangy tamarind, dry mango amchur, and sparkling mountain water.',
    serve: 'Over a big crystal cube with a salted chili-lime rim.',
  },
  jeera: {
    id: 'jeera',
    name: 'MASALA JEERA',
    hindi: 'मसाला जीरा',
    subtitle: 'Slow-Roasted Cumin · Ginger · Black Salt',
    liquidColor: 0xb86b1b,
    glassTint: 0xfaebd7,
    cardBg: '#d97a2b',
    cardText: '#f4f2ea',
    labelAccent: '#b85314',
    labelSecondary: '#1a1a1a',
    tagline: 'THE ULTIMATE AFTER-FEAST SPARK',
    fizzLevel: 5,
    spiceLevel: 5,
    notes: 'Warm, earthy Nagauri cumin roasted in small batches and bright fresh ginger heat.',
    serve: 'Ice cold with fresh coriander sprig and lemon twist.',
  },
  gulab: {
    id: 'gulab',
    name: 'GULAB GULKAND',
    hindi: 'गुलाब गुलकंद',
    subtitle: 'Kannauj Damask Rose · Cardamom · Sparkling Water',
    liquidColor: 0xe6456b,
    glassTint: 0xffe4ec,
    cardBg: '#d93860',
    cardText: '#f4f2ea',
    labelAccent: '#d93860',
    labelSecondary: '#1a1a1a',
    tagline: 'ROYAL FLORAL FIZZ WITH A REBEL TWIST',
    fizzLevel: 4,
    spiceLevel: 2,
    notes: 'Fragrant Kannauj rose petals, crushed green elaichi, and a crisp dry botanical finish.',
    serve: 'Chilled in a tall tulip glass with dried rose petals.',
  },
  aampanna: {
    id: 'aampanna',
    name: 'AAM PANNA',
    hindi: 'आम पन्ना',
    subtitle: 'Charred Raw Mango · Pudina · Rock Salt',
    liquidColor: 0x7cb52d,
    glassTint: 0xe6f7d4,
    cardBg: '#2e6b3e',
    cardText: '#f4f2ea',
    labelAccent: '#2e6b3e',
    labelSecondary: '#fe3e29',
    tagline: 'SUMMER HEAT, PROPERLY DEFEATED',
    fizzLevel: 4,
    spiceLevel: 3,
    notes: 'Fire-roasted green kairi mango blended with garden mint, black pepper, and crisp bubbles.',
    serve: 'Over plenty of ice with a pinch of roasted jeera.',
  },
};

function drawLotusCrest(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;

  // Center petal
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(16, -12, 0, 12);
  ctx.quadraticCurveTo(-16, -12, 0, -34);
  ctx.fill();

  // Left & Right inner petals
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(dir * 26, -2, dir * 28, -24);
    ctx.quadraticCurveTo(dir * 10, -18, 0, 10);
    ctx.fill();

    // Outer petals
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(dir * 34, 8, dir * 44, -8);
    ctx.quadraticCurveTo(dir * 22, -4, 0, 12);
    ctx.fill();
  }

  // Base horizontal diamond ornament
  ctx.beginPath();
  ctx.moveTo(-48, 18);
  ctx.lineTo(48, 18);
  ctx.stroke();
  ctx.restore();
}

function drawScallopBorder(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(x, y, w, h);

  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);

  // Indian arch / corner medallions
  const corners = [
    [x + 12, y + 12],
    [x + w - 12, y + 12],
    [x + 12, y + h - 12],
    [x + w - 12, y + h - 12],
  ];
  ctx.fillStyle = color;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top & bottom dotted jaali line
  const step = 28;
  for (let px = x + 36; px <= x + w - 36; px += step) {
    ctx.beginPath();
    ctx.arc(px, y + 26, 3.2, 0, Math.PI * 2);
    ctx.arc(px, y + h - 26, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Creates a crisp 2048x1024 vintage Indian soda bottle label CanvasTexture
 * mapped onto the GLTF's `Cylinder` wrap-around label mesh.
 */
export function createBottleLabelTexture(flavorKey = 'kokum') {
  const flavor = FLAVORS[flavorKey] || FLAVORS.kokum;
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Transparent background so glass shows above & below the label band
  ctx.clearRect(0, 0, width, height);

  // Label band coordinates (centered vertically)
  const bandY = 120;
  const bandH = 784;

  // Khadi cream paper base
  ctx.fillStyle = '#f4f2ea';
  ctx.fillRect(0, bandY, width, bandH);

  // Subtle warm paper grain
  for (let i = 0; i < 2400; i++) {
    const gx = Math.random() * width;
    const gy = bandY + Math.random() * bandH;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(26,26,26,0.025)' : 'rgba(254,62,41,0.02)';
    ctx.fillRect(gx, gy, 3, 2);
  }

  // Top & bottom electric lime trim strips
  ctx.fillStyle = '#7fff00';
  ctx.fillRect(0, bandY, width, 22);
  ctx.fillRect(0, bandY + bandH - 22, width, 22);

  // FRONT PANEL (centered around u = 0.5 -> x = 1024)
  const frontW = 860;
  const frontX = (width - frontW) / 2;
  drawScallopBorder(ctx, frontX, bandY + 34, frontW, bandH - 68, flavor.labelAccent);

  // Lotus crest at top of front label
  drawLotusCrest(ctx, width / 2, bandY + 128, 1.05, flavor.labelAccent);

  // Est. 1954 & Devanagari header
  ctx.fillStyle = '#1a1a1a';
  ctx.font = '700 28px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EST. 1954  ·  बवाल  ·  BHARAT', width / 2, bandY + 196);

  // Main tilted BAWAAL wordmark
  ctx.save();
  ctx.translate(width / 2, bandY + 365);
  ctx.rotate(-0.06);
  ctx.fillStyle = flavor.labelAccent;
  ctx.font = '700 205px "Teko", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAWAAL', 0, 0);

  // ® mark
  ctx.font = '700 44px "Space Mono", monospace';
  ctx.fillText('®', 295, -58);
  ctx.restore();

  // Flavor banner pill
  const pillW = 540;
  const pillH = 88;
  const pillX = (width - pillW) / 2;
  const pillY = bandY + 478;
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 44);
  ctx.fill();

  ctx.fillStyle = '#f4f2ea';
  ctx.font = '700 54px "Teko", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(flavor.name, width / 2, pillY + pillH / 2 + 3);

  // Hindi flavor subtitle
  ctx.fillStyle = flavor.labelAccent;
  ctx.font = '700 40px "Teko", sans-serif';
  ctx.fillText(`${flavor.hindi}  ·  THE DESI FIZZ`, width / 2, bandY + 622);

  // Bottom micro copy
  ctx.fillStyle = '#1a1a1a';
  ctx.font = '700 22px "Space Mono", monospace';
  ctx.fillText('OLD DELHI · BOMBAY · 275 ML RETURNABLE GLASS', width / 2, bandY + 690);

  // BACK PANEL (split across x = 0..420 and x = 1628..2048 so it wraps seamlessly!)
  const drawBackStamp = (cx) => {
    ctx.save();
    ctx.fillStyle = flavor.labelAccent;
    ctx.strokeStyle = flavor.labelAccent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, bandY + bandH / 2, 175, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, bandY + bandH / 2, 155, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '700 56px "Teko", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DESI BANTA', cx, bandY + bandH / 2 - 42);
    ctx.fillStyle = '#1a1a1a';
    ctx.font = '700 24px "Space Mono", monospace';
    ctx.fillText('CRAFTED IN INDIA', cx, bandY + bandH / 2 + 8);
    ctx.fillText('POP · FIZZ · REVOLT', cx, bandY + bandH / 2 + 48);
    ctx.fillStyle = flavor.labelAccent;
    ctx.font = '700 36px "Teko", sans-serif';
    ctx.fillText('बवाल © 1954', cx, bandY + bandH / 2 + 102);
    ctx.restore();
  };

  drawBackStamp(235);
  drawBackStamp(width - 235);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a crisp 512x512 porcelain cap top emblem texture (`tapon.001`).
 */
export function createCapTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f4f2ea';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#7fff00';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#111510';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 180, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#111510';
  ctx.font = '700 105px "Teko", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAWAAL', size / 2, size / 2 - 14);

  ctx.fillStyle = '#1a1a1a';
  ctx.font = '700 32px "Space Mono", monospace';
  ctx.fillText('EST. 1954', size / 2, size / 2 + 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Subtle procedural glass micro-scratch normal map for authentic specular sheen.
 */
export function createGlassNormalTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Neutral normal (128, 128, 255)
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, size, size);

  // Subtle condensation droplets + micro scratches
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1.5 + Math.random() * 4.5;
    const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.2, x, y, r);
    grad.addColorStop(0, 'rgb(152, 152, 255)');
    grad.addColorStop(1, 'rgb(128, 128, 255)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.needsUpdate = true;
  return texture;
}
