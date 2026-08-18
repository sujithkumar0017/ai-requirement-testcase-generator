import express, { type Request, type Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { validateAndSanitizeUrl } from "./src/utils/urlValidator.js";
import { explorePageSnapshot } from "./server/browserService.js";
import { exploreStatefully } from "./server/explorationService.js";

import { BrowserPocRequestSchema } from "./src/types/index.js";
import {
  analyzePrd,
  generateScenarios,
  generateLiveMappings,
  generateApplicationAwareTestCases,
} from "./server/aiService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // ==========================================
  // API Routes
  // ==========================================

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      service: "QA AI Agent - PRD to QA Automation",
      timestamp: new Date().toISOString(),
      runtime: "Node.js " + process.version,
    });
  });

  // Step 1: PRD Analysis & Structured Requirements Extraction (OpenAI)
  app.post("/api/generate/requirements", async (req: Request, res: Response) => {
    try {
      const { prdContent } = req.body;
      if (!prdContent || typeof prdContent !== "string") {
        res.status(400).json({ success: false, error: "Missing or invalid prdContent in request body" });
        return;
      }
      const requirements = await analyzePrd(prdContent);
      res.json({ success: true, requirements });
    } catch (err: any) {
      console.error("Error in /api/generate/requirements:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to analyze PRD with OpenAI" });
    }
  });

  // Step 2: Dynamic Positive/Negative/Validation/Boundary/Edge/E2E Scenario Generation (OpenAI)
  app.post("/api/generate/scenarios", async (req: Request, res: Response) => {
    try {
      const { requirements, prdContent } = req.body;
      if (!requirements || !Array.isArray(requirements) || requirements.length === 0) {
        res.status(400).json({
          success: false,
          error: "Missing requirements array. Please run Step 1 (PRD Analysis) first.",
        });
        return;
      }
      const scenarios = await generateScenarios(requirements, prdContent);
      res.json({ success: true, scenarios });
    } catch (err: any) {
      console.error("Error in /api/generate/scenarios:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to generate test scenarios with OpenAI" });
    }
  });

  // Step 2.5: Requirement/Scenario ↔ Live Application Mapping (OpenAI + Playwright Snapshot)
  app.post("/api/generate/mappings", async (req: Request, res: Response) => {
    try {
      const { requirements, snapshot } = req.body;
      if (!requirements || !Array.isArray(requirements)) {
        res.status(400).json({ success: false, error: "Missing requirements array" });
        return;
      }
      if (!snapshot) {
        res.status(400).json({ success: false, error: "Missing live application snapshot" });
        return;
      }
      const mappingResult = await generateLiveMappings(requirements, snapshot);
      res.json({ success: true, ...mappingResult });
    } catch (err: any) {
      console.error("Error in /api/generate/mappings:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to generate live application mappings" });
    }
  });

  // Step 3: Application-Aware Detailed Manual Test Case Generation (OpenAI)
  app.post("/api/generate/testcases", async (req: Request, res: Response) => {
    try {
      const { requirements, scenarios, snapshot, liveMappings } = req.body;
      if (!requirements || !Array.isArray(requirements) || requirements.length === 0) {
        res.status(400).json({
          success: false,
          error: "Missing requirements array. Please run requirement extraction first.",
        });
        return;
      }
      if (!scenarios || !Array.isArray(scenarios) || scenarios.length === 0) {
        res.status(400).json({
          success: false,
          error: "Missing scenarios array. Please generate test scenarios first.",
        });
        return;
      }
      const testCases = await generateApplicationAwareTestCases(
        requirements,
        scenarios,
        snapshot,
        liveMappings
      );
      res.json({ success: true, testCases });
    } catch (err: any) {
      console.error("Error in /api/generate/testcases:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to generate application-aware test cases" });
    }
  });

  // Live Browser Exploration Technical POC (Playwright)
  app.post("/api/poc/explore", async (req: Request, res: Response) => {
    try {
      const parsedBody = BrowserPocRequestSchema.safeParse(req.body);
      if (!parsedBody.success) {
        res.status(400).json({
          success: false,
          verdict: "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME",
          testedUrl: req.body?.url || "unknown",
          technicalDetails: {
            browserEngine: "Chromium (Playwright)",
            launchedSuccessfully: false,
            pageLoadedSuccessfully: false,
            executionDurationMs: 0,
            runtimeRestrictions: [],
            errorMessage: parsedBody.error.issues[0]?.message || "Invalid input schema",
          },
        });
        return;
      }

      const urlValidation = validateAndSanitizeUrl(parsedBody.data.url);
      if (!urlValidation.isValid || !urlValidation.normalizedUrl) {
        res.status(400).json({
          success: false,
          verdict: "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME",
          testedUrl: parsedBody.data.url,
          technicalDetails: {
            browserEngine: "Chromium (Playwright)",
            launchedSuccessfully: false,
            pageLoadedSuccessfully: false,
            executionDurationMs: 0,
            runtimeRestrictions: ["Blocked by SSRF / URL security policy"],
            errorMessage: urlValidation.error || "Forbidden URL destination",
            technicalReason: urlValidation.error,
          },
        });
        return;
      }

      // Execute live browser exploration
      const result = await explorePageSnapshot(urlValidation.normalizedUrl);
      res.json(result);
    } catch (err: any) {
      console.error("Error in /api/poc/explore:", err);
      res.status(500).json({
        success: false,
        verdict: "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME",
        testedUrl: req.body?.url || "",
        technicalDetails: {
          browserEngine: "Chromium (Playwright)",
          launchedSuccessfully: false,
          pageLoadedSuccessfully: false,
          executionDurationMs: 0,
          runtimeRestrictions: [],
          errorMessage: err?.message || "Internal server error during exploration",
        },
      });
    }
  });

  // URL Validation Endpoint
  
  app.post("/api/poc/explore-stateful", async (req: Request, res: Response) => {
    try {
      const { url, scenarios } = req.body;
      const urlValidation = validateAndSanitizeUrl(url);
      if (!urlValidation.isValid || !urlValidation.normalizedUrl) {
        return res.status(400).json({ success: false, blockerReason: urlValidation.error });
      }
      const result = await exploreStatefully(urlValidation.normalizedUrl, scenarios);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ success: false, blockerReason: err.message });
    }
  });

  app.post("/api/validate-url", (req: Request, res: Response) => {
    const rawUrl = req.body?.url;
    const result = validateAndSanitizeUrl(rawUrl);
    res.json(result);
  });

  // ==========================================
  // Vite Middleware / Static Serving
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
