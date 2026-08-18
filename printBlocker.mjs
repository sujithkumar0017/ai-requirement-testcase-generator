import fs from 'fs';
let code = fs.readFileSync('testPhase2B.ts', 'utf-8');
code = code.replace(
  'console.log(`Verdict: ${report.verdict}`);',
  'console.log(`Verdict: ${report.verdict}`);\n  if (report.blockerReason) console.log(`Blocker Reason: ${report.blockerReason}`);'
);
fs.writeFileSync('testPhase2B.ts', code);
