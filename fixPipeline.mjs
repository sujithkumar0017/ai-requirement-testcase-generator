import fs from 'fs';
let code = fs.readFileSync('src/types/pipeline.ts', 'utf-8');

if(code.includes('ApplicationSnapshot {') && !code.includes('textContent?')) {
  code = code.replace(
    'stats?: {',
    'textContent?: string;\n  stats?: {'
  );
  fs.writeFileSync('src/types/pipeline.ts', code);
}
