import fs from 'fs';
let code = fs.readFileSync('server/explorationService.ts', 'utf-8');

// For buttons
code = code.replace(
  `controls.push({
        id: el.id || \`btn-\${controlCounter++}\`,`,
  `const generatedId = el.id || \`btn-\${controlCounter++}\`;
        if (!el.id) el.id = generatedId;
        const dataTest = el.getAttribute("data-test");
        controls.push({
        id: generatedId,
        dataTest: dataTest,`
);

// For inputs
code = code.replace(
  `controls.push({
        id: el.id || \`input-\${controlCounter++}\`,`,
  `const generatedId = el.id || \`input-\${controlCounter++}\`;
        if (!el.id) el.id = generatedId;
        const dataTest = el.getAttribute("data-test");
        controls.push({
        id: generatedId,
        dataTest: dataTest,`
);

// For links
code = code.replace(
  `controls.push({
        id: el.id || \`link-\${controlCounter++}\`,`,
  `const generatedId = el.id || \`link-\${controlCounter++}\`;
        if (!el.id) el.id = generatedId;
        const dataTest = el.getAttribute("data-test");
        controls.push({
        id: generatedId,
        dataTest: dataTest,`
);

fs.writeFileSync('server/explorationService.ts', code);
