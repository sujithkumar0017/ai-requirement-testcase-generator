import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { type ApplicationSnapshot, type UiControl, type FormSnapshot, ApplicationSnapshotSchema } from "../src/types/index.js";
import { type TestScenario } from "../src/types/pipeline.js";
import { type ExplorationReport, type ExplorationState, type ExplorationTransition, type ExplorationAction } from "../src/types/exploration.js";
import { getNextExplorationAction, evaluateExplorationProgress } from "./openAiService.js";

async function takeSnapshot(page: Page, url: string): Promise<ApplicationSnapshot> {
  const finalUrl = page.url();
  const pageTitle = (await page.title()) || "Untitled Page";
  
  const extractedData = await page.evaluate(() => {
    const headingElements = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6, .alert, .error, .toast"));
    const headings = headingElements.map((el) => ({
      level: el.tagName.startsWith("H") ? parseInt(el.tagName.substring(1), 10) : 0,
      text: (el.textContent || "").trim().replace(/\s+/g, " "),
    })).filter((h) => h.text.length > 0);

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

    const controls: UiControl[] = [];
    let controlCounter = 1;

    document.querySelectorAll("button, [role=button], input[type=button], input[type=submit], input[type=reset]").forEach((el) => {
      const htmlEl = el as HTMLElement;
      const isVisible = !(htmlEl.offsetWidth === 0 && htmlEl.offsetHeight === 0) && window.getComputedStyle(htmlEl).visibility !== "hidden";
      const isEnabled = !(el as HTMLButtonElement).disabled;
      const accessibleName = el.getAttribute("aria-label") || el.getAttribute("title") || (el.textContent || "").trim() || (el as HTMLInputElement).value || el.id || "Unnamed Button";
      
      const generatedId = el.id || `btn-${controlCounter++}`;
        if (!el.id) el.id = generatedId;
        const dataTest = el.getAttribute("data-test");
        controls.push({
        id: generatedId,
        dataTest: dataTest,
        type: "button",
        role: el.getAttribute("role") || "button",
        accessibleName: accessibleName.replace(/\s+/g, " "),
        tagName: el.tagName.toLowerCase(),
        isVisible,
        isEnabled,
      });
    });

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

      let accessibleName = el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.getAttribute("title") || "";
      if (!accessibleName && el.id) {
        const label = document.querySelector(`label[for="${el.id}"]`);
        if (label) accessibleName = (label.textContent || "").trim();
      }
      if (!accessibleName && el.parentElement?.tagName.toLowerCase() === "label") {
        accessibleName = (el.parentElement.textContent || "").trim();
      }
      if (!accessibleName) accessibleName = el.id || `${inputType} input`;

      const generatedId = el.id || `input-${controlCounter++}`;
        if (!el.id) el.id = generatedId;
        const dataTest = el.getAttribute("data-test");
        controls.push({
        id: generatedId,
        dataTest: dataTest,
        type,
        role: el.getAttribute("role") || (type === "textbox" ? "textbox" : type),
        accessibleName: accessibleName.replace(/\s+/g, " "),
        tagName: el.tagName.toLowerCase(),
        isVisible,
        isEnabled,
        inputType,
        placeholder: el.getAttribute("placeholder") || undefined,
        isMandatory: el.hasAttribute("required") || el.getAttribute("aria-required") === "true",
      });
    });

    let linkCount = 0;
    document.querySelectorAll("a[href]").forEach((el) => {
      if (linkCount >= 50) return;
      const htmlEl = el as HTMLElement;
      const isVisible = !(htmlEl.offsetWidth === 0 && htmlEl.offsetHeight === 0) && window.getComputedStyle(htmlEl).visibility !== "hidden";
      const accessibleName = el.getAttribute("aria-label") || el.getAttribute("title") || (el.textContent || "").trim() || el.id;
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

    return { headings, forms, controls };
  });

  
  const textContent = await page.evaluate(() => {
    return document.body.innerText.substring(0, 3000);
  });
  const rawSnapshot = {
    textContent,
    url,
    finalUrl,
    pageTitle,
    timestamp: new Date().toISOString(),
    responseTimeMs: 0,
    headings: extractedData.headings,
    controls: extractedData.controls,
    forms: extractedData.forms,
    stats: {
      totalHeadings: extractedData.headings.length,
      totalButtons: extractedData.controls.filter(c => c.type === "button").length,
      totalLinks: extractedData.controls.filter(c => c.type === "link").length,
      totalInputs: extractedData.controls.filter(c => ["textbox", "password", "checkbox", "radio", "select"].includes(c.type)).length,
      totalForms: extractedData.forms.length,
      totalInteractive: extractedData.controls.length,
    },
  };
  return ApplicationSnapshotSchema.parse(rawSnapshot);
}

