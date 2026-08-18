import React, { useState, useEffect } from "react";
import { Header } from "./components/Header.js";
import { ConfigurationPanel } from "./components/ConfigurationPanel.js";
import { LiveApplicationSnapshotViewer } from "./components/LiveApplicationSnapshotViewer.js";
import { PrdUploadStep } from "./components/PrdUploadStep.js";
import { ScenariosStep } from "./components/ScenariosStep.js";
import { TestCasesStep } from "./components/TestCasesStep.js";
import { RequirementTraceabilityMatrix } from "./components/RequirementTraceabilityMatrix.js";
import { ActivityLog } from "./components/ActivityLog.js";

import { SAUCE_DEMO_PRD } from "./data/sauceDemoPrd.js";
import {
  type QaConfig,
  type StructuredRequirement,
  type TestScenario,
  type TestCase,
  type ApplicationSnapshot,
  type ActivityLogItem,
  type ReviewStatus,
} from "./types/pipeline.js";

export default function App() {
  // Configuration State
  const [config, setConfig] = useState<QaConfig>({
    sauceUsername: "oauth-standard-user",
    sauceAccessKey: "9482-af21-482a-bc91",
    jiraProjectUrl: "https://your-company.atlassian.net/jira/software/pro",
    jiraApiToken: "ATATT3xFfGF0d...",
    jiraEmail: "qa-lead@company.com",
    reportEmail: "qa-team@company.com",
    targetAppUrl: "https://www.saucedemo.com",
  });

  // PRD State
  const [prdName, setPrdName] = useState("Product Requirements Document of SauceDemo");
  const [prdContent, setPrdContent] = useState(SAUCE_DEMO_PRD);

  // Live Application Exploration State (Playwright)
  const [snapshot, setSnapshot] = useState<ApplicationSnapshot | null>(null);
  const [isPocChecking, setIsPocChecking] = useState(false);
  const [pocStatus, setPocStatus] = useState<"idle" | "pass" | "fail">("idle");
  const [pocReason, setPocReason] = useState<string>("");

  // Pipeline Data State (Real Gemini & Playwright)
  const [requirements, setRequirements] = useState<StructuredRequirement[]>([]);
  const [scenarios, setScenarios] = useState<TestScenario[]>([]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);

  // Pipeline Orchestration State
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // Individual Loading States
  const [isAnalyzingReqs, setIsAnalyzingReqs] = useState(false);
  const [isGeneratingScenarios, setIsGeneratingScenarios] = useState(false);
  const [isGeneratingTestCases, setIsGeneratingTestCases] = useState(false);

  const addLog = (message: string, type: ActivityLogItem["type"] = "info") => {
    const newLog: ActivityLogItem = {
      id: Math.random().toString(36).slice(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message,
      type,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  // Initial load
  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem("qa_agent_config");
      if (savedConfig) {
        setConfig((prev) => ({ ...prev, ...JSON.parse(savedConfig) }));
      }
    } catch {
      // ignore
    }

    addLog("QA AI Agent initialized with Gemini 3.7 Flash & Playwright headless Chromium engine.", "system");
    addLog("Ready to explore live application and synthesize application-aware test coverage.", "info");
  }, []);

  // -------------------------------------------------------------
  // Step 0: Live Browser Exploration (Playwright)
  // -------------------------------------------------------------
  const handleRunLiveFeasibility = async () => {
    setIsPocChecking(true);
    setPocStatus("idle");
    setPocReason("");
    addLog(`Launching Playwright Chromium to explore ${config.targetAppUrl}...`, "pipeline");

    try {
      const res = await fetch("/api/poc/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: config.targetAppUrl }),
      });
      const data = await res.json();

      if (data.success && data.snapshot) {
        setSnapshot(data.snapshot);
        setPocStatus("pass");
        addLog(
          `BROWSER POC: PASS — Explored "${data.snapshot.title}", extracted ${data.snapshot.interactiveControls?.length || 0} interactive controls in ${data.technicalDetails?.executionDurationMs}ms`,
          "success"
        );
      } else {
        setPocStatus("fail");
        const errMsg = data.technicalDetails?.errorMessage || data.error || "Exploration error";
        setPocReason(errMsg);
        addLog(`BROWSER POC: REJECTED — ${errMsg}`, "error");
      }
    } catch (err: any) {
      setPocStatus("fail");
      setPocReason(err.message);
      addLog(`Browser POC Error: ${err.message}`, "error");
    } finally {
      setIsPocChecking(false);
    }
  };

  // -------------------------------------------------------------
  // Step 1: PRD Analysis & Structured Requirements (Gemini)
  // -------------------------------------------------------------
  const handleExtractRequirements = async () => {
    setIsAnalyzingReqs(true);
    addLog("Analyzing PRD and extracting structured requirements with Gemini 3.7 Flash...", "pipeline");
    try {
      const res = await fetch("/api/generate/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prdContent }),
      });
      const data = await res.json();
      if (data.success && data.requirements) {
        setRequirements(data.requirements);
        addLog(
          `Step 1 Complete: Extracted ${data.requirements.length} structured requirements with UI observability boundaries.`,
          "success"
        );

        // If snapshot is available, generate live mappings
        if (snapshot) {
          addLog("Correlating extracted requirements with live Playwright DOM snapshot...", "pipeline");
          const mapRes = await fetch("/api/generate/mappings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ requirements: data.requirements, snapshot }),
          });
          const mapData = await mapRes.json();
          if (mapData.success && mapData.requirements) {
            setRequirements(mapData.requirements);
            addLog(`Mapped ${mapData.requirements.length} requirements directly to live application controls.`, "success");
          }
        }
      } else {
        addLog(`Failed to extract requirements: ${data.error || "Unknown error"}`, "error");
      }
    } catch (err: any) {
      addLog(`Error extracting requirements: ${err.message}`, "error");
    } finally {
      setIsAnalyzingReqs(false);
    }
  };

  // -------------------------------------------------------------
  // Step 2: Dynamic Scenarios (Gemini)
  // -------------------------------------------------------------
  const handleGenerateScenarios = async () => {
    if (requirements.length === 0) {
      addLog("Please extract requirements in Step 1 first before generating scenarios.", "error");
      return;
    }
    setIsGeneratingScenarios(true);
    addLog("Synthesizing positive, negative, validation, boundary, edge, and E2E scenarios with Gemini...", "pipeline");
    try {
      const res = await fetch("/api/generate/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirements, prdContent }),
      });
      const data = await res.json();
      if (data.success && data.scenarios) {
        setScenarios(data.scenarios);
        const posCount = data.scenarios.filter((s: any) => s.type === "POSITIVE").length;
        const negCount = data.scenarios.filter((s: any) => s.type !== "POSITIVE").length;
        addLog(
          `Step 2 Complete: Generated ${data.scenarios.length} test scenarios (${posCount} Positive, ${negCount} Negative/Edge/Validation).`,
          "success"
        );
      } else {
        addLog(`Failed to generate scenarios: ${data.error || "Unknown error"}`, "error");
      }
    } catch (err: any) {
      addLog(`Error generating scenarios: ${err.message}`, "error");
    } finally {
      setIsGeneratingScenarios(false);
    }
  };

  // -------------------------------------------------------------
  // Step 3: Application-Aware Detailed Manual Test Cases (Gemini)
  // -------------------------------------------------------------
  const handleGenerateTestCases = async () => {
    if (requirements.length === 0 || scenarios.length === 0) {
      addLog("Please complete Step 1 (Requirements) and Step 2 (Scenarios) first.", "error");
      return;
    }
    setIsGeneratingTestCases(true);
    addLog(
      "Synthesizing application-aware manual test cases using Requirements (WHAT) + Scenarios (WHICH) + Live DOM (HOW)...",
      "pipeline"
    );
    try {
      const res = await fetch("/api/generate/testcases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirements,
          scenarios,
          snapshot,
        }),
      });
      const data = await res.json();
      if (data.success && data.testCases) {
        setTestCases(data.testCases);
        addLog(
          `Step 3 Complete: Synthesized ${data.testCases.length} application-aware detailed manual test cases with full traceability.`,
          "success"
        );
      } else {
        addLog(`Failed to generate test cases: ${data.error || "Unknown error"}`, "error");
      }
    } catch (err: any) {
      addLog(`Error generating test cases: ${err.message}`, "error");
    } finally {
      setIsGeneratingTestCases(false);
    }
  };

  const handleUpdateTestCaseStatus = (id: string, newStatus: ReviewStatus) => {
    setTestCases((prev) =>
      prev.map((tc) => (tc.id === id ? { ...tc, reviewStatus: newStatus } : tc))
    );
    addLog(`Test Case ${id} marked as ${newStatus}.`, "info");
  };

  // -------------------------------------------------------------
  // Master Core MVP Pipeline Orchestrator (Steps 0 -> 3)
  // -------------------------------------------------------------
  const handleStartFullPipeline = async () => {
    if (isPipelineRunning) return;
    setIsPipelineRunning(true);
    addLog("=== INITIATING AUTOMATED CORE MVP QA PIPELINE ===", "pipeline");

    try {
      // Step 0: Live Browser Exploration
      setActiveStep(1);
      addLog("[Stage 1/4] Exploring target application DOM with Playwright Chromium...", "pipeline");
      let currentSnapshot = snapshot;
      try {
        const pocRes = await fetch("/api/poc/explore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: config.targetAppUrl }),
        });
        const pocData = await pocRes.json();
        if (pocData.success && pocData.snapshot) {
          setSnapshot(pocData.snapshot);
          currentSnapshot = pocData.snapshot;
          setPocStatus("pass");
          addLog(`Live application explored: ${pocData.snapshot.title} (${pocData.snapshot.interactiveControls?.length || 0} controls)`, "success");
        }
      } catch (err: any) {
        addLog(`Notice: Playwright exploration skipped/failed: ${err.message}`, "info");
      }

      // Step 1: PRD Analysis (Gemini)
      setActiveStep(2);
      addLog("[Stage 2/4] Analyzing PRD & Extracting Structured Requirements with Gemini...", "pipeline");
      const reqRes = await fetch("/api/generate/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prdContent }),
      });
      const reqData = await reqRes.json();
      if (!reqData.success || !reqData.requirements) {
        throw new Error(reqData.error || "Failed to extract requirements");
      }
      let currentReqs: StructuredRequirement[] = reqData.requirements;
      setRequirements(currentReqs);

      // Requirement ↔ Live Application Mapping
      if (currentSnapshot) {
        addLog("Correlating requirements with live application controls...", "pipeline");
        const mapRes = await fetch("/api/generate/mappings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requirements: currentReqs, snapshot: currentSnapshot }),
        });
        const mapData = await mapRes.json();
        if (mapData.success && mapData.requirements) {
          currentReqs = mapData.requirements;
          setRequirements(currentReqs);
        }
      }

      // Step 2: Dynamic Positive/Negative/Validation/Boundary/Edge/E2E Scenarios (Gemini)
      setActiveStep(3);
      addLog("[Stage 3/4] Synthesizing Dynamic Test Scenarios (Positive & Negative) with Gemini...", "pipeline");
      const scnRes = await fetch("/api/generate/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirements: currentReqs, prdContent }),
      });
      const scnData = await scnRes.json();
      if (!scnData.success || !scnData.scenarios) {
        throw new Error(scnData.error || "Failed to generate scenarios");
      }
      const currentScenarios: TestScenario[] = scnData.scenarios;
      setScenarios(currentScenarios);

      // Step 3: Application-Aware Detailed Manual Test Cases (Gemini)
      setActiveStep(4);
      addLog("[Stage 4/4] Synthesizing Application-Aware Detailed Manual Test Cases with Gemini...", "pipeline");
      const tcRes = await fetch("/api/generate/testcases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirements: currentReqs,
          scenarios: currentScenarios,
          snapshot: currentSnapshot,
        }),
      });
      const tcData = await tcRes.json();
      if (!tcData.success || !tcData.testCases) {
        throw new Error(tcData.error || "Failed to generate test cases");
      }
      setTestCases(tcData.testCases);

      addLog(`=== CORE MVP QA PIPELINE COMPLETE: ${tcData.testCases.length} Test Cases Synthesized ===`, "success");
    } catch (err: any) {
      addLog(`Pipeline halted: ${err.message}`, "error");
    } finally {
      setIsPipelineRunning(false);
      setActiveStep(4);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Banner Header */}
      <Header
        onStartPipeline={handleStartFullPipeline}
        isPipelineRunning={isPipelineRunning}
        activeStep={activeStep}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Step 0: Configuration */}
        <ConfigurationPanel
          config={config}
          onChange={setConfig}
          onRunLiveFeasibility={handleRunLiveFeasibility}
          isPocChecking={isPocChecking}
          pocStatus={pocStatus}
          pocReason={pocReason}
        />

        {/* Live Application DOM Exploration Viewer */}
        <LiveApplicationSnapshotViewer
          snapshot={snapshot}
          targetUrl={config.targetAppUrl}
          isPocChecking={isPocChecking}
          pocStatus={pocStatus}
          pocReason={pocReason}
          onExploreApp={handleRunLiveFeasibility}
        />

        {/* Step 1: PRD Upload & Analysis (Gemini) */}
        <PrdUploadStep
          currentPrdName={prdName}
          currentPrdContent={prdContent}
          onSelectPrd={(name, content) => {
            setPrdName(name);
            setPrdContent(content);
            addLog(`Selected PRD: ${name}`, "info");
          }}
          requirements={requirements}
          onExtractRequirements={handleExtractRequirements}
          isAnalyzing={isAnalyzingReqs}
        />

        {/* Step 2: Test Scenario Generation (Gemini) */}
        <ScenariosStep
          scenarios={scenarios}
          onGenerateScenarios={handleGenerateScenarios}
          isGenerating={isGeneratingScenarios}
        />

        {/* Step 3: Application-Aware Test Case Generation (Gemini + Live Snapshot) */}
        <TestCasesStep
          testCases={testCases}
          onGenerateTestCases={handleGenerateTestCases}
          onUpdateStatus={handleUpdateTestCaseStatus}
          isGenerating={isGeneratingTestCases}
        />

        {/* End-to-End Requirement Traceability & Coverage Matrix */}
        <RequirementTraceabilityMatrix
          requirements={requirements}
          scenarios={scenarios}
          testCases={testCases}
        />

        {/* Real-time Activity Log Console */}
        <ActivityLog logs={logs} onClearLogs={() => setLogs([])} />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div>
            <strong>QA AI Agent</strong> · PRD to Live Application-Aware QA Automation
          </div>
          <div className="flex items-center space-x-3">
            <span>Gemini 3.7 Flash</span>
            <span>•</span>
            <span>Playwright Live Exploration</span>
            <span>•</span>
            <span>Requirement Traceability</span>
            <span>•</span>
            <span>CSV / JSON Export</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
