import fs from 'fs';
let code = fs.readFileSync('src/types/index.ts', 'utf-8');

code = code.replace(
  `dataTest: z.string().optional(),`,
  `dataTest: z.string().nullable().optional(),`
);
fs.writeFileSync('src/types/index.ts', code);
