import fs from 'node:fs';
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
fs.copyFileSync('index.html', 'dist/index.html');
fs.cpSync('src', 'dist/src', { recursive: true });
fs.cpSync('public', 'dist', { recursive: true });
console.log('dist ready');
