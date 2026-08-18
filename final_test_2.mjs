const TARGET_URL = "https://practice.expandtesting.com/login";
const PRD_CONTENT = `
# Requirements Document: Secure Practice Login
1. Users must be able to log in with username "practice" and password "SuperSecretPassword!".
2. Successful login must navigate the user to the secure area page and show a success flash message.
3. Entering an incorrect password must show a failure flash message indicating invalid credentials.
4. The system must limit login attempts to 5 per minute (Backend Requirement).
`;

async function runAcceptanceTest() {
  try {
    const fs = await import('fs');
    console.log("TEST 2 - TARGET:", TARGET_URL);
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
    console.log("Playwright snapshot captured. Controls:", snapshot.controls?.length);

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
      body: JSON.stringify({ requirements: mapData.requirements, scenarios, snapshot, liveMappings })
    });
    const tcData = await tcRes.json();
    if (!tcData.success) throw new Error(tcData.error || JSON.stringify(tcData));
    const testCases = tcData.testCases;
    console.log("Generated test cases: " + testCases.length);

    fs.writeFileSync('acceptance_results_2.json', JSON.stringify({
      requirements: mapData.requirements,
      scenarios,
      testCases,
      snapshot
    }, null, 2));

    console.log("Done. Results saved to acceptance_results_2.json");
  } catch (err) {
    console.error("FAILED:", err);
  }
}

runAcceptanceTest();
