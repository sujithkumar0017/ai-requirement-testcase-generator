const fs = require('fs');
let code = fs.readFileSync('server/explorationService.ts', 'utf-8');
code = code.replace(/\\`\\\${inputType\} input\\`/g, '`${inputType} input`');
code = code.replace(/\\`/g, '`');
fs.writeFileSync('server/explorationService.ts', code);
