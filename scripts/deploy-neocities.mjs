import fs from 'node:fs';
import path from 'node:path';

const apiKey = process.env.NEOCITIES_API_KEY?.trim();
if (!apiKey) {
  console.error(
    'Missing NEOCITIES_API_KEY environment variable.\n' +
      'Run with: NEOCITIES_API_KEY="your_key" npm run deploy:neocities'
  );
  process.exit(1);
}

const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error('dist/ folder not found. Run "npm run build" first.');
  process.exit(1);
}

const ALLOWED_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.css',
  '.js',
  '.json',
  '.svg',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.ico',
  '.woff',
  '.woff2',
  '.txt',
  '.xml',
]);

function collectFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.resolve(dir, entry.name);
    if (!fullPath.startsWith(distDir + path.sep)) continue;
    const relativePath = path.relative(distDir, fullPath).split(path.sep).join('/');
    if (relativePath === 'assets/aistudio' || relativePath.startsWith('assets/aistudio/')) {
      continue;
    }
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (ALLOWED_EXTENSIONS.has(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

const files = collectFiles(distDir);
if (files.length === 0) {
  console.error('No built files found inside dist/.');
  process.exit(1);
}

console.log(`Uploading ${files.length} files to Neocities...`);

const form = new FormData();
for (const filePath of files) {
  const relativePath = path.relative(distDir, filePath).split(path.sep).join('/');
  console.log(`  - ${relativePath}`);
  const buffer = fs.readFileSync(filePath);
  form.append(relativePath, new Blob([buffer]), path.basename(filePath));
}

const response = await fetch('https://neocities.org/api/upload', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${apiKey}`,
  },
  body: form,
});

const result = await response.json().catch(() => ({}));
if (!response.ok || result.result === 'error') {
  console.error('Neocities upload failed:', result.message || response.statusText);
  process.exit(1);
}

console.log('Upload complete:', result.message || 'Your Neocities site is live.');
