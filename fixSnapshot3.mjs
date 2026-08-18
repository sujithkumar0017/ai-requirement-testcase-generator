import fs from 'fs';
let code = fs.readFileSync('server/explorationService.ts', 'utf-8');

// I also need to make sure the dataTest field is actually output in the state given to the AI!
code = code.replace(
  `  id: c.id,
  type: c.type,`,
  `  id: c.id,
  dataTest: c.dataTest,
  type: c.type,`
);
fs.writeFileSync('server/explorationService.ts', code);
