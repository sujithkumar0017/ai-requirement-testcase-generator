const TARGET_URL = "https://demo.playwright.dev/todomvc/";
const PRD_CONTENT = `
# Requirements Document: TodoMVC

## Overview
A simple, focused application to track tasks. 

## Requirements
1. **Adding Tasks**: The user must be able to type a task into the main input field and press Enter to add it to the list. 
2. **Completing Tasks**: Each task in the list must have a checkbox. Checking the checkbox marks the task as completed.
3. **Filtering**: The application must have three filter states at the bottom: "All", "Active", and "Completed".
4. **Clear Completed**: A "Clear completed" button must be available to remove all completed tasks from the list at once.
5. **Item Count**: The application must display the number of active items remaining (e.g., "2 items left").
`;

async function runAcceptanceTest() {
  try {
    const fs = await import('fs');
    console.log("1. Extracting Requirements...");
    const reqRes = await fetch("http://localhost:3000/api/generate/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prdContent: PRD_CONTENT })
    });
    const reqData = await reqRes.json();
    if (!reqData.success) throw new Error(reqData.error || JSON.stringify(reqData));
    const requirements = reqData.requirements;
    console.log(`Extracted ${requirements.length} requirements.`);

    console.log("2. Live Browser Exploration...");
    const expRes = await fetch("http://localhost:3000/api/poc/explore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: TARGET_URL })
    });
    const expData = await expRes.json();
    if (!expData.success) throw new Error(expData.technicalDetails?.errorMessage || JSON.stringify(expData));
    const snapshot = expData.snapshot;
    console.log("Playwright snapshot captured.");

    console.log("3. Generating Scenarios...");
    const scenRes = await fetch("http://localhost:3000/api/generate/scenarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirements, prdContent: PRD_CONTENT })
    });
    const scenData = await scenRes.json();
    if (!scenData.success) throw new Error(scenData.error || JSON.stringify(scenData));
    const scenarios = scenData.scenarios;
    console.log(`Generated ${scenarios.length} scenarios.`);

    console.log("4. Generating Live Mappings...");
    const mapRes = await fetch("http://localhost:3000/api/generate/mappings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirements, snapshot })
    });
    const mapData = await mapRes.json();
    if (!mapData.success) throw new Error(mapData.error || JSON.stringify(mapData));
    const liveMappings = mapData.liveMappings;
    console.log("Live mappings generated.");

    console.log("5. Generating Application-Aware Test Cases...");
    const tcRes = await fetch("http://localhost:3000/api/generate/testcases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirements, scenarios, snapshot, liveMappings })
    });
    const tcData = await tcRes.json();
    if (!tcData.success) throw new Error(tcData.error || JSON.stringify(tcData));
    const testCases = tcData.testCases;
    console.log(`Generated ${testCases.length} test cases.`);

    // Write all to file for analysis
    fs.writeFileSync('acceptance_results.json', JSON.stringify({
      requirements,
      scenarios,
      liveMappings,
      testCases,
      snapshot
    }, null, 2));

    console.log("Done. Results saved to acceptance_results.json");
  } catch (err) {
    console.error("FAILED:", err);
  }
}

runAcceptanceTest();