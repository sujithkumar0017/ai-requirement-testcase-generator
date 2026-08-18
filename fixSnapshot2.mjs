import fs from 'fs';
let code = fs.readFileSync('src/types/index.ts', 'utf-8');

code = code.replace(
  `  id: z.string(),
  type: ControlTypeSchema,`,
  `  id: z.string(),
  dataTest: z.string().optional(),
  type: ControlTypeSchema,`
);
fs.writeFileSync('src/types/index.ts', code);
