#!/usr/bin/env node

/**
 * Generate placeholder icons for the extension
 * Creates simple SVG-based icons in different sizes
 */

const fs = require('fs');
const path = require('path');

// SVG icon template with the download symbol
const createSVG = (
  size,
) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <defs>
    <style>
      .icon-bg { fill: #0088cc; }
      .icon-fg { fill: white; }
    </style>
  </defs>
  <!-- Background -->
  <rect class="icon-bg" width="${size}" height="${size}" rx="${size * 0.1}"/>
  <!-- Download arrow -->
  <path class="icon-fg" d="M ${size * 0.5} ${size * 0.2} L ${size * 0.5} ${size * 0.6} M ${size * 0.35} ${size * 0.5} L ${size * 0.5} ${size * 0.65} L ${size * 0.65} ${size * 0.5}"/>
  <!-- Download line -->
  <line class="icon-fg" x1="${size * 0.3}" y1="${size * 0.75}" x2="${size * 0.7}" y2="${size * 0.75}" stroke="white" stroke-width="${size * 0.05}"/>
</svg>`;

const sizes = [16, 48, 128, 256];
const iconDir = __dirname;

// Ensure directory exists
if (!fs.existsSync(iconDir)) {
  fs.mkdirSync(iconDir, { recursive: true });
}

console.log('📦 Generating placeholder icons...\n');

sizes.forEach((size) => {
  const svg = createSVG(size);
  const fileName = `icon-${size}.svg`;
  const filePath = path.join(iconDir, fileName);

  fs.writeFileSync(filePath, svg);
  console.log(`✅ Generated ${fileName} (${size}x${size})`);
});

console.log('\n✨ Icons generated successfully!');
console.log('Note: These are placeholder SVG icons.');
console.log('For production, replace with proper PNG icons.\n');
