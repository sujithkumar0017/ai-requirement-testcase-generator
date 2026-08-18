import { explorePageSnapshot } from "./browserService.js";
import { validateAndSanitizeUrl } from "../src/utils/urlValidator.js";

async function main() {
  console.log("=== RUNNING BROWSER POC FEASIBILITY CHECK ===");
  
  // 1. Test SSRF Protection
  console.log("\n[Test 1] Testing SSRF Safety Guards...");
  const ssrfTests = [
    "http://localhost:3000",
    "http://127.0.0.1:8080",
    "http://169.254.169.254/latest/meta-data/",
    "http://10.0.0.1/admin",
    "http://192.168.1.1",
    "file:///etc/passwd",
    "https://example.com",
  ];

  for (const testUrl of ssrfTests) {
    const res = validateAndSanitizeUrl(testUrl);
    console.log(`- Checking: ${testUrl} -> Valid: ${res.isValid}${res.error ? ` (${res.error})` : ""}`);
  }

  // 2. Test Live Browser Launch & Snapshot Extraction on Public Site
  const targetTestUrl = "https://example.com";
  console.log(`\n[Test 2] Starting live browser test on: ${targetTestUrl}...`);
  
  const result = await explorePageSnapshot(targetTestUrl, 20000);

  console.log("\n==========================================");
  console.log(`VERDICT: ${result.verdict}`);
  console.log("==========================================");
  console.log("Details:", JSON.stringify({
    success: result.success,
    testedUrl: result.testedUrl,
    browserEngine: result.technicalDetails.browserEngine,
    launchedSuccessfully: result.technicalDetails.launchedSuccessfully,
    pageLoadedSuccessfully: result.technicalDetails.pageLoadedSuccessfully,
    durationMs: result.technicalDetails.executionDurationMs,
    stats: result.snapshot?.stats,
    pageTitle: result.snapshot?.pageTitle,
    headingsCount: result.snapshot?.headings.length,
    controlsCount: result.snapshot?.controls.length,
    technicalReason: result.technicalDetails.technicalReason,
    errorMessage: result.technicalDetails.errorMessage,
  }, null, 2));

  if (result.snapshot) {
    console.log("\nSample Headings:", result.snapshot.headings);
    console.log("Sample Controls:", result.snapshot.controls.slice(0, 5));
  }

  process.exit(result.success ? 0 : 1);
}

main().catch((err) => {
  console.error("Fatal in test runner:", err);
  process.exit(1);
});
