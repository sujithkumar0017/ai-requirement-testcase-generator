import React, { useState } from "react";
import { Play, CheckCircle2, XCircle, Clock, Terminal, Server, RefreshCw, Sparkles, Activity } from "lucide-react";
import { type ExecutionResult, type TestCase } from "../types/pipeline.js";

interface TestExecutionStepProps {
  testCases: TestCase[];
  executionResult: ExecutionResult | null;
  onExecuteTests: () => void;
  isExecuting: boolean;
}

export const TestExecutionStep: React.FC<TestExecutionStepProps> = ({
  testCases,
  executionResult,
  onExecuteTests,
  isExecuting,
}) => {
  const [activeTab, setActiveTab] = useState<"assertions" | "terminal">("assertions");

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            5
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Test Execution (Sauce Labs)</h2>
            <p className="text-xs text-slate-500">
              Run automated Playwright suites against Sauce Labs cross-browser cloud infrastructure or headless Chromium.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="execute-saucelabs-btn"
            onClick={onExecuteTests}
            disabled={isExecuting}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm flex items-center space-x-1.5 transition-all disabled:opacity-50"
          >
            {isExecuting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Executing on Sauce Labs...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Execute Tests on Sauce Labs</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Metrics Grid */}
        {executionResult ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">Total Tests</span>
              <span className="text-2xl font-black text-slate-800 mt-1 block">{executionResult.total}</span>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-center">
              <span className="text-xs font-medium text-emerald-700 uppercase tracking-wider block">Passed</span>
              <span className="text-2xl font-black text-emerald-600 mt-1 block flex items-center justify-center gap-1">
                <CheckCircle2 className="w-5 h-5" />
                {executionResult.passed}
              </span>
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-center">
              <span className="text-xs font-medium text-rose-700 uppercase tracking-wider block">Failed</span>
              <span className="text-2xl font-black text-rose-600 mt-1 block flex items-center justify-center gap-1">
                {executionResult.failed === 0 ? "0" : <XCircle className="w-5 h-5 text-rose-600" />}
                {executionResult.failed > 0 && executionResult.failed}
              </span>
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 text-center">
              <span className="text-xs font-medium text-indigo-700 uppercase tracking-wider block">Duration</span>
              <span className="text-2xl font-black text-indigo-700 mt-1 block flex items-center justify-center gap-1">
                <Clock className="w-5 h-5" />
                {(executionResult.durationMs / 1000).toFixed(2)}s
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-xs text-slate-600">
              <Server className="w-4 h-4 text-indigo-600" />
              <span>Target: <strong>Sauce Labs VM Cloud</strong> (Linux / Chrome 120)</span>
            </div>
            <span className="text-xs font-medium text-slate-400">Ready to trigger</span>
          </div>
        )}

        {/* Execution Log & Results Toggle */}
        {executionResult && (
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-100/80 px-4 py-2 border-b border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveTab("assertions")}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                    activeTab === "assertions"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Test Statuses ({executionResult.testStatuses.length})
                </button>
                <button
                  onClick={() => setActiveTab("terminal")}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                    activeTab === "terminal"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Sauce Labs Terminal Output
                </button>
              </div>

              <span className="text-[11px] text-slate-500 font-mono">
                {executionResult.environment}
              </span>
            </div>

            {activeTab === "assertions" ? (
              <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto divide-y divide-slate-100">
                {executionResult.testStatuses.map((item, idx) => (
                  <div key={idx} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2.5">
                      <span className="font-mono font-bold text-slate-700">{item.testId}</span>
                      <span className="text-slate-700 font-medium truncate max-w-md">{item.title}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-[11px] font-mono text-slate-400">{item.durationMs}ms</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> PASS
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#0b0f19] p-4 font-mono text-xs text-slate-300 max-h-[350px] overflow-y-auto space-y-1">
                {executionResult.logs.map((log, idx) => (
                  <div key={idx} className="text-emerald-400/90 leading-relaxed">
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
