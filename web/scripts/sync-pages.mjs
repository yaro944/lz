import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(__dirname, '..');
const distDir = path.join(webDir, 'dist');
const repoRoot = path.resolve(webDir, '..');

function copyRecursive(src, dst) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const child of fs.readdirSync(src)) {
      copyRecursive(path.join(src, child), path.join(dst, child));
    }
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

for (const stale of ['assets', 'docs', 'images', 'index.html']) {
  fs.rmSync(path.join(repoRoot, stale), { recursive: true, force: true });
}

for (const entry of fs.readdirSync(distDir)) {
  copyRecursive(path.join(distDir, entry), path.join(repoRoot, entry));
}

fs.writeFileSync(path.join(repoRoot, '.nojekyll'), '');
console.log('Synced web/dist -> repository root for GitHub Pages.');
