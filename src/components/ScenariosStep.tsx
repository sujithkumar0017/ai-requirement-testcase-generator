import React, { useState, useMemo } from "react";
import { Layers, Sparkles, Filter, Search, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { type TestScenario } from "../types/pipeline.js";

interface ScenariosStepProps {
  scenarios: TestScenario[];
  onGenerateScenarios: () => void;
  isGenerating: boolean;
}

export const ScenariosStep: React.FC<ScenariosStepProps> = ({
  scenarios,
  onGenerateScenarios,
  isGenerating,
}) => {
  const [filterType, setFilterType] = useState<"ALL" | "POSITIVE" | "NEGATIVE">("ALL");
  const [moduleFilter, setModuleFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const modules = useMemo(() => {
    const list = Array.from(new Set(scenarios.map((s) => s.module)));
    return ["ALL", ...list];
  }, [scenarios]);

  const positiveCount = useMemo(
    () => scenarios.filter((s) => s.type === "POSITIVE").length,
    [scenarios]
  );
  const negativeCount = useMemo(
    () => scenarios.filter((s) => s.type === "NEGATIVE").length,
    [scenarios]
  );

  const filteredScenarios = useMemo(() => {
    return scenarios.filter((scenario) => {
      if (filterType !== "ALL" && scenario.type !== filterType) return false;
      if (moduleFilter !== "ALL" && scenario.module !== moduleFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          scenario.title.toLowerCase().includes(q) ||
          scenario.description.toLowerCase().includes(q) ||
          scenario.module.toLowerCase().includes(q) ||
          scenario.requirementIds.some((r) => r.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [scenarios, filterType, moduleFilter, searchQuery]);

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            2
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Test Scenario Generation</h2>
            <p className="text-xs text-slate-500">
              Systematic decomposition into positive happy paths, negative error tests, boundary conditions, and end-to-end workflows.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {scenarios.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs">
              <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold rounded-full border border-slate-200">
                {scenarios.length} Scenarios
              </span>
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-semibold rounded-full border border-emerald-200">
                {positiveCount} Positive
              </span>
              <span className="px-2.5 py-1 bg-rose-50 text-rose-700 font-semibold rounded-full border border-rose-200">
                {negativeCount} Negative
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Controls / Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-white rounded-lg border border-slate-300 p-0.5 text-xs font-semibold">
              <button
                onClick={() => setFilterType("ALL")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  filterType === "ALL" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All ({scenarios.length})
              </button>
              <button
                onClick={() => setFilterType("POSITIVE")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  filterType === "POSITIVE" ? "bg-emerald-600 text-white shadow-xs" : "text-slate-600 hover:text-emerald-700"
                }`}
              >
                Positive ({positiveCount})
              </button>
              <button
                onClick={() => setFilterType("NEGATIVE")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  filterType === "NEGATIVE" ? "bg-rose-600 text-white shadow-xs" : "text-slate-600 hover:text-rose-700"
                }`}
              >
                Negative ({negativeCount})
              </button>
            </div>

            {/* Module dropdown */}
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {modules.map((m) => (
                <option key={m} value={m}>
                  {m === "ALL" ? "All Modules" : m}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search scenarios..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-48 sm:w-56"
              />
            </div>

            <button
              id="re-generate-scenarios-btn"
              onClick={onGenerateScenarios}
              disabled={isGenerating}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm flex items-center space-x-1 transition-colors disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3 text-indigo-200" />
                  <span>Generate Scenarios</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scenarios List */}
        {filteredScenarios.length > 0 ? (
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredScenarios.map((scenario) => (
              <div
                key={scenario.id}
                className="p-3.5 rounded-lg border border-slate-200 hover:border-indigo-300 bg-white hover:bg-indigo-50/20 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-800 text-[13px]">{scenario.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wider ${
                        scenario.type === "POSITIVE"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : scenario.type === "NEGATIVE"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : scenario.type === "VALIDATION"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-purple-50 text-purple-700 border border-purple-200"
                      }`}
                    >
                      {scenario.type}
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium border border-slate-200">
                      {scenario.module}
                    </span>
                    {scenario.mappingStatus && (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                         scenario.mappingStatus === 'PLANNED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                         'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {scenario.mappingStatus}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700">{scenario.description}</p>
                  
                  {(scenario.objective || scenario.testIntent) && (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-100">
                        {scenario.objective && (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Objective</span>
                            <span className="text-slate-600">{scenario.objective}</span>
                          </div>
                        )}
                        {scenario.suggestedData && (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Suggested Data</span>
                            <span className="text-slate-600 font-mono text-[10px]">{scenario.suggestedData}</span>
                          </div>
                        )}
                     </div>
                  )}
                </div>

                <div className="flex items-center gap-2 self-start shrink-0">
                  <div className="flex flex-wrap gap-1">
                    {scenario.requirementIds.map((reqId) => (
                      <span
                        key={reqId}
                        className="font-mono text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 px-2 py-0.5 rounded"
                      >
                        {reqId}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 px-4 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <Layers className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No Scenarios Generated Yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Click &quot;Generate Scenarios&quot; to produce comprehensive positive and negative validation tests.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
