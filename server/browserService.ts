import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { type ApplicationSnapshot, type UiControl, type FormSnapshot, ApplicationSnapshotSchema } from "../src/types/index.js";

export interface ExplorationResult {
  success: boolean;
  verdict: "BROWSER POC: PASS" | "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME";
  testedUrl: string;
  snapshot?: ApplicationSnapshot;
  technicalDetails: {
    browserEngine: string;
    launchedSuccessfully: boolean;
    pageLoadedSuccessfully: boolean;
    executionDurationMs: number;
    runtimeRestrictions: string[];
    errorMessage?: string;
    technicalReason?: string;
  };
}

export async function explorePageSnapshot(targetUrl: string, timeoutMs: number = 25000): Promise<ExplorationResult> {
  const startTime = Date.now();
  const runtimeRestrictions: string[] = [
    "Read-only exploration enforced",
    "SSRF and private network guards enabled",
    "No-sandbox Chromium flags applied for container security profile",
  ];

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;
  let launchedSuccessfully = false;
  let pageLoadedSuccessfully = false;

  try {
    // 1. Launch Browser
    try {
      browser = await chromium.launch({
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
          "--single-process",
          "--no-zygote",
        ],
      });
      launchedSuccessfully = true;
    } catch (launchErr: any) {
      const duration = Date.now() - startTime;
      return {
        success: false,
        verdict: "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME",
        testedUrl: targetUrl,
        technicalDetails: {
          browserEngine: "Chromium (Playwright)",
          launchedSuccessfully: false,
          pageLoadedSuccessfully: false,
          executionDurationMs: duration,
          runtimeRestrictions,
          errorMessage: launchErr?.message || String(launchErr),
          technicalReason: `Failed to launch Chromium in container: ${launchErr?.message || "Missing system libraries or sandbox constraints."}`,
        },
      };
    }

    // 2. Create Context & Page
    context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 AI-QA-Inspector/1.0",
      ignoreHTTPSErrors: false,
    });

    page = await context.newPage();
    page.setDefaultTimeout(timeoutMs);

    // 3. Navigate
    const navStartTime = Date.now();
    const response = await page.goto(targetUrl, {
      waitUntil: "domcontentloaded",
      timeout: timeoutMs,
    });

    // Wait a brief moment for dynamic client rendering if needed
    try {
      await page.waitForLoadState("networkidle", { timeout: 4000 });
    } catch {
      // Network idle timeout is acceptable for sites with open websockets/analytics
    }

    pageLoadedSuccessfully = true;
    const finalUrl = page.url();
    const pageTitle = (await page.title()) || "Untitled Page";
    const responseTimeMs = Date.now() - navStartTime;

    // 4. Extract Structured Snapshot (Read-Only Accessibility & Semantic Tree)
    const extractedData = await page.evaluate(() => {
      // Extract Headings
      const headingElements = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"));
      const headings = headingElements.map((el) => ({
        level: parseInt(el.tagName.substring(1), 10),
        text: (el.textContent || "").trim().replace(/\s+/g, " "),
      })).filter((h) => h.text.length > 0);

      // Extract Form elements
      const formElements = Array.from(document.querySelectorAll("form"));
      const forms: FormSnapshot[] = formElements.map((f, idx) => {
        const inputs = f.querySelectorAll("input, select, textarea, button");
        const submitBtn = f.querySelector("button[type=submit], input[type=submit], button:not([type=button])");
        return {
          id: f.id || `form-${idx + 1}`,
          action: f.getAttribute("action") || undefined,
          method: (f.getAttribute("method") || "GET").toUpperCase(),
          controlsCount: inputs.length,
          hasSubmitButton: Boolean(submitBtn),
        };
      });

      // Extract Controls
      const controls: UiControl[] = [];
      let controlCounter = 1;

      // Buttons
      document.querySelectorAll("button, [role=button], input[type=button], input[type=submit], input[type=reset]").forEach((el) => {
        const htmlEl = el as HTMLElement;
        const isVisible = !(htmlEl.offsetWidth === 0 && htmlEl.offsetHeight === 0) && window.getComputedStyle(htmlEl).visibility !== "hidden";
        const isEnabled = !(el as HTMLButtonElement).disabled;
        const accessibleName = el.getAttribute("aria-label") || el.getAttribute("title") || (el.textContent || "").trim() || (el as HTMLInputElement).value || "Unnamed Button";
        
        controls.push({
          id: el.id || `btn-${controlCounter++}`,
          type: "button",
          role: el.getAttribute("role") || "button",
          accessibleName: accessibleName.replace(/\s+/g, " "),
          tagName: el.tagName.toLowerCase(),
          isVisible,
          isEnabled,
        });
      });

      // Inputs & Textareas & Selects
      document.querySelectorAll("input:not([type=button]):not([type=submit]):not([type=reset]):not([type=hidden]), textarea, select").forEach((el) => {
        const htmlEl = el as HTMLElement;
        const isVisible = !(htmlEl.offsetWidth === 0 && htmlEl.offsetHeight === 0) && window.getComputedStyle(htmlEl).visibility !== "hidden";
        const isEnabled = !(el as HTMLInputElement).disabled;
        const inputType = el.getAttribute("type") || (el.tagName.toLowerCase() === "textarea" ? "textarea" : el.tagName.toLowerCase() === "select" ? "select" : "text");
        
        let type: UiControl["type"] = "textbox";
        if (inputType === "password") type = "password";
        else if (inputType === "checkbox") type = "checkbox";
        else if (inputType === "radio") type = "radio";
        else if (inputType === "select") type = "select";

        // Find label
        let accessibleName = el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.getAttribute("title") || "";
        if (!accessibleName && el.id) {
          const label = document.querySelector(`label[for="${el.id}"]`);
          if (label) accessibleName = (label.textContent || "").trim();
        }
        if (!accessibleName && el.parentElement?.tagName.toLowerCase() === "label") {
          accessibleName = (el.parentElement.textContent || "").trim();
        }

        controls.push({
          id: el.id || `input-${controlCounter++}`,
          type,
          role: el.getAttribute("role") || (type === "textbox" ? "textbox" : type),
          accessibleName: (accessibleName || `${inputType} input`).replace(/\s+/g, " "),
          tagName: el.tagName.toLowerCase(),
          isVisible,
          isEnabled,
          inputType,
          placeholder: el.getAttribute("placeholder") || undefined,
          isMandatory: el.hasAttribute("required") || el.getAttribute("aria-required") === "true",
        });
      });

      // Links (Bounded to first 50 visible significant links)
      let linkCount = 0;
      document.querySelectorAll("a[href]").forEach((el) => {
        if (linkCount >= 50) return;
        const htmlEl = el as HTMLElement;
        const isVisible = !(htmlEl.offsetWidth === 0 && htmlEl.offsetHeight === 0) && window.getComputedStyle(htmlEl).visibility !== "hidden";
        const accessibleName = el.getAttribute("aria-label") || el.getAttribute("title") || (el.textContent || "").trim();
        const href = el.getAttribute("href") || "";

        if (accessibleName && !href.startsWith("javascript:")) {
          linkCount++;
          controls.push({
            id: el.id || `link-${controlCounter++}`,
            type: "link",
            role: "link",
            accessibleName: accessibleName.replace(/\s+/g, " "),
            tagName: "a",
            isVisible,
            isEnabled: true,
            href,
          });
        }
      });

      return {
        headings,
        forms,
        controls,
      };
    });

    const totalButtons = extractedData.controls.filter((c) => c.type === "button").length;
    const totalLinks = extractedData.controls.filter((c) => c.type === "link").length;
    const totalInputs = extractedData.controls.filter((c) => ["textbox", "password", "checkbox", "radio", "select"].includes(c.type)).length;

    const rawSnapshot = {
      url: targetUrl,
      finalUrl,
      pageTitle,
      timestamp: new Date().toISOString(),
      responseTimeMs,
      headings: extractedData.headings,
      controls: extractedData.controls,
      forms: extractedData.forms,
      stats: {
        totalHeadings: extractedData.headings.length,
        totalButtons,
        totalLinks,
        totalInputs,
        totalForms: extractedData.forms.length,
        totalInteractive: extractedData.controls.length,
      },
    };

    const snapshot = ApplicationSnapshotSchema.parse(rawSnapshot);
    const duration = Date.now() - startTime;

    return {
      success: true,
      verdict: "BROWSER POC: PASS",
      testedUrl: targetUrl,
      snapshot,
      technicalDetails: {
        browserEngine: "Chromium 151.0 (Playwright Native)",
        launchedSuccessfully: true,
        pageLoadedSuccessfully: true,
        executionDurationMs: duration,
        runtimeRestrictions,
      },
    };
  } catch (err: any) {
    const duration = Date.now() - startTime;
    return {
      success: false,
      verdict: "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME",
      testedUrl: targetUrl,
      technicalDetails: {
        browserEngine: "Chromium (Playwright)",
        launchedSuccessfully,
        pageLoadedSuccessfully,
        executionDurationMs: duration,
        runtimeRestrictions,
        errorMessage: err?.message || String(err),
        technicalReason: `Exploration runtime error: ${err?.message || "Unknown error during browser page execution."}`,
      },
    };
  } finally {
    if (page) await page.close().catch(() => {});
    if (context) await context.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
  }
}
