/** Generate placeholder PWA icons using Canvas */

const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, '..', 'public', 'icons');

// Ensure directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#1e293b');
  gradient.addColorStop(1, '#0f172a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  
  // Building icon
  const centerX = size / 2;
  const centerY = size / 2;
  const buildingWidth = size * 0.5;
  const buildingHeight = size * 0.6;
  const floorCount = 5;
  const floorHeight = buildingHeight / floorCount;
  
  // Building base
  ctx.fillStyle = '#334155';
  ctx.fillRect(
    centerX - buildingWidth / 2,
    centerY - buildingHeight / 2,
    buildingWidth,
    buildingHeight
  );
  
  // Floors
  for (let i = 0; i < floorCount; i++) {
    const floorY = centerY - buildingHeight / 2 + i * floorHeight;
    const floorColor = i % 2 === 0 ? '#475569' : '#334155';
    
    ctx.fillStyle = floorColor;
    ctx.fillRect(
      centerX - buildingWidth / 2 + 2,
      floorY + 2,
      buildingWidth - 4,
      floorHeight - 4
    );
    
    // Windows
    const windowCount = 3;
    const windowWidth = (buildingWidth - 8) / (windowCount + 1);
    const windowHeight = floorHeight * 0.5;
    
    for (let w = 0; w < windowCount; w++) {
      const windowX = centerX - buildingWidth / 2 + 8 + (w + 1) * windowWidth - windowWidth * 0.6;
      const windowY = floorY + floorHeight * 0.25;
      
      // Random lit/unlit
      ctx.fillStyle = Math.random() > 0.3 ? '#fde047' : '#1e293b';
      ctx.fillRect(windowX, windowY, windowWidth * 0.6, windowHeight);
    }
  }
  
  // Roof
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(centerX - buildingWidth / 2 - 4, centerY - buildingHeight / 2);
  ctx.lineTo(centerX, centerY - buildingHeight / 2 - size * 0.08);
  ctx.lineTo(centerX + buildingWidth / 2 + 4, centerY - buildingHeight / 2);
  ctx.closePath();
  ctx.fill();
  
  // "DC" text
  ctx.fillStyle = '#f1f5f9';
  ctx.font = `bold ${size * 0.12}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DC', centerX, centerY + buildingHeight / 2 + size * 0.1);
  
  // Small tagline
  ctx.fillStyle = '#64748b';
  ctx.font = `${size * 0.05}px Inter, sans-serif`;
  ctx.fillText('Tycoon', centerX, centerY + buildingHeight / 2 + size * 0.18);
  
  // Save
  const buffer = canvas.toBuffer('image/png');
  const filename = `icon-${size}x${size}.png`;
  fs.writeFileSync(path.join(iconsDir, filename), buffer);
  console.log(`Generated ${filename}`);
}

// Generate all sizes
sizes.forEach(generateIcon);

// Generate favicon.ico (32x32)
const faviconCanvas = createCanvas(32, 32);
const fctx = faviconCanvas.getContext('2d');
fctx.fillStyle = '#1e293b';
fctx.fillRect(0, 0, 32, 32);
fctx.fillStyle = '#3b82f6';
fctx.font = 'bold 20px sans-serif';
fctx.textAlign = 'center';
fctx.textBaseline = 'middle';
fctx.fillText('🏢', 16, 18);
fs.writeFileSync(path.join(__dirname, '..', 'public', 'favicon.ico'), faviconCanvas.toBuffer('image/png'));

// Generate apple-touch-icon (180x180)
const appleCanvas = createCanvas(180, 180);
const actx = appleCanvas.getContext('2d');
const ag = actx.createLinearGradient(0, 0, 180, 180);
ag.addColorStop(0, '#1e293b');
ag.addColorStop(1, '#0f172a');
actx.fillStyle = ag;
actx.fillRect(0, 0, 180, 180);
actx.fillStyle = '#3b82f6';
actx.font = 'bold 100px sans-serif';
actx.textAlign = 'center';
actx.textBaseline = 'middle';
actx.fillText('🏢', 90, 95);
fs.writeFileSync(path.join(__dirname, '..', 'public', 'apple-touch-icon.png'), appleCanvas.toBuffer('image/png'));

console.log('All icons generated!');