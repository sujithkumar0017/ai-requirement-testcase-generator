import React, { useState } from "react";
import { Settings2, KeyRound, Globe, ShieldCheck, CheckCircle2, ChevronDown, ChevronUp, AlertCircle, RefreshCw } from "lucide-react";
import { type QaConfig } from "../types/pipeline.js";

interface ConfigurationPanelProps {
  config: QaConfig;
  onChange: (newConfig: QaConfig) => void;
  onRunLiveFeasibility: () => void;
  isPocChecking: boolean;
  pocStatus: "idle" | "pass" | "fail";
  pocReason?: string;
}

export const ConfigurationPanel: React.FC<ConfigurationPanelProps> = ({
  config,
  onChange,
  onRunLiveFeasibility,
  isPocChecking,
  pocStatus,
  pocReason,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [saveToast, setSaveToast] = useState(false);

  const handleInputChange = (field: keyof QaConfig, value: string) => {
    onChange({ ...config, [field]: value });
  };

  const handleSave = () => {
    try {
      localStorage.setItem("qa_agent_config", JSON.stringify(config));
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 2500);
    } catch {
      // Ignore localStorage restrictions if any
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden transition-all mb-8">
      {/* Configuration Header */}
      <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Settings2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">CONFIGURATION</h2>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-500 font-medium">Connect your QA automation stack</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Sauce Labs credentials, Jira defect integration, email notifications, and live browser target.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {saveToast && (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 animate-fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
            </span>
          )}
          <button
            id="toggle-config-collapse-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-200/60 transition-colors"
            title={isCollapsed ? "Expand Configuration" : "Collapse Configuration"}
          >
            {isCollapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Configuration Content */}
      {!isCollapsed && (
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Sauce Labs Username */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Sauce Labs Username
              </label>
              <input
                id="cfg-sauce-username"
                type="text"
                value={config.sauceUsername}
                onChange={(e) => handleInputChange("sauceUsername", e.target.value)}
                placeholder="e.g. oauth-standard-user"
                className="w-full px-3.5 py-2 text-sm bg-slate-50/60 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Sauce Labs Access Key */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Sauce Labs Access Key
              </label>
              <input
                id="cfg-sauce-access-key"
                type="password"
                value={config.sauceAccessKey}
                onChange={(e) => handleInputChange("sauceAccessKey", e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full px-3.5 py-2 text-sm bg-slate-50/60 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Jira Project URL */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Jira Project URL
              </label>
              <input
                id="cfg-jira-url"
                type="url"
                value={config.jiraProjectUrl}
                onChange={(e) => handleInputChange("jiraProjectUrl", e.target.value)}
                placeholder="https://your-company.atlassian.net/jira"
                className="w-full px-3.5 py-2 text-sm bg-slate-50/60 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Jira API Token */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Jira API Token
              </label>
              <input
                id="cfg-jira-token"
                type="password"
                value={config.jiraApiToken}
                onChange={(e) => handleInputChange("jiraApiToken", e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full px-3.5 py-2 text-sm bg-slate-50/60 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Jira Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Jira Email Address
              </label>
              <input
                id="cfg-jira-email"
                type="email"
                value={config.jiraEmail}
                onChange={(e) => handleInputChange("jiraEmail", e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2 text-sm bg-slate-50/60 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Report Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Report Email Destination
              </label>
              <input
                id="cfg-report-email"
                type="email"
                value={config.reportEmail}
                onChange={(e) => handleInputChange("reportEmail", e.target.value)}
                placeholder="qa-reports@company.com"
                className="w-full px-3.5 py-2 text-sm bg-slate-50/60 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Target App URL & Browser Feasibility Check */}
          <div className="pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Application URL (Browser Exploration & Test Execution)
              </label>
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cfg-target-url"
                    type="url"
                    value={config.targetAppUrl}
                    onChange={(e) => handleInputChange("targetAppUrl", e.target.value)}
                    placeholder="https://www.saucedemo.com"
                    className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50/60 border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono text-xs"
                  />
                </div>
                <button
                  id="cfg-test-poc-btn"
                  onClick={onRunLiveFeasibility}
                  disabled={isPocChecking}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg flex items-center space-x-1.5 transition-colors disabled:opacity-50"
                  title="Verify headless browser launch and DOM reachability"
                >
                  {isPocChecking ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                      <span>Checking...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Verify Browser POC</span>
                    </>
                  )}
                </button>
              </div>

              {/* Status banner */}
              {pocStatus === "pass" && (
                <div className="mt-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>BROWSER POC: PASS</strong> — Headless Chromium verified target app DOM & interactive controls.
                  </span>
                </div>
              )}
              {pocStatus === "fail" && (
                <div className="mt-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    <strong>BROWSER POC: REJECTED</strong> — {pocReason || "URL validation or connectivity failed"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3 self-end lg:self-center">
              <button
                id="cfg-save-settings-btn"
                onClick={handleSave}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg shadow-sm transition-colors"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
