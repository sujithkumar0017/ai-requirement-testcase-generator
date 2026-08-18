import { exploreStatefully } from './server/explorationService.js';
import dotenv from 'dotenv';
dotenv.config();

const subset = [
  { id: "SCN-011", title: "Product Details View", mappingStatus: "PLANNED", type: "POSITIVE", objective: "Verify product details" },
  { id: "SCN-025", title: "E2E Product -> Cart -> Checkout", mappingStatus: "PLANNED", type: "E2E", objective: "E2E purchase workflow" },
  { id: "SCN-013", title: "Add to Cart", mappingStatus: "PLANNED", type: "POSITIVE", objective: "Add product to cart" },
  { id: "SCN-014", title: "Cart View", mappingStatus: "PLANNED", type: "POSITIVE", objective: "View cart contents" },
  { id: "SCN-001", title: "User Login Positive", mappingStatus: "PLANNED", type: "POSITIVE", objective: "Login with valid credentials" },
  { id: "SCN-005", title: "Valid Search Positive", mappingStatus: "PLANNED", type: "POSITIVE", objective: "Search for valid product" }
];

async function run() {
  console.log("Starting strictly evaluated stateful exploration on https://practicesoftwaretesting.com/...");
  console.log(`Using ${subset.length} targeted scenarios for exploration: ${subset.map(s => s.id).join(', ')}`);
  
  // Give it 15 iterations to ensure enough budget to map
  const report = await exploreStatefully("https://practicesoftwaretesting.com/", subset as any, 25);
  
  console.log("\n=== PHASE 2B LIVE ACCEPTANCE REPORT ===");
  console.log(`Verdict: ${report.verdict}`);
  if (report.blockerReason) console.log(`Blocker Reason: ${JSON.stringify(report.blockerReason, null, 2)}`);
  console.log(`States Discovered: ${report.visitedStates.length}`);
  console.log(`Transitions: ${report.transitions.length}`);
  console.log(`Scenarios Mapped: ${report.scenariosMapped.length}`);
  console.log(`Scenarios Partially Mapped (Targeted/Disc/Exec): ${report.scenariosPartiallyMapped.length}`);
  console.log(`Scenarios Not Reached: ${report.scenariosNotReached.length}`);
  console.log(`Playwright Actions: ${report.playwrightActionsCount}`);
  console.log(`AI Calls: ${report.aiCallsCount}`);
  
  console.log("\n--- TRANSITION HISTORY ---");
  for (let i = 0; i < report.transitions.length; i++) {
    const t = report.transitions[i];
    console.log(`\nTransition ${i+1}:`);
    console.log(`  Starting State: ${t.fromStateId}`);
    console.log(`  Action: ${t.action.type} on ${t.action.selector}`);
    if (t.action.value) console.log(`  Value: ${t.action.value}`);
    console.log(`  Targeting Scenarios: ${t.action.advancedScenarioIds?.join(',')}`);
    console.log(`  Resulting State: ${t.toStateId}`);
  }

  console.log("\n--- SCENARIO FINAL STATUS ---");
  for (const s of subset) {
    const finalState = report.scenariosMapped.includes(s.id) ? "MAPPED" : 
                       report.scenariosPartiallyMapped.includes(s.id) ? "PARTIALLY MAPPED" : 
                       "NOT REACHED";
    console.log(`[${s.id}] ${s.title} -> ${finalState}`);
  }

  if (report.scenariosMapped.length >= 5) { // Needs to map at least the 5 workflows requested
    console.log("\nPHASE 2B: PASS");
  } else {
    console.log("\nPHASE 2B: NOT READY - Missing MAPPED transitions");
  }
}

run().catch(console.error);
