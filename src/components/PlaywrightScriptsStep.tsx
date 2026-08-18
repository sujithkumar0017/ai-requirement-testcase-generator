import React, { useState } from "react";
import { Code2, Download, Copy, Check, Sparkles, FileCode, FolderTree, RefreshCw, Layers } from "lucide-react";
import JSZip from "jszip";
import { type PlaywrightScriptFile } from "../types/pipeline.js";

interface PlaywrightScriptsStepProps {
  scripts: PlaywrightScriptFile[];
  onGenerateScripts: () => void;
  isGenerating: boolean;
}

export const PlaywrightScriptsStep: React.FC<PlaywrightScriptsStepProps> = ({
  scripts,
  onGenerateScripts,
  isGenerating,
}) => {
  const [selectedFileId, setSelectedFileId] = useState<string>(scripts[0]?.id || "pw-config");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);

  const activeFile = scripts.find((s) => s.id === selectedFileId) || scripts[0];

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadZip = async () => {
    if (scripts.length === 0) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();

      // Add README.md
      zip.file(
        "README.md",
        `# Automated QA Playwright Test Suite (POM)

Generated automatically by QA AI Agent from Product Requirements Document (PRD).

## Prerequisites
- Node.js v18+
- npm or yarn

## Installation
\`\`\`bash
npm install @playwright/test typescript
npx playwright install --with-deps
\`\`\`

## Run Tests
\`\`\`bash
# Run all tests headlessly
npx playwright test

# Run in UI mode
npx playwright test --ui

# Run with HTML report
npx playwright show-report
\`\`\`
`
      );

      // Add package.json
      zip.file(
        "package.json",
        JSON.stringify(
          {
            name: "qa-playwright-pom-suite",
            version: "1.0.0",
            private: true,
            scripts: {
              test: "playwright test",
              "test:ui": "playwright test --ui",
              "test:headed": "playwright test --headed",
            },
            devDependencies: {
              "@playwright/test": "^1.50.0",
              typescript: "^5.7.0",
            },
          },
          null,
          2
        )
      );

      // Add all script files
      scripts.forEach((file) => {
        zip.file(file.filename, file.code);
      });

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `playwright-automation-suite-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to generate zip:", err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            4
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Playwright Script Generation (POM)</h2>
            <p className="text-xs text-slate-500">
              Modular Page Object Model architecture separating locators, action methods, assertions, and test suites.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {scripts.length > 0 && (
            <button
              id="download-scripts-zip-btn"
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors disabled:opacity-50"
            >
              {isZipping ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Packaging ZIP...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-slate-300" />
                  <span>Download Scripts (ZIP)</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="p-6 space-y-4">
        {scripts.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* File explorer sidebar (5 cols) */}
            <div className="lg:col-span-4 border border-slate-200 rounded-xl bg-slate-50/60 p-3 space-y-2 max-h-[620px] overflow-y-auto">
              <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <FolderTree className="w-3.5 h-3.5 text-slate-400" />
                  <span>Project Files ({scripts.length})</span>
                </span>
                <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">TypeScript</span>
              </div>

              <div className="space-y-1">
                {scripts.map((file) => {
                  const isSelected = activeFile?.id === file.id;
                  return (
                    <button
                      key={file.id}
                      onClick={() => setSelectedFileId(file.id)}
                      className={`w-full text-left p-2.5 rounded-lg text-xs transition-all flex items-start justify-between gap-2 ${
                        isSelected
                          ? "bg-white text-indigo-900 font-semibold shadow-xs border border-indigo-200 ring-1 ring-indigo-500/20"
                          : "text-slate-700 hover:bg-slate-200/60 border border-transparent"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <FileCode className={`w-3.5 h-3.5 ${isSelected ? "text-indigo-600" : "text-slate-400"}`} />
                          <span className="font-mono text-xs truncate max-w-[180px]">{file.filename}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 block truncate">{file.badge}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {file.code.split("\n").length} L
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Code Viewer Panel (8 cols) */}
            <div className="lg:col-span-8 border border-slate-800 rounded-xl bg-[#0f172a] text-slate-100 flex flex-col overflow-hidden shadow-md">
              {/* Code viewer bar */}
              <div className="bg-[#1e293b] px-4 py-2.5 border-b border-slate-700 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span className="font-mono text-xs text-slate-300 ml-2 font-medium">
                    {activeFile?.filename}
                  </span>
                  <span className="text-[10px] font-medium bg-slate-700/80 text-indigo-300 px-2 py-0.5 rounded border border-slate-600">
                    {activeFile?.badge}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => activeFile && handleCopyCode(activeFile.code, activeFile.id)}
                    className="px-2.5 py-1 text-xs font-medium bg-slate-700/70 hover:bg-slate-700 text-slate-200 rounded flex items-center space-x-1 transition-colors"
                  >
                    {copiedId === activeFile?.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Code Body with line numbers */}
              <div className="p-4 overflow-x-auto max-h-[540px] font-mono text-xs leading-relaxed text-slate-200 select-text">
                <pre className="grid grid-cols-[auto_1fr] gap-x-4">
                  <div className="text-slate-600 select-none text-right pr-2 border-r border-slate-800 space-y-0.5">
                    {activeFile?.code.split("\n").map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <code className="text-slate-100 whitespace-pre overflow-x-auto space-y-0.5">
                    {activeFile?.code}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 px-4 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <Code2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No Playwright Scripts Generated Yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Generate Page Object Model classes and modular spec suites ready for local or Sauce Labs execution.
            </p>
            <button
              onClick={onGenerateScripts}
              disabled={isGenerating}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm"
            >
              Generate Playwright POM Codebase
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
