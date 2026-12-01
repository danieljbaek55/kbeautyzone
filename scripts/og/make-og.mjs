// One-off: renders public/og.png (1200×630 share card). Re-run with: node scripts/og/make-og.mjs
import sharp from 'sharp';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#f7f2ea"/>
  <rect x="40" y="40" width="1120" height="550" fill="none" stroke="#cbbba3" stroke-width="2"/>
  <text x="600" y="250" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="88" letter-spacing="10" fill="#2b2620">K·BEAUTY ZONE</text>
  <text x="600" y="310" text-anchor="middle" font-family="AppleMyungjo, 'Noto Serif KR', serif" font-size="26" letter-spacing="14" fill="#9a7b4f">케이뷰티존</text>
  <line x1="540" y1="360" x2="660" y2="360" stroke="#9a7b4f" stroke-width="2"/>
  <text x="600" y="420" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="40" fill="#8c2f2f">Korean beauty, in person.</text>
  <text x="600" y="480" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="20" letter-spacing="5" fill="#6b5f50">INSIDE H MART · FAIRFAX · CENTREVILLE · ELLICOTT CITY · FREDERICK</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile(new URL('../../public/og.png', import.meta.url).pathname);
console.log('wrote public/og.png');
