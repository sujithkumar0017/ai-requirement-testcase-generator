import React, { useMemo } from "react";
import { Table, CheckCircle2, ShieldAlert, ArrowRight, Layers, FileCheck2, Globe, Tag } from "lucide-react";
import { type StructuredRequirement, type TestScenario, type TestCase } from "../types/pipeline.js";

interface RequirementTraceabilityMatrixProps {
  requirements: StructuredRequirement[];
  scenarios: TestScenario[];
  testCases: TestCase[];
}

export const RequirementTraceabilityMatrix: React.FC<RequirementTraceabilityMatrixProps> = ({
  requirements,
  scenarios,
  testCases,
}) => {
  const matrixData = useMemo(() => {
    return requirements.map((req) => {
      const linkedScenarios = scenarios.filter((s) => s.requirementIds.includes(req.id));
      const linkedTestCases = testCases.filter((tc) => tc.requirementId === req.id);

      const isCovered = linkedTestCases.length > 0;
      const hasLiveMapping = Boolean(
        req.mappingDetails || linkedTestCases.some((tc) => Boolean(tc.applicationMapping))
      );

      return {
        requirement: req,
        scenarios: linkedScenarios,
        testCases: linkedTestCases,
        isCovered,
        hasLiveMapping,
      };
    });
  }, [requirements, scenarios, testCases]);

  const coveragePercent = useMemo(() => {
    if (requirements.length === 0) return 0;
    const coveredCount = matrixData.filter((m) => m.isCovered).length;
    return Math.round((coveredCount / requirements.length) * 100);
  }, [matrixData, requirements.length]);

  if (requirements.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            <FileCheck2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Requirement Traceability & Coverage Matrix</h2>
            <p className="text-xs text-slate-500">
              End-to-end verification: PRD Requirements (WHAT) ↔ Live UI Mapping ↔ Scenarios ↔ Manual Test Cases.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full flex items-center gap-1.5">
            <span>Coverage:</span>
            <strong className="text-indigo-900">{coveragePercent}%</strong>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs text-slate-700 divide-y divide-slate-200">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Requirement ID & Title</th>
                <th className="px-4 py-3">Observability</th>
                <th className="px-4 py-3">Live Application Mapping (HOW)</th>
                <th className="px-4 py-3">Linked Scenarios</th>
                <th className="px-4 py-3">Generated Test Cases</th>
                <th className="px-4 py-3">Coverage Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {matrixData.map(({ requirement, scenarios: linkedScns, testCases: linkedTcs, isCovered, hasLiveMapping }) => (
                <tr key={requirement.id} className="hover:bg-slate-50/70 transition-colors">
                  {/* Requirement */}
                  <td className="px-4 py-3 max-w-xs">
                    <div className="flex items-center space-x-1.5 mb-1">
                      <span className="font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2 py-0.5 rounded">
                        {requirement.id}
                      </span>
                      <span className="font-bold text-slate-800 truncate">{requirement.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{requirement.expectedBehavior}</p>
                  </td>

                  {/* Observability */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    {requirement.observability === "UI_OBSERVABLE" ? (
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold text-[10px]">
                        UI Observable
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full font-semibold text-[10px]">
                        Non-UI Audit
                      </span>
                    )}
                  </td>

                  {/* Live Mapping */}
                  <td className="px-4 py-3 max-w-xs text-[11px]">
                    {requirement.mappingDetails ? (
                      <div className="flex items-start space-x-1 text-slate-700">
                        <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{requirement.mappingDetails}</span>
                      </div>
                    ) : linkedTcs.some((t) => t.applicationMapping) ? (
                      <div className="flex items-start space-x-1 text-slate-700">
                        <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{linkedTcs.find((t) => t.applicationMapping)?.applicationMapping}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Not directly mapped to single DOM component</span>
                    )}
                  </td>

                  {/* Linked Scenarios */}
                  <td className="px-4 py-3">
                    {linkedScns.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {linkedScns.map((s) => (
                          <span
                            key={s.id}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium ${
                              s.type === "POSITIVE"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                            title={`${s.id}: ${s.title}`}
                          >
                            {s.id}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">Pending scenario gen</span>
                    )}
                  </td>

                  {/* Generated Test Cases */}
                  <td className="px-4 py-3">
                    {linkedTcs.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {linkedTcs.map((tc) => (
                          <span
                            key={tc.id}
                            className="font-mono text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded"
                            title={`${tc.id}: ${tc.title}`}
                          >
                            {tc.id}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">Pending test cases</span>
                    )}
                  </td>

                  {/* Coverage Status */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    {isCovered ? (
                      <span className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-bold text-[11px] flex items-center gap-1 w-fit">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>COVERED</span>
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-full font-medium text-[11px] flex items-center gap-1 w-fit">
                        <ShieldAlert className="w-3 h-3 text-slate-400" />
                        <span>UNCOVERED</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
