import fs from 'fs';
let code = fs.readFileSync('src/types/index.ts', 'utf-8');
code = code.replace('min(1)', 'min(0)');
fs.writeFileSync('src/types/index.ts', code);
