import { validateAndSanitizeUrl } from "../src/utils/urlValidator.js";
import { ApplicationSnapshotSchema, BrowserPocResponseSchema } from "../src/types/index.js";
import { explorePageSnapshot } from "./browserService.js";

async function runAllTests() {
  console.log("==================================================");
  console.log("STARTING TEST SUITE: FOUNDATION & BROWSER POC");
  console.log("==================================================");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName}${detail ? ` -> ${detail}` : ""}`);
      failed++;
    }
  }

  // 1. URL & SSRF Validation Tests
  console.log("\n[Group 1] URL Validation & SSRF Guard Security");

  // Valid URLs
  const valid1 = validateAndSanitizeUrl("https://example.com");
  assert(valid1.isValid && valid1.normalizedUrl === "https://example.com/", "Valid HTTPS URL accepted");

  const valid2 = validateAndSanitizeUrl("http://example.com/checkout?step=1");
  assert(valid2.isValid && valid2.normalizedUrl === "http://example.com/checkout?step=1", "Valid HTTP with query params accepted");

  const valid3 = validateAndSanitizeUrl("example.com");
  assert(valid3.isValid && valid3.normalizedUrl === "https://example.com/", "Auto-prepends HTTPS protocol for naked domains");

  // SSRF Loopback & Localhost Blocks
  const ssrf1 = validateAndSanitizeUrl("http://localhost:3000");
  assert(!ssrf1.isValid && ssrf1.isBlockedBySecurity === true, "Blocks localhost:3000");

  const ssrf2 = validateAndSanitizeUrl("http://127.0.0.1:8080");
  assert(!ssrf2.isValid && ssrf2.isBlockedBySecurity === true, "Blocks 127.0.0.1");

  const ssrf3 = validateAndSanitizeUrl("http://[::1]:3000");
  assert(!ssrf3.isValid && ssrf3.isBlockedBySecurity === true, "Blocks IPv6 ::1 loopback");

  // SSRF Cloud Metadata Blocks
  const ssrf4 = validateAndSanitizeUrl("http://169.254.169.254/latest/meta-data/");
  assert(!ssrf4.isValid && ssrf4.isBlockedBySecurity === true, "Blocks AWS/GCP metadata IP (169.254.169.254)");

  const ssrf5 = validateAndSanitizeUrl("http://metadata.google.internal/computeMetadata/v1/");
  assert(!ssrf5.isValid && ssrf5.isBlockedBySecurity === true, "Blocks metadata.google.internal");

  // SSRF Private Subnet Blocks (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16)
  const ssrf6 = validateAndSanitizeUrl("http://10.100.5.1");
  assert(!ssrf6.isValid && ssrf6.isBlockedBySecurity === true, "Blocks 10.0.0.0/8 private network");

  const ssrf7 = validateAndSanitizeUrl("http://192.168.1.254");
  assert(!ssrf7.isValid && ssrf7.isBlockedBySecurity === true, "Blocks 192.168.0.0/16 private network");

  const ssrf8 = validateAndSanitizeUrl("http://172.20.1.1");
  assert(!ssrf8.isValid && ssrf8.isBlockedBySecurity === true, "Blocks 172.16.0.0/12 private network");

  // Unsupported Protocol Blocks
  const proto1 = validateAndSanitizeUrl("file:///etc/passwd");
  assert(!proto1.isValid && proto1.isBlockedBySecurity === true, "Blocks file:// protocol");

  const proto2 = validateAndSanitizeUrl("ftp://ftp.example.com");
  assert(!proto2.isValid && proto2.isBlockedBySecurity === true, "Blocks ftp:// protocol");

  const proto3 = validateAndSanitizeUrl("javascript:alert(1)");
  assert(!proto3.isValid && proto3.isBlockedBySecurity === true, "Blocks javascript: pseudo-protocol");

  // 2. Snapshot Schema Validation
  console.log("\n[Group 2] Zod Schema Validation");
  const validSnapshotPayload = {
    url: "https://example.com",
    finalUrl: "https://example.com/",
    pageTitle: "Example Title",
    timestamp: new Date().toISOString(),
    responseTimeMs: 120,
    headings: [{ level: 1, text: "Welcome Heading" }],
    controls: [
      {
        id: "btn-1",
        type: "button",
        role: "button",
        accessibleName: "Submit Form",
        tagName: "button",
        isVisible: true,
        isEnabled: true,
      },
    ],
    forms: [
      {
        id: "form-1",
        action: "/login",
        method: "POST",
        controlsCount: 2,
        hasSubmitButton: true,
      },
    ],
    stats: {
      totalHeadings: 1,
      totalButtons: 1,
      totalLinks: 0,
      totalInputs: 0,
      totalForms: 1,
      totalInteractive: 1,
    },
  };

  const parseResult = ApplicationSnapshotSchema.safeParse(validSnapshotPayload);
  assert(parseResult.success, "ApplicationSnapshotSchema parses valid snapshot payload");

  // 3. Live Browser Exploration POC
  console.log("\n[Group 3] Live Playwright Browser Feasibility POC");
  const testUrl = "https://example.com";
  console.log(`Executing real browser exploration against: ${testUrl}...`);
  const pocResult = await explorePageSnapshot(testUrl, 20000);

  assert(pocResult.success === true, "explorePageSnapshot returns success: true");
  assert(pocResult.verdict === "BROWSER POC: PASS", "Verdict equals 'BROWSER POC: PASS'");
  assert(pocResult.technicalDetails.launchedSuccessfully === true, "Chromium launched successfully");
  assert(pocResult.technicalDetails.pageLoadedSuccessfully === true, "Page loaded successfully");
  assert(Boolean(pocResult.snapshot?.pageTitle), `Page title retrieved: '${pocResult.snapshot?.pageTitle}'`);
  assert(Number(pocResult.snapshot?.headings.length) >= 1, `Headings extracted: ${pocResult.snapshot?.headings.length}`);
  assert(Number(pocResult.snapshot?.controls.length) >= 1, `Controls extracted: ${pocResult.snapshot?.controls.length}`);

  // Validate BrowserPocResponse schema
  const responseParse = BrowserPocResponseSchema.safeParse(pocResult);
  assert(responseParse.success, "BrowserPocResponseSchema validates full POC response");

  console.log("\n==================================================");
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runAllTests().catch((e) => {
  console.error("Test execution failed:", e);
  process.exit(1);
});
