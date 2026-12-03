// Renders the app icon + splash PNGs into /assets (then `capacitor-assets generate --android` makes every Android size).
// Run: node scripts/make-assets.js   (needs devDependency sharp via @capacitor/assets)
const sharp = require('sharp'), fs = require('fs');
fs.mkdirSync('assets', { recursive: true });
const defs = `<defs>
 <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14264d"/><stop offset="1" stop-color="#070b17"/></linearGradient>
 <linearGradient id="gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3bd5ff"/><stop offset="1" stop-color="#14e07a"/></linearGradient></defs>`;
const logo = (s = 1) => `<g transform="translate(512 512) scale(${s}) translate(-512 -512)">
 <polygon points="512,182 798,347 798,677 512,842 226,677 226,347" fill="none" stroke="url(#gr)" stroke-width="46" stroke-linejoin="round"/>
 <polygon points="575,285 385,565 500,565 448,745 645,455 530,455" fill="#ffffff" stroke="#ffffff" stroke-width="14" stroke-linejoin="round"/></g>`;
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`);
(async () => {
  await sharp(svg(1024, 1024, `<rect width="1024" height="1024" fill="url(#bg)"/>${logo(1)}`)).png().toFile('assets/icon-only.png');
  await sharp(svg(1024, 1024, logo(.78))).png().toFile('assets/icon-foreground.png');
  await sharp(svg(1024, 1024, `<rect width="1024" height="1024" fill="url(#bg)"/>`)).png().toFile('assets/icon-background.png');
  for (const n of ['splash', 'splash-dark'])
    await sharp(svg(2732, 2732, `<rect width="2732" height="2732" fill="#070b17"/><g transform="translate(850 850) scale(1)">${logo(1)}</g>`)).png().toFile(`assets/${n}.png`);
  console.log(fs.readdirSync('assets'));
})();
