import React, { useState } from "react";
import { FileText, Sparkles, Upload, FileCode, CheckCircle2, ChevronRight, RefreshCw, AlertTriangle, Eye, ShieldAlert } from "lucide-react";
import { PRESET_PRD_OPTIONS } from "../data/sauceDemoPrd.js";
import { type StructuredRequirement } from "../types/pipeline.js";

interface PrdUploadStepProps {
  currentPrdName: string;
  currentPrdContent: string;
  onSelectPrd: (name: string, content: string) => void;
  requirements: StructuredRequirement[];
  onExtractRequirements: () => void;
  isAnalyzing: boolean;
}

export const PrdUploadStep: React.FC<PrdUploadStepProps> = ({
  currentPrdName,
  currentPrdContent,
  onSelectPrd,
  requirements,
  onExtractRequirements,
  isAnalyzing,
}) => {
  const [isEditingPrd, setIsEditingPrd] = useState(false);
  const [customText, setCustomText] = useState(currentPrdContent);
  const [customTitle, setCustomTitle] = useState(currentPrdName);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      onSelectPrd(file.name, text);
      setCustomTitle(file.name);
      setCustomText(text);
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header bar */}
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            1
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">PRD Upload & Analysis</h2>
            <p className="text-xs text-slate-500">
              Ingest Business Requirements, detect functional modules, and enforce UI observability boundaries.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {requirements.length > 0 && (
            <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full">
              {requirements.length} Structured Requirements
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Selected PRD card */}
        <div className="border border-slate-200 rounded-xl p-4 bg-gradient-to-r from-slate-50 to-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-indigo-100/70 border border-indigo-200 flex items-center justify-center text-indigo-700">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-800">{currentPrdName}</h3>
                <span className="text-[10px] uppercase font-semibold px-2 py-0.5 bg-slate-200/80 text-slate-700 rounded">
                  Markdown
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {(currentPrdContent.length / 1024).toFixed(2)} KB · Ready for parsing
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="upload-prd-input"
              className="cursor-pointer px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-2xs flex items-center space-x-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Upload PRD (.md, .txt)</span>
              <input
                id="upload-prd-input"
                type="file"
                accept=".md,.txt,.json,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              id="edit-prd-toggle-btn"
              onClick={() => setIsEditingPrd(!isEditingPrd)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-2xs transition-colors"
            >
              {isEditingPrd ? "Hide Editor" : "View / Edit Content"}
            </button>

            <button
              id="extract-requirements-btn"
              onClick={onExtractRequirements}
              disabled={isAnalyzing}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm flex items-center space-x-1.5 transition-all disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Extracting with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                  <span>Extract Structured Requirements</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preset quick buttons */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          <span className="text-slate-500 font-medium">Quick Presets:</span>
          {PRESET_PRD_OPTIONS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                onSelectPrd(preset.name, preset.content);
                setCustomTitle(preset.name);
                setCustomText(preset.content);
              }}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors ${
                currentPrdName === preset.name
                  ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Markdown editor area (collapsible) */}
        {isEditingPrd && (
          <div className="space-y-2 border border-slate-200 rounded-lg p-3 bg-slate-50 animate-fade-in">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">PRD Markdown Document Content:</label>
              <button
                onClick={() => {
                  onSelectPrd(customTitle, customText);
                  setIsEditingPrd(false);
                }}
                className="px-2.5 py-1 text-xs bg-indigo-600 text-white font-medium rounded hover:bg-indigo-500"
              >
                Apply Changes
              </button>
            </div>
            <textarea
              rows={8}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full text-xs font-mono p-3 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-slate-800"
            />
          </div>
        )}

        {/* Structured Requirements Table / Grid */}
        {requirements.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold uppercase tracking-wider text-slate-700">
                Extracted Structured Requirements ({requirements.length})
              </span>
              <div className="flex items-center space-x-3">
                <span className="flex items-center gap-1 text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> UI Observable
                </span>
                <span className="flex items-center gap-1 text-amber-700">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span> Non-UI / Backend
                </span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-200">
              {requirements.map((req) => (
                <div
                  key={req.id}
                  className="p-3.5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 max-w-3xl">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200/60">
                        {req.id}
                      </span>
                      <span className="font-semibold text-slate-800">{req.title}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        {req.category}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{req.originalText}</p>
                    <p className="text-slate-400 text-[11px]">
                      <strong>Expected:</strong> {req.expectedBehavior}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                    {req.observability === "UI_OBSERVABLE" ? (
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/70 rounded-full font-semibold text-[11px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> UI_OBSERVABLE
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200/70 rounded-full font-semibold text-[11px] flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3 text-amber-600" /> NON_UI (Static Audit)
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 px-4 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No Structured Requirements Extracted Yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Click &quot;Extract Structured Requirements&quot; or start the full QA Pipeline to parse requirements and categorize UI boundaries.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
