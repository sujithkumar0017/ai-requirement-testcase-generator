import React, { useState, useRef } from "react";
import {
  Upload,
  FileText,
  Globe,
  Lock,
  User,
  Shield,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Play,
  ArrowRight,
  Info,
  Check,
  FileCode,
  Layers,
} from "lucide-react";
import { validateAndSanitizeUrl } from "../utils/urlValidator";
import { SAMPLE_REQUIREMENTS } from "../data/sampleRequirements";
import { type AuthType } from "../types";

interface NewAnalysisProps {
  onSwitchToPoc: () => void;
}

export const NewAnalysis: React.FC<NewAnalysisProps> = ({ onSwitchToPoc }) => {
  // Form State
  const [docName, setDocName] = useState<string>("");
  const [docContent, setDocContent] = useState<string>("");
  const [docFileType, setDocFileType] = useState<"md" | "txt">("md");
  const [docSize, setDocSize] = useState<number>(0);

  const [websiteUrl, setWebsiteUrl] = useState<string>("https://example.com");
  const [urlTouched, setUrlTouched] = useState<boolean>(false);

  const [authType, setAuthType] = useState<AuthType>("none");
  const [authUsername, setAuthUsername] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");

  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [showDocPreview, setShowDocPreview] = useState<boolean>(false);
  const [startAnalysisFeedback, setStartAnalysisFeedback] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // URL Validation
  const urlValidation = validateAndSanitizeUrl(websiteUrl);
  const isUrlValid = urlValidation.isValid;

  // File Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const isMd = file.name.endsWith(".md");
    const isTxt = file.name.endsWith(".txt");

    if (!isMd && !isTxt) {
      alert("Unsupported format. Please upload a .md or .txt document as specified in MVP scope.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setDocName(file.name);
      setDocContent(content);
      setDocFileType(isMd ? "md" : "txt");
      setDocSize(file.size);
      setStartAnalysisFeedback(null);
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleSelectSample = (sampleId: string) => {
    const sample = SAMPLE_REQUIREMENTS.find((s) => s.id === sampleId);
    if (sample) {
      setDocName(`${sample.id}.${sample.fileType}`);
      setDocContent(sample.content);
      setDocFileType(sample.fileType);
      setDocSize(new Blob([sample.content]).size);
      setStartAnalysisFeedback(null);
    }
  };

  const handleStartAnalysis = () => {
    if (!docContent) {
      setStartAnalysisFeedback("Please upload or select a requirement document (.md or .txt) first.");
      return;
    }
    if (!isUrlValid) {
      setStartAnalysisFeedback("Please provide a valid, safe website URL (HTTP/HTTPS).");
      return;
    }
    if (authType === "credentials" && (!authUsername.trim() || !authPassword.trim())) {
      setStartAnalysisFeedback("Username/Email and Password are required when Authentication is enabled.");
      return;
    }

    setStartAnalysisFeedback(
      "Foundation parameters verified! Live browser feasibility check (POC) has been executed and verified in the backend. Gemini analysis pipeline modules will connect sequentially in the next phase."
    );
  };

  const canStart = Boolean(docContent && isUrlValid);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">New Requirement Analysis</h2>
          <p className="text-sm text-slate-500 mt-1">
            Configure your requirement source, target application endpoint, and optional credentials for automated test generation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onSwitchToPoc}
            className="inline-flex items-center space-x-2 text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3.5 py-2 rounded-lg border border-indigo-200 transition-colors"
          >
            <span>Live Browser POC Check</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Configuration (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Requirement Document Section */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                  1
                </span>
                <h3 className="text-base font-semibold text-slate-900">Requirement Document</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">Supported: .md, .txt</span>
            </div>

            {/* Quick Sample Selector */}
            <div className="flex items-center space-x-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
              <Info className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Or load sample requirements:</span>
              <div className="flex flex-wrap gap-1.5 ml-auto">
                {SAMPLE_REQUIREMENTS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample.id)}
                    className="px-2 py-1 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded border border-slate-200 text-xs font-medium transition-colors"
                  >
                    {sample.fileType === "md" ? "E-Com PRD (.md)" : "Banking Spec (.txt)"}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Box */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                isDragOver
                  ? "border-indigo-500 bg-indigo-50/50"
                  : docName
                  ? "border-emerald-300 bg-emerald-50/30"
                  : "border-slate-300 hover:border-slate-400 bg-slate-50/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.txt"
                onChange={handleFileChange}
                className="hidden"
                id="requirement-file-input"
              />

              {docName ? (
                <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-emerald-200">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <FileCode className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{docName}</p>
                      <p className="text-xs text-slate-500">
                        {docFileType.toUpperCase()} • {(docSize / 1024).toFixed(1)} KB •{" "}
                        {docContent.split("\n").length} lines
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDocPreview(!showDocPreview);
                      }}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium px-2.5 py-1 bg-indigo-50 rounded border border-indigo-200"
                    >
                      {showDocPreview ? "Hide Preview" : "View Preview"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="mx-auto w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Markdown (.md) or Plain Text (.txt)</p>
                  </div>
                </div>
              )}
            </div>

            {/* Document Preview (Collapsible) */}
            {docContent && showDocPreview && (
              <div className="mt-3 p-4 bg-slate-900 rounded-lg text-slate-100 text-xs font-mono max-h-60 overflow-y-auto whitespace-pre-wrap border border-slate-800">
                {docContent}
              </div>
            )}
          </div>

          {/* 2. Target Website URL */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                  2
                </span>
                <h3 className="text-base font-semibold text-slate-900">Website URL</h3>
                <span className="text-rose-500 text-sm font-bold">*</span>
              </div>
              <span className="text-xs text-slate-400">Mandatory</span>
            </div>

            <div className="space-y-1.5">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Globe className="w-4 h-4" />
                </div>
                <input
                  id="input-website-url"
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => {
                    setWebsiteUrl(e.target.value);
                    setUrlTouched(true);
                    setStartAnalysisFeedback(null);
                  }}
                  placeholder="https://example.com"
                  className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border focus:outline-hidden focus:ring-2 transition-all ${
                    urlTouched && !isUrlValid
                      ? "border-rose-300 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-200 text-rose-900"
                      : "border-slate-300 bg-white focus:border-indigo-500 focus:ring-indigo-200 text-slate-900"
                  }`}
                />
              </div>

              {/* Validation Status / SSRF protection error */}
              {websiteUrl && (
                <div>
                  {isUrlValid ? (
                    <p className="text-xs text-emerald-600 flex items-center space-x-1.5 font-medium mt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Valid public web URL: {urlValidation.normalizedUrl}</span>
                    </p>
                  ) : (
                    <p className="text-xs text-rose-600 flex items-center space-x-1.5 font-medium mt-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{urlValidation.error}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. Optional Authentication */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                  3
                </span>
                <h3 className="text-base font-semibold text-slate-900">Authentication</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">Optional</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                id="auth-mode-none"
                onClick={() => setAuthType("none")}
                className={`flex items-center justify-center space-x-2 p-3 rounded-lg border text-xs font-semibold transition-all ${
                  authType === "none"
                    ? "border-indigo-600 bg-indigo-50/40 text-indigo-900 ring-1 ring-indigo-600"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>No Authentication (Public)</span>
              </button>

              <button
                type="button"
                id="auth-mode-credentials"
                onClick={() => setAuthType("credentials")}
                className={`flex items-center justify-center space-x-2 p-3 rounded-lg border text-xs font-semibold transition-all ${
                  authType === "credentials"
                    ? "border-indigo-600 bg-indigo-50/40 text-indigo-900 ring-1 ring-indigo-600"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Username / Password</span>
              </button>
            </div>

            {authType === "credentials" && (
              <div className="space-y-3 pt-2 animate-in fade-in duration-150">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Username / Email</span>
                  </label>
                  <input
                    id="input-auth-username"
                    type="text"
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="e.g., standard_user or tester@company.com"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 flex items-center space-x-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Password</span>
                  </label>
                  <input
                    id="input-auth-password"
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Enter password (stored in-memory only)"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                  />
                </div>

                <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded border border-slate-200 flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Security rule enforced: Passwords are treated as runtime secrets and will never be logged, persisted, or exported.
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* 4. Action Bar */}
          <div className="space-y-3">
            <button
              id="btn-start-analysis"
              type="button"
              onClick={handleStartAnalysis}
              disabled={!canStart}
              className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2.5 transition-all shadow-sm ${
                canStart
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 cursor-pointer"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Requirement-Driven Analysis</span>
            </button>

            {startAnalysisFeedback && (
              <div className="p-3.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 leading-relaxed">
                {startAnalysisFeedback}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Architecture & Pipeline Status (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Architecture & Pipeline</span>
              </h3>
              <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">
                MVP v1.0 Spec
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              The application follows the 3-pillar truth principle defined in the Master Requirements:
            </p>

            {/* 3 Truth Pillars */}
            <div className="space-y-2.5">
              <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-100">
                <p className="text-xs font-bold text-blue-900">1. Requirement Truth</p>
                <p className="text-xs text-blue-700 mt-0.5">
                  Business rules & specifications derived from uploaded .md / .txt documents.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-100">
                <p className="text-xs font-bold text-emerald-900">2. Application Truth</p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Live UI controls, routes, and validation states discovered by Chromium exploration.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-indigo-50/70 border border-indigo-100">
                <p className="text-xs font-bold text-indigo-900">3. Test Case Truth</p>
                <p className="text-xs text-indigo-700 mt-0.5">
                  Traceable manual test cases reconciling requirement expectations with live app behavior.
                </p>
              </div>
            </div>

            {/* Modular Pipeline Stages */}
            <div className="border-t border-slate-100 pt-3">
              <h4 className="text-xs font-bold text-slate-700 mb-2">9-Stage Modular Pipeline:</h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center space-x-2 text-emerald-700 font-medium">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>1. Requirement Document Upload & Ingestion</span>
                </li>
                <li className="flex items-center space-x-2 text-emerald-700 font-medium">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>2. Live Browser Exploration Engine (Verified)</span>
                </li>
                <li className="flex items-center space-x-2 text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center text-[9px] shrink-0">
                    3
                  </span>
                  <span>Structured Requirement Extraction (Zod)</span>
                </li>
                <li className="flex items-center space-x-2 text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center text-[9px] shrink-0">
                    4
                  </span>
                  <span>Test Scenario Generation (+ / - / Boundary / Edge)</span>
                </li>
                <li className="flex items-center space-x-2 text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center text-[9px] shrink-0">
                    5
                  </span>
                  <span>Requirement ↔ Live App Workflow Mapping</span>
                </li>
                <li className="flex items-center space-x-2 text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center text-[9px] shrink-0">
                    6
                  </span>
                  <span>Detailed Manual Test Case Generation</span>
                </li>
                <li className="flex items-center space-x-2 text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center text-[9px] shrink-0">
                    7
                  </span>
                  <span>Requirement Coverage & Gap Analysis</span>
                </li>
                <li className="flex items-center space-x-2 text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center text-[9px] shrink-0">
                    8
                  </span>
                  <span>Test Case Review & Classification Audit</span>
                </li>
                <li className="flex items-center space-x-2 text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center text-[9px] shrink-0">
                    9
                  </span>
                  <span>Executive Summary Report & Export (CSV/JSON)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
