// Gera a imagem Open Graph 1200×630 a partir da foto real e do logo (sem IA). Roda: node scripts/og.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const foto = 'src/assets/fotos/mario-schmidt-ao-lado-do-carro.jpg';
await mkdir('public/og', { recursive: true });
const base = await sharp(foto).resize(1200, 630, { fit: 'cover', position: 'attention' }).toBuffer();
const sombra = Buffer.from(`<svg width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#111417" stop-opacity=".92"/><stop offset=".6" stop-color="#111417" stop-opacity=".2"/><stop offset="1" stop-color="#111417" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><rect x="72" y="438" width="300" height="10" fill="#C9A24B" transform="skewX(-11)"/></svg>`);
const logo = await sharp('public/logos/mario-schmidt-logo-branco.svg').resize({ width: 520 }).toBuffer();
await sharp(base).composite([{ input: sombra }, { input: logo, left: 72, top: 300 }]).jpeg({ quality: 86 }).toFile('public/og/mario-schmidt.jpg');
console.log('public/og/mario-schmidt.jpg gerado');
