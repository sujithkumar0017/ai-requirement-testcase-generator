import React from "react";
import { Globe, CheckCircle2, AlertCircle, Layers, Cpu, Compass, MousePointerClick, ShieldCheck } from "lucide-react";
import { type ApplicationSnapshot } from "../types/pipeline.js";

interface LiveApplicationSnapshotViewerProps {
  snapshot: ApplicationSnapshot | null;
  targetUrl: string;
  isPocChecking: boolean;
  pocStatus: "idle" | "pass" | "fail";
  pocReason?: string;
  onExploreApp: () => void;
}

export const LiveApplicationSnapshotViewer: React.FC<LiveApplicationSnapshotViewerProps> = ({
  snapshot,
  targetUrl,
  isPocChecking,
  pocStatus,
  pocReason,
  onExploreApp,
}) => {
  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Live Application DOM Exploration (Playwright)</h2>
            <p className="text-xs text-slate-500">
              Real headless Chromium exploration of target application to discover interactive elements, forms, and DOM controls.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {pocStatus === "pass" && (
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>LIVE APPLICATION EXPLORED</span>
            </span>
          )}
          {pocStatus === "fail" && (
            <span className="px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full font-semibold text-xs flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
              <span>EXPLORATION FAILED</span>
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
          <div className="flex items-center space-x-2 flex-1">
            <Globe className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="text-xs">
              <span className="text-slate-500">Target Application URL: </span>
              <strong className="font-mono text-slate-800">{targetUrl}</strong>
            </div>
          </div>

          <button
            id="explore-live-app-btn"
            onClick={onExploreApp}
            disabled={isPocChecking}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm flex items-center justify-center space-x-1.5 transition-colors disabled:opacity-50"
          >
            {isPocChecking ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Exploring Live App...</span>
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5" />
                <span>Explore Live Application</span>
              </>
            )}
          </button>
        </div>

        {pocReason && pocStatus === "fail" && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong>Failure Details:</strong> {pocReason}
            </div>
          </div>
        )}

        {snapshot ? (
          <div className="space-y-4">
            {/* Snapshot Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-slate-500 block">Page Title</span>
                <strong className="text-slate-800 text-sm truncate block mt-0.5" title={snapshot.title}>
                  {snapshot.title || "Untitled"}
                </strong>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-slate-500 block">Interactive Controls</span>
                <strong className="text-indigo-600 text-sm block mt-0.5">
                  {snapshot.interactiveControls?.length || 0} Elements
                </strong>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-slate-500 block">Headings Discovered</span>
                <strong className="text-slate-800 text-sm block mt-0.5">
                  {snapshot.headings?.length || 0} Headings
                </strong>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-slate-500 block">Forms Discovered</span>
                <strong className="text-slate-800 text-sm block mt-0.5">
                  {snapshot.forms?.length || 0} Forms
                </strong>
              </div>
            </div>

            {/* Interactive controls table */}
            {snapshot.interactiveControls && snapshot.interactiveControls.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold uppercase tracking-wider text-slate-700">
                    Discovered DOM Interactive Controls ({snapshot.interactiveControls.length})
                  </span>
                  <span className="text-slate-400 text-[11px]">Used by Gemini to formulate exact test steps</span>
                </div>

                <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 bg-white">
                  {snapshot.interactiveControls.map((ctrl, i) => (
                    <div key={i} className="p-2.5 flex items-center justify-between gap-2 text-xs hover:bg-slate-50/80">
                      <div className="flex items-center space-x-2 truncate">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                          {ctrl.role || ctrl.tagName}
                        </span>
                        <strong className="text-slate-800 truncate">{ctrl.name || ctrl.placeholder || ctrl.id || "Unnamed Control"}</strong>
                        {ctrl.type && <span className="text-slate-400 text-[11px]">({ctrl.type})</span>}
                      </div>

                      <div className="font-mono text-[11px] text-indigo-600 bg-indigo-50/80 px-2 py-0.5 rounded border border-indigo-100 shrink-0">
                        {ctrl.selector || ctrl.id || ctrl.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 px-4 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <MousePointerClick className="w-7 h-7 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No Live DOM Snapshot Captured Yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Click &quot;Explore Live Application&quot; to run real Playwright Chromium exploration against your target URL.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
