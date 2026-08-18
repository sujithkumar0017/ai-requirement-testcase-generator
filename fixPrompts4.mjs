import fs from 'fs';
let code = fs.readFileSync('server/openAiService.ts', 'utf-8');

code = code.replace(
  `"selector": "For click/fill: YOU MUST ALWAYS prefer 'data-test' attribute selectors IF THEY EXIST in the control (e.g., '[data-test=\\"nav-sign-in\\"]', '[data-test=\\"email\\"]', '[data-test=\\"password\\"]'). If data-test is missing, use ID or text selectors like 'text=Login'. Do NOT guess selectors.",`,
  `"selector": "For click/fill: YOU MUST ALWAYS output EXACTLY 'data-test=<value>' (e.g. 'data-test=nav-sign-in') or 'id=<value>' (e.g. 'id=email'). Prefer data-test over id. Do NOT use CSS syntax like '#email' or '[data-test=...]', just the raw attribute=value format.",`
);
fs.writeFileSync('server/openAiService.ts', code);

let exec = fs.readFileSync('server/explorationService.ts', 'utf-8');
exec = exec.replace(
  `const sel = action.selector.startsWith("#") ? \`id=\${action.selector.substring(1)}\` : action.selector;`,
  `let sel = action.selector;
          if (sel.startsWith("data-test=")) {
            sel = \`[data-test="\${sel.split("=")[1]}"]\`;
          } else if (sel.startsWith("id=")) {
            sel = \`id=\${sel.split("=")[1]}\`;
          } else if (sel.startsWith("#")) {
            sel = \`id=\${sel.substring(1)}\`;
          }`
);
exec = exec.replace(
  `const sel = action.selector.startsWith("#") ? \`id=\${action.selector.substring(1)}\` : action.selector;`,
  `let sel = action.selector;
          if (sel.startsWith("data-test=")) {
            sel = \`[data-test="\${sel.split("=")[1]}"]\`;
          } else if (sel.startsWith("id=")) {
            sel = \`id=\${sel.split("=")[1]}\`;
          } else if (sel.startsWith("#")) {
            sel = \`id=\${sel.substring(1)}\`;
          }`
);
exec = exec.replace(
  `const sel = action.selector.startsWith("#") ? \`id=\${action.selector.substring(1)}\` : action.selector;`,
  `let sel = action.selector;
          if (sel.startsWith("data-test=")) {
            sel = \`[data-test="\${sel.split("=")[1]}"]\`;
          } else if (sel.startsWith("id=")) {
            sel = \`id=\${sel.split("=")[1]}\`;
          } else if (sel.startsWith("#")) {
            sel = \`id=\${sel.substring(1)}\`;
          }`
);
fs.writeFileSync('server/explorationService.ts', exec);
