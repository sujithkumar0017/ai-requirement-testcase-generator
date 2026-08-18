import React, { useState, useEffect } from "react";
import {
  Terminal,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Globe,
  Layers,
  Copy,
  Check,
  Shield,
  Search,
  ExternalLink,
  Code2,
  FileText,
  RotateCw,
} from "lucide-react";
import { type BrowserPocResponse, type ApplicationSnapshot, type UiControl } from "../types";
import { validateAndSanitizeUrl } from "../utils/urlValidator";

export const BrowserPoc: React.FC = () => {
  const [targetUrl, setTargetUrl] = useState<string>("https://example.com");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [response, setResponse] = useState<BrowserPocResponse | null>(null);
  const [activeSnapshotTab, setActiveSnapshotTab] = useState<"controls" | "headings" | "forms" | "json">("controls");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  // Auto run initial test on mount if not yet executed
  useEffect(() => {
    handleRunPoc("https://example.com");
  }, []);

  const handleRunPoc = async (urlToTest: string) => {
    const sanitized = validateAndSanitizeUrl(urlToTest);
    if (!sanitized.isValid) {
      setResponse({
        success: false,
        verdict: "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME",
        testedUrl: urlToTest,
        technicalDetails: {
          browserEngine: "Chromium (Playwright)",
          launchedSuccessfully: false,
          pageLoadedSuccessfully: false,
          executionDurationMs: 0,
          runtimeRestrictions: ["Blocked by SSRF / URL validation guard"],
          errorMessage: sanitized.error || "Blocked URL format",
          technicalReason: sanitized.error,
        },
      });
      return;
    }

    setIsLoading(true);
    setResponse(null);
    const start = Date.now();
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);

    try {
      const res = await fetch("/api/poc/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: sanitized.normalizedUrl }),
      });
      const data: BrowserPocResponse = await res.json();
      setResponse(data);
    } catch (err: any) {
      setResponse({
        success: false,
        verdict: "BROWSER POC: NOT SUPPORTED IN CURRENT RUNTIME",
        testedUrl: urlToTest,
        technicalDetails: {
          browserEngine: "Chromium (Playwright)",
          launchedSuccessfully: false,
          pageLoadedSuccessfully: false,
          executionDurationMs: Date.now() - start,
          runtimeRestrictions: [],
          errorMessage: err.message || "Failed to reach backend endpoint",
          technicalReason: `Network or Server Exception: ${err.message}`,
        },
      });
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  const handleCopyJson = () => {
    if (response?.snapshot) {
      navigator.clipboard.writeText(JSON.stringify(response.snapshot, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    }
  };

  const filteredControls = (response?.snapshot?.controls || []).filter((c) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      c.accessibleName.toLowerCase().includes(term) ||
      c.type.toLowerCase().includes(term) ||
      c.role.toLowerCase().includes(term) ||
      c.tagName.toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Subtitle */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded-md bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wider">
            Technical Feasibility POC
          </span>
          <span className="text-xs text-slate-400">•</span>
          <span className="text-xs font-medium text-slate-500">Live Browser Exploration Verification</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1.5">
          Server-Side Browser Feasibility & Snapshot Inspector
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Executes real server-side headless Chromium sessions in this container to verify whether live web exploration, semantic DOM extraction, and accessible control discovery are supported.
        </p>
      </div>

      {/* Exploration Control Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Target Website to Explore:
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Globe className="w-4 h-4" />
              </div>
              <input
                id="input-poc-url"
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://example.com"
                disabled={isLoading}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-200 focus:border-blue-600 text-slate-900"
              />
            </div>
            <button
              id="btn-explore-poc"
              type="button"
              onClick={() => handleRunPoc(targetUrl)}
              disabled={isLoading || !targetUrl.trim()}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center space-x-2 transition-all shadow-xs shrink-0 ${
                isLoading
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              }`}
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Exploring... ({(elapsedMs / 1000).toFixed(1)}s)</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Explore Website</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Test Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">Quick Test Targets:</span>
          <button
            type="button"
            onClick={() => {
              setTargetUrl("https://example.com");
              handleRunPoc("https://example.com");
            }}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium transition-colors"
          >
            https://example.com (Clean Base)
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetUrl("https://news.ycombinator.com");
              handleRunPoc("https://news.ycombinator.com");
            }}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium transition-colors"
          >
            https://news.ycombinator.com (Dense Links & Inputs)
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetUrl("http://127.0.0.1:8080");
              handleRunPoc("http://127.0.0.1:8080");
            }}
            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-md font-medium transition-colors"
          >
            http://127.0.0.1 (Test SSRF Guard)
          </button>
        </div>
      </div>

      {/* Loading Progress State */}
      {isLoading && (
        <div className="bg-white rounded-xl border border-blue-200 p-8 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto animate-pulse">
            <RotateCw className="w-6 h-6 animate-spin" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Launching Playwright Browser Session...</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Starting headless Chromium, navigating to {targetUrl}, awaiting page rendered state, and extracting accessibility tree.
            </p>
          </div>
          <div className="text-xs font-mono text-blue-700 bg-blue-50 py-1.5 px-3 rounded-full inline-block">
            Elapsed: {(elapsedMs / 1000).toFixed(1)}s
          </div>
        </div>
      )}

      {/* Result Card & Evaluation Verdict */}
      {response && !isLoading && (
        <div className="space-y-6">
          {/* Main Verdict Card */}
          <div
            className={`rounded-xl border p-6 shadow-xs ${
              response.success
                ? "bg-emerald-50/60 border-emerald-300 text-emerald-950"
                : "bg-rose-50/60 border-rose-300 text-rose-950"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start space-x-3.5">
                {response.success ? (
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-200">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-rose-200">
                    <XCircle className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Technical Feasibility Evaluation Verdict
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold tracking-tight mt-0.5">
                    {response.verdict}
                  </h3>
                  <p className="text-xs mt-1 opacity-90">
                    {response.success
                      ? `Real headless Chromium session successfully launched, rendered the web page at '${response.testedUrl}', and parsed structured semantic controls.`
                      : response.technicalDetails.technicalReason || response.technicalDetails.errorMessage}
                  </p>
                </div>
              </div>

              {/* Execution Summary Pill */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1.5 rounded-lg bg-white/90 border border-slate-200 font-mono text-slate-800 shadow-2xs">
                  Engine: {response.technicalDetails.browserEngine}
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-white/90 border border-slate-200 font-mono text-slate-800 shadow-2xs">
                  Duration: {response.technicalDetails.executionDurationMs}ms
                </span>
              </div>
            </div>

            {/* Metrics Row (if snapshot available) */}
            {response.snapshot && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-5 border-t border-emerald-200/80">
                <div className="bg-white/80 rounded-lg p-3 border border-emerald-200">
                  <span className="text-xs text-slate-500 font-medium block">Page Title</span>
                  <span className="text-sm font-bold text-slate-900 truncate block mt-0.5" title={response.snapshot.pageTitle}>
                    {response.snapshot.pageTitle}
                  </span>
                </div>
                <div className="bg-white/80 rounded-lg p-3 border border-emerald-200">
                  <span className="text-xs text-slate-500 font-medium block">Headings</span>
                  <span className="text-sm font-bold text-slate-900 block mt-0.5">
                    {response.snapshot.stats.totalHeadings}
                  </span>
                </div>
                <div className="bg-white/80 rounded-lg p-3 border border-emerald-200">
                  <span className="text-xs text-slate-500 font-medium block">Buttons</span>
                  <span className="text-sm font-bold text-slate-900 block mt-0.5">
                    {response.snapshot.stats.totalButtons}
                  </span>
                </div>
                <div className="bg-white/80 rounded-lg p-3 border border-emerald-200">
                  <span className="text-xs text-slate-500 font-medium block">Links</span>
                  <span className="text-sm font-bold text-slate-900 block mt-0.5">
                    {response.snapshot.stats.totalLinks}
                  </span>
                </div>
                <div className="bg-white/80 rounded-lg p-3 border border-emerald-200">
                  <span className="text-xs text-slate-500 font-medium block">Inputs</span>
                  <span className="text-sm font-bold text-slate-900 block mt-0.5">
                    {response.snapshot.stats.totalInputs}
                  </span>
                </div>
                <div className="bg-white/80 rounded-lg p-3 border border-emerald-200">
                  <span className="text-xs text-slate-500 font-medium block">Forms</span>
                  <span className="text-sm font-bold text-slate-900 block mt-0.5">
                    {response.snapshot.stats.totalForms}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Structured Snapshot Inspector */}
          {response.snapshot && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Snapshot Tabs & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 py-4 border-b border-slate-200 gap-3 bg-slate-50/50">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setActiveSnapshotTab("controls")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeSnapshotTab === "controls"
                        ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    UI Controls ({response.snapshot.controls.length})
                  </button>
                  <button
                    onClick={() => setActiveSnapshotTab("headings")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeSnapshotTab === "headings"
                        ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    Headings ({response.snapshot.headings.length})
                  </button>
                  <button
                    onClick={() => setActiveSnapshotTab("forms")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeSnapshotTab === "forms"
                        ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    Forms ({response.snapshot.forms.length})
                  </button>
                  <button
                    onClick={() => setActiveSnapshotTab("json")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeSnapshotTab === "json"
                        ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    Raw JSON Snapshot
                  </button>
                </div>

                {activeSnapshotTab === "controls" && (
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Filter controls by name or type..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-8 pr-3 py-1 text-xs rounded-md border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Tab Content: UI Controls */}
              {activeSnapshotTab === "controls" && (
                <div className="overflow-x-auto">
                  {filteredControls.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No interactive controls matched the current filter.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-4">Accessible Name</th>
                          <th className="py-2.5 px-4">Type</th>
                          <th className="py-2.5 px-4">Role / Tag</th>
                          <th className="py-2.5 px-4">State</th>
                          <th className="py-2.5 px-4">Attributes / Destination</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredControls.map((ctrl) => (
                          <tr key={ctrl.id} className="hover:bg-slate-50/80">
                            <td className="py-2.5 px-4 font-medium text-slate-900">
                              {ctrl.accessibleName || "<unnamed>"}
                            </td>
                            <td className="py-2.5 px-4">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${
                                  ctrl.type === "button"
                                    ? "bg-blue-100 text-blue-800"
                                    : ctrl.type === "textbox" || ctrl.type === "password"
                                    ? "bg-amber-100 text-amber-800"
                                    : ctrl.type === "link"
                                    ? "bg-slate-100 text-slate-800"
                                    : "bg-purple-100 text-purple-800"
                                }`}
                              >
                                {ctrl.type}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">
                              {ctrl.role} &lt;{ctrl.tagName}&gt;
                            </td>
                            <td className="py-2.5 px-4">
                              <div className="flex items-center space-x-1.5">
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    ctrl.isVisible ? "bg-emerald-500" : "bg-slate-300"
                                  }`}
                                />
                                <span>{ctrl.isVisible ? "Visible" : "Hidden"}</span>
                                <span className="text-slate-300">•</span>
                                <span>{ctrl.isEnabled ? "Enabled" : "Disabled"}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-4 text-slate-500 font-mono text-[11px] max-w-xs truncate">
                              {ctrl.href ? (
                                <span title={ctrl.href} className="text-blue-600 truncate block">
                                  {ctrl.href}
                                </span>
                              ) : ctrl.placeholder ? (
                                <span>placeholder="{ctrl.placeholder}"</span>
                              ) : ctrl.isMandatory ? (
                                <span className="text-rose-600 font-semibold">required</span>
                              ) : (
                                "—"
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* Tab Content: Headings */}
              {activeSnapshotTab === "headings" && (
                <div className="p-6 space-y-3">
                  {response.snapshot.headings.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No heading tags (H1-H6) found on this page.</p>
                  ) : (
                    response.snapshot.headings.map((h, i) => (
                      <div
                        key={i}
                        className="flex items-center space-x-3 p-2.5 rounded-lg border border-slate-100 bg-slate-50/50"
                      >
                        <span className="w-8 h-6 rounded bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
                          H{h.level}
                        </span>
                        <span className="text-xs font-semibold text-slate-800">{h.text}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab Content: Forms */}
              {activeSnapshotTab === "forms" && (
                <div className="p-6 space-y-3">
                  {response.snapshot.forms.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No explicit &lt;form&gt; elements found on this page.</p>
                  ) : (
                    response.snapshot.forms.map((f, i) => (
                      <div key={i} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>Form ID: {f.id}</span>
                          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] uppercase font-mono">
                            {f.method || "GET"}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          Action Destination: <span className="font-mono">{f.action || "(same page)"}</span>
                        </p>
                        <p className="text-slate-600">
                          Controls inside form: <span className="font-semibold">{f.controlsCount}</span> • Submit button:{" "}
                          <span className="font-semibold">{f.hasSubmitButton ? "Present" : "None"}</span>
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab Content: Raw JSON */}
              {activeSnapshotTab === "json" && (
                <div className="p-4 bg-slate-950 text-slate-100 font-mono text-xs max-h-96 overflow-y-auto relative">
                  <button
                    onClick={handleCopyJson}
                    className="absolute top-4 right-4 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-sans flex items-center space-x-1.5 border border-slate-700 transition-colors"
                  >
                    {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedJson ? "Copied!" : "Copy JSON"}</span>
                  </button>
                  <pre className="whitespace-pre-wrap">{JSON.stringify(response.snapshot, null, 2)}</pre>
                </div>
              )}
            </div>
          )}

          {/* Technical Diagnostics */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Code2 className="w-4 h-4 text-blue-600" />
              <span>Runtime Diagnostics & Evaluation Criteria</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-semibold text-slate-800 block">Playwright Engine Status</span>
                <p>
                  Chromium 151.0 installed in <code className="font-mono text-slate-800">/root/.cache/ms-playwright/chromium-1234</code>. Launched with single-process, no-sandbox, and GPU disabled container flags.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-semibold text-slate-800 block">Security Guard Profile</span>
                <p>
                  Active SSRF blocking for 127.0.0.1, localhost, 169.254.169.254, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, and non-http(s) protocols.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
