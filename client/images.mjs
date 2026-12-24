// Makes the small copy of every picture in public/img that phones download. Runs before "dev" and "build".
import fs from 'node:fs';
import sharp from 'sharp';

const from = 'public/img';
const to = 'public/img/sm';
fs.mkdirSync(to, { recursive: true });
let made = 0;
for (const name of fs.readdirSync(from).filter((f) => f.endsWith('.webp'))) {
  const [src, out] = [`${from}/${name}`, `${to}/${name}`];
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue;
  const { width, height } = await sharp(src).metadata();
  await sharp(src).resize({ width: width > height ? 800 : 480, withoutEnlargement: true }).webp({ quality: 74, effort: 6 }).toFile(out);
  made += 1;
}
if (made) console.log(`Made ${made} small pictures`);
