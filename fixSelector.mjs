import fs from 'fs';
let code = fs.readFileSync('server/explorationService.ts', 'utf-8');

code = code.replace(
  /const finalPlanned = getUnmapped\(\);\n    for \(const s of finalPlanned\) \{\n      if \(s\.mappingStatus !== 'MAPPED'\) \{\n        s\.mappingStatus = "EXPLORATION_LIMIT_REACHED";\n        s\.gapReason = "Budget exhausted before reaching mapping state\.";\n      \}\n    \}/g,
  `const finalPlanned = getUnmapped();
    for (const s of finalPlanned) {
      if (s.mappingStatus === 'PLANNED') {
        s.mappingStatus = "EXPLORATION_LIMIT_REACHED";
        s.gapReason = "Budget exhausted before reaching mapping state.";
      }
    }`
);

// Fix selector id= to #
code = code.replace(/const sel = action\.selector\.startsWith\("#"\) \? \\`id=\\$\{action\.selector\.substring\(1\)\}\\` \: action\.selector;/g, 
  `let sel = action.selector;
          if (sel.startsWith("id=")) sel = "#" + sel.substring(3);
          else if (sel.startsWith("text=")) sel = "text=" + sel.substring(5);`);

fs.writeFileSync('server/explorationService.ts', code);
