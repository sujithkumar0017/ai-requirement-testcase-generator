const TARGET_URL = "https://the-internet.herokuapp.com/login";
const PRD_CONTENT = `
# Requirements Document: The Internet Secure Area

## Overview
A secure web portal requiring authentication to access the secure area.

## Requirements
1. **Valid Login**: The user must be able to log in successfully using the username "tomsmith" and password "SuperSecretPassword!". They should be redirected to the Secure Area page.
2. **Invalid Login**: If the user enters an incorrect username or password, they must remain on the login page and an error message (flash message) should be displayed indicating the login failed.
3. **Logout**: Once logged into the Secure Area, the user must be able to click a "Logout" button to end their session and return to the login page.
4. **Secure Area Access**: The Secure Area page (at /secure) should only be accessible if the user is authenticated.
5. **Password Encryption**: The user's password must be stored securely using bcrypt hashing (Backend requirement).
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
    console.log("Extracted requirements: " + requirements.length);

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
    console.log("Generated scenarios: " + scenarios.length);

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
    console.log("Generated test cases: " + testCases.length);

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
