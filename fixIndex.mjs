import fs from 'fs';
let code = fs.readFileSync('src/types/index.ts', 'utf-8');

code = code.replace(
  'forms: z.array(FormSnapshotSchema),',
  'forms: z.array(FormSnapshotSchema),\n  textContent: z.string().optional(),'
);
fs.writeFileSync('src/types/index.ts', code);
