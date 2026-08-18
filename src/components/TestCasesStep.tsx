import React, { useState } from "react";
import {
  CheckSquare,
  Sparkles,
  Download,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  FileJson,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Layers,
  Globe,
  Tag,
  ShieldCheck,
} from "lucide-react";
import { type TestCase, type Priority, type ReviewStatus, type ScenarioType } from "../types/pipeline.js";

interface TestCasesStepProps {
  testCases: TestCase[];
  onGenerateTestCases: () => void;
  onUpdateStatus: (id: string, newStatus: ReviewStatus) => void;
  isGenerating: boolean;
}

export const TestCasesStep: React.FC<TestCasesStepProps> = ({
  testCases,
  onGenerateTestCases,
  onUpdateStatus,
  isGenerating,
}) => {
  const [selectedModule, setSelectedModule] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [expandedTc, setExpandedTc] = useState<string | null>(null);

  const modules = ["ALL", ...Array.from(new Set(testCases.map((tc) => tc.functionalArea || tc.module)))];
  const scenarioTypes = ["ALL", ...Array.from(new Set(testCases.map((tc) => tc.scenarioType || "POSITIVE")))];

  const filteredTestCases = testCases.filter((tc) => {
    const area = tc.functionalArea || tc.module;
    if (selectedModule !== "ALL" && area !== selectedModule) return false;
    if (selectedType !== "ALL" && (tc.scenarioType || "POSITIVE") !== selectedType) return false;
    return true;
  });

  const exportToJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(testCases, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `test_cases_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportToCsv = () => {
    const headers = [
      "Test Case ID",
      "Requirement ID",
      "Scenario ID",
      "Functional Area",
      "Scenario Type",
      "Priority",
      "Title",
      "Preconditions",
      "Test Data",
      "Detailed Manual Steps",
      "Expected Result",
      "Application Mapping",
      "Coverage Status",
      "Review Status",
    ];
    const rows = testCases.map((tc) => [
      `"${tc.id}"`,
      `"${tc.requirementId}"`,
      `"${tc.scenarioId}"`,
      `"${tc.functionalArea || tc.module}"`,
      `"${tc.scenarioType || "POSITIVE"}"`,
      `"${tc.priority}"`,
      `"${tc.title.replace(/"/g, '""')}"`,
      `"${tc.preconditions.replace(/"/g, '""')}"`,
      `"${tc.testData.replace(/"/g, '""')}"`,
      `"${tc.steps.join(" | ").replace(/"/g, '""')}"`,
      `"${tc.expectedResult.replace(/"/g, '""')}"`,
      `"${(tc.applicationMapping || "").replace(/"/g, '""')}"`,
      `"${tc.coverageStatus || "COVERED"}"`,
      `"${tc.reviewStatus}"`,
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `test_cases_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getScenarioTypeBadgeColor = (type?: ScenarioType | string) => {
    switch (type) {
      case "POSITIVE":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "NEGATIVE":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "VALIDATION":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "BOUNDARY":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "EDGE":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "E2E":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            3
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Application-Aware Manual Test Cases</h2>
            <p className="text-xs text-slate-500">
              Synthesized from Requirements (WHAT) + Scenarios (WHICH) + Live Application DOM Snapshot (HOW).
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {testCases.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={exportToCsv}
                className="px-2.5 py-1 text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg shadow-2xs flex items-center space-x-1"
                title="Export complete test suite as CSV spreadsheet with all 11 fields"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={exportToJson}
                className="px-2.5 py-1 text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg shadow-2xs flex items-center space-x-1"
                title="Export test suite as JSON"
              >
                <FileJson className="w-3.5 h-3.5 text-indigo-600" />
                <span>Export JSON</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Module & Type Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-600">Module:</span>
              <div className="flex flex-wrap gap-1">
                {modules.map((mod) => (
                  <button
                    key={mod}
                    onClick={() => setSelectedModule(mod)}
                    className={`px-2 py-0.5 text-xs font-medium rounded-md transition-colors ${
                      selectedModule === mod
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {mod}
                  </button>
                ))}
              </div>
            </div>

            {scenarioTypes.length > 2 && (
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-slate-600">Type:</span>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-700"
                >
                  {scenarioTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button
            id="re-generate-testcases-btn"
            onClick={onGenerateTestCases}
            disabled={isGenerating}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Test Cases with OpenAI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                <span>Generate Test Cases</span>
              </>
            )}
          </button>
        </div>

        {/* Test Cases Cards */}
        {filteredTestCases.length > 0 ? (
          <div className="space-y-4 max-h-[650px] overflow-y-auto pr-1">
            {filteredTestCases.map((tc) => {
              const isExpanded = expandedTc === tc.id;
              return (
                <div
                  key={tc.id}
                  className="border border-slate-200 rounded-xl bg-white shadow-2xs hover:border-indigo-300 transition-all overflow-hidden"
                >
                  {/* Card top bar */}
                  <div
                    onClick={() => setExpandedTc(isExpanded ? null : tc.id)}
                    className="p-4 bg-slate-50/70 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none hover:bg-slate-100/60"
                  >
                    <div className="flex items-start md:items-center space-x-3">
                      <span className="font-mono font-bold text-xs bg-indigo-100 text-indigo-800 border border-indigo-200 px-2.5 py-1 rounded-md shrink-0">
                        {tc.id}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-800">{tc.title}</h3>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getScenarioTypeBadgeColor(
                              tc.scenarioType
                            )}`}
                          >
                            {tc.scenarioType || "POSITIVE"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              tc.priority === "High"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : tc.priority === "Medium"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                          >
                            {tc.priority} Priority
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                          <span>
                            Functional Area: <strong className="text-slate-700">{tc.functionalArea || tc.module}</strong>
                          </span>
                          <span>·</span>
                          <span>
                            Requirement:{" "}
                            <span className="font-mono font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded">
                              {tc.requirementId}
                            </span>
                          </span>
                          <span>·</span>
                          <span>
                            Scenario:{" "}
                            <span className="font-mono font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded">
                              {tc.scenarioId}
                            </span>
                          </span>
                          <span>·</span>
                          <span className="text-emerald-700 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            {tc.coverageStatus || "COVERED"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 self-end md:self-center">
                      {/* Review Status buttons */}
                      <div
                        className="flex items-center space-x-1.5 bg-white p-1 rounded-lg border border-slate-200 text-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => onUpdateStatus(tc.id, "Accepted")}
                          className={`px-2 py-0.5 rounded flex items-center space-x-1 font-semibold transition-colors ${
                            tc.reviewStatus === "Accepted"
                              ? "bg-emerald-600 text-white shadow-2xs"
                              : "text-slate-600 hover:text-emerald-700"
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Accept</span>
                        </button>
                        <button
                          onClick={() => onUpdateStatus(tc.id, "Rejected")}
                          className={`px-2 py-0.5 rounded flex items-center space-x-1 font-semibold transition-colors ${
                            tc.reviewStatus === "Rejected"
                              ? "bg-rose-600 text-white shadow-2xs"
                              : "text-slate-600 hover:text-rose-700"
                          }`}
                        >
                          <XCircle className="w-3 h-3" />
                          <span>Reject</span>
                        </button>
                      </div>

                      <div className="text-slate-400">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Card Expanded Content */}
                  <div className="p-4 space-y-3.5 text-xs">
                    {/* Live Application Mapping Tag */}
                    {tc.applicationMapping && (
                      <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-2.5 flex items-start space-x-2 text-indigo-950">
                        <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-indigo-900">Application Mapping (HOW):</strong>
                          <span className="ml-1 text-indigo-800">{tc.applicationMapping}</span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/60 p-3 rounded-lg border border-slate-200/60">
                      <div>
                        <span className="font-semibold text-slate-700">Preconditions:</span>
                        <p className="text-slate-600 mt-0.5">{tc.preconditions}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Test Data:</span>
                        <p className="text-slate-600 font-mono mt-0.5 bg-white p-1.5 rounded border border-slate-200">
                          {tc.testData}
                        </p>
                      </div>
                    </div>

                    <div>
                      <span className="font-semibold text-slate-700">Detailed Manual Steps:</span>
                      <div className="mt-1.5 space-y-1.5 bg-slate-50/40 p-3 rounded-lg border border-slate-200/60">
                        {tc.steps.map((step, idx) => (
                          <div key={idx} className="flex items-start space-x-2 text-slate-700">
                            <span className="font-bold text-indigo-600 shrink-0">{idx + 1}.</span>
                            <span className="leading-relaxed">{step.replace(/^\d+\.\s*/, "")}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-emerald-50/60 border border-emerald-200/70 p-3 rounded-lg">
                      <span className="font-bold text-emerald-800">Expected Result:</span>
                      <p className="text-emerald-900 mt-0.5">{tc.expectedResult}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 px-4 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <CheckSquare className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No Test Cases Generated Yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Click &quot;Generate Test Cases&quot; to synthesize application-aware test procedures combining Requirements, Scenarios, and the live DOM snapshot.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
