// Copies the 3D Fluent Emoji images we use from node_modules into assets/products.
// Run with: npm run copy-images
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'node_modules', '@lobehub', 'fluent-emoji-3d', 'assets');
const DEST = path.join(__dirname, '..', 'assets', 'products');

// codepoint -> what we use it for
const FILES = {
  '1f964': 'drink',
  '1f95b': 'milk',
  '1f95a': 'egg',
  '1f35e': 'bread',
  '1f50b': 'battery',
  '1f9fc': 'soap',
  '1f37f': 'popcorn (snacks)',
  '1f9f4': 'lotion bottle (shampoo)',
  '1f3ea': 'shop',
  '1f3e0': 'home',
  '1f3e2': 'office',
  '1f3cb-fe0f': 'weight lifter (gym)',
  '1f4cd': 'pin',
  '2705': 'check',
  '1f6cd-fe0f': 'shopping bags',
};

fs.mkdirSync(DEST, { recursive: true });
for (const [code, label] of Object.entries(FILES)) {
  const from = path.join(SRC, `${code}.webp`);
  const to = path.join(DEST, `${code}.webp`);
  if (!fs.existsSync(from)) {
    console.error(`Missing ${code}.webp (${label}) in @lobehub/fluent-emoji-3d`);
    process.exitCode = 1;
    continue;
  }
  fs.copyFileSync(from, to);
  console.log(`copied ${code}.webp  (${label})`);
}