export async function exploreStatefully(
  targetUrl: string,
  scenarios: TestScenario[],
  maxIterations: number = 20
): Promise<ExplorationReport> {
  const visitedStates: ExplorationState[] = [];
  const transitions: ExplorationTransition[] = [];
  const outstandingScenarios = [...scenarios];
  let aiCallsCount = 0;
  let playwrightActionsCount = 0;
  let unsafeActionsAttempted = 0;

  const getUnmapped = () => outstandingScenarios.filter(s => s.mappingStatus !== 'MAPPED' && s.mappingStatus !== 'NOT_APPLICABLE' && s.mappingStatus !== 'EXPLORATION_LIMIT_REACHED' && s.mappingStatus !== 'BLOCKED');

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--single-process", "--no-zygote"],
    });
    context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      ignoreHTTPSErrors: false,
    });
    page = await context.newPage();
    page.setDefaultTimeout(15000);

    const originalHostname = new URL(targetUrl).hostname;

    await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 15000 });
    playwrightActionsCount++;
    try { await page.waitForLoadState("networkidle", { timeout: 3000 }); } catch {}

    let iteration = 0;
    while (iteration < maxIterations) {
      iteration++;
      const currentUrl = page.url();
      const currentHostname = new URL(currentUrl).hostname;
      
      // External navigation safety
      if (currentHostname !== originalHostname) {
        unsafeActionsAttempted++;
        console.log(`Navigated out to ${currentUrl}, attempting to go back...`);
        await page.goBack({ waitUntil: "domcontentloaded" }).catch(async () => {
          await page!.goto(targetUrl, { waitUntil: "domcontentloaded" });
        });
        playwrightActionsCount++;
        continue;
      }

      const snapshot = await takeSnapshot(page, currentUrl);
      const stateId = `STATE-${visitedStates.length + 1}`;
      const currentState: ExplorationState = { id: stateId, url: currentUrl, snapshot };
      visitedStates.push(currentState);

      // Evaluate progress of previous action
      if (transitions.length > 0) {
        const lastTransition = transitions[transitions.length - 1];
        const lastAction = lastTransition.action;
        const targetedIds = lastAction.advancedScenarioIds || [];
        
        if (targetedIds.length > 0) {
          const targetedScenarios = outstandingScenarios.filter(s => targetedIds.includes(s.id));
          aiCallsCount++;
          const evaluations = await evaluateExplorationProgress(
            visitedStates[visitedStates.length - 2], // previous state
            lastAction,
            currentState,
            targetedScenarios
          );
          
          for (const ev of evaluations) {
            const sc = outstandingScenarios.find(s => s.id === ev.id);
            if (sc) {
              console.log(`[EVALUATION] ${ev.id}: ${sc.mappingStatus} -> ${ev.status}. Evidence: ${ev.evidence}`);
              // Only upgrade status, don't downgrade
              const statusOrder = ["PLANNED", "TARGETED", "DISCOVERED", "EXERCISED", "MAPPED"];
              const currentIdx = statusOrder.indexOf(sc.mappingStatus || "PLANNED");
              const newIdx = statusOrder.indexOf(ev.status);
              if (newIdx > currentIdx) {
                sc.mappingStatus = ev.status as any;
              }
            }
          }
        }
      }

      const unmapped = getUnmapped();
      if (unmapped.length === 0) {
        break; // all done
      }

      const history = transitions.slice(-5).map(t => ({
        fromStateId: t.fromStateId,
        toStateId: t.toStateId,
        action: t.action.type,
        selector: t.action.selector,
        reason: t.action.reason
      }));

      aiCallsCount++;
      const action: ExplorationAction = await getNextExplorationAction(currentState, unmapped, history);
      
      console.log(`[Iteration ${iteration}] AI Chose: ${action.type} on ${action.selector} for scenarios ${action.advancedScenarioIds?.join(',')}`);

      if (action.type === "finish") {
        break;
      }

      if (action.advancedScenarioIds) {
        for (const s of outstandingScenarios) {
          if (action.advancedScenarioIds.includes(s.id) && (s.mappingStatus === 'PLANNED' || !s.mappingStatus)) {
            s.mappingStatus = 'TARGETED';
          }
        }
      }

      // Perform action safely
      let actionSuccess = false;
      try {
        if (action.type === "click" && action.selector) {
          let sel = action.selector;
          if (sel.startsWith("data-test=")) {
            sel = `[data-test="${sel.split("=")[1]}"]`;
          } else if (sel.startsWith("id=")) {
            sel = `id=${sel.split("=")[1]}`;
          } else if (sel.startsWith("#")) {
            sel = `id=${sel.substring(1)}`;
          }
          await page.click(sel, { timeout: 10000 });
        try { await page.waitForLoadState("networkidle", { timeout: 10000 }); } catch (e) {}
        try { await page.waitForTimeout(2000); } catch (e) {}
        try { await page.waitForSelector('input', { timeout: 5000 }); } catch (e) {}
          actionSuccess = true;
        } else if (action.type === "fill" && action.selector && action.value) {
          let sel = action.selector;
          if (sel.startsWith("data-test=")) {
            sel = `[data-test="${sel.split("=")[1]}"]`;
          } else if (sel.startsWith("id=")) {
            sel = `id=${sel.split("=")[1]}`;
          } else if (sel.startsWith("#")) {
            sel = `id=${sel.substring(1)}`;
          }
          await page.fill(sel, action.value, { timeout: 10000 });
        try { await page.waitForTimeout(200); } catch (e) {}
          actionSuccess = true;
        } else if (action.type === "navigate" && action.selector) {
          if (action.selector.startsWith('http')) {
            await page.goto(action.selector, { waitUntil: "domcontentloaded", timeout: 10000 });
            actionSuccess = true;
          } else {
            console.log("Cannot navigate to non-URL: " + action.selector + ". Attempting click instead.");
            let sel = action.selector;
          if (sel.startsWith("data-test=")) {
            sel = `[data-test="${sel.split("=")[1]}"]`;
          } else if (sel.startsWith("id=")) {
            sel = `id=${sel.split("=")[1]}`;
          } else if (sel.startsWith("#")) {
            sel = `id=${sel.substring(1)}`;
          }
            await page.click(sel, { timeout: 5000 });
            actionSuccess = true;
          }
        } else if (action.type === "check" && action.selector) {
          const sel = action.selector.startsWith("#") ? `id=${action.selector.substring(1)}` : action.selector;
          await page.check(sel, { timeout: 5000 });
          actionSuccess = true;
        }
        playwrightActionsCount++;
        try { await page.waitForLoadState("networkidle", { timeout: 2000 }); } catch {}
        try { await page.waitForTimeout(1000); } catch {}
      } catch (err: any) {
        console.error(`Action failed: ${err.message}`);
      }

      transitions.push({
        fromStateId: stateId,
        toStateId: `STATE-${visitedStates.length + 1}`, // Assuming next iteration will be this state
        action
      });
    }

    // Mark remaining planned scenarios as EXPLORATION_LIMIT_REACHED
    const finalPlanned = getUnmapped();
    for (const s of finalPlanned) {
      if (s.mappingStatus === 'PLANNED') {
        s.mappingStatus = "EXPLORATION_LIMIT_REACHED";
        s.gapReason = "Budget exhausted before reaching mapping state.";
      }
    }

    return {
      success: true,
      verdict: "PHASE 2B: PASS",
      visitedStates,
      transitions,
      scenariosAttempted: outstandingScenarios.filter(s => s.mappingStatus !== 'PLANNED' && s.mappingStatus !== 'EXPLORATION_LIMIT_REACHED').map(s => s.id),
      scenariosMapped: outstandingScenarios.filter(s => s.mappingStatus === 'MAPPED').map(s => s.id),
      scenariosPartiallyMapped: outstandingScenarios.filter(s => s.mappingStatus === 'TARGETED' || s.mappingStatus === 'DISCOVERED' || s.mappingStatus === 'EXERCISED').map(s => s.id),
      scenariosBlocked: outstandingScenarios.filter(s => s.mappingStatus === 'BLOCKED').map(s => s.id),
      scenariosNotReached: outstandingScenarios.filter(s => s.mappingStatus === 'EXPLORATION_LIMIT_REACHED' || s.mappingStatus === 'PLANNED').map(s => s.id),
      playwrightActionsCount,
      aiCallsCount,
      unsafeActionsAttempted
    };

  } catch (err: any) {
    return {
      success: false,
      verdict: "PHASE 2B: NOT READY",
      visitedStates,
      transitions,
      scenariosAttempted: [],
      scenariosMapped: [],
      scenariosPartiallyMapped: [],
      scenariosBlocked: [],
      scenariosNotReached: [],
      playwrightActionsCount,
      aiCallsCount,
      unsafeActionsAttempted,
      blockerReason: err.message
    };
  } finally {
    if (page) await page.close().catch(() => {});
    if (context) await context.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
  }
}
