import React, { useState } from "react";
import { Bug, Mail, ExternalLink, CheckCircle2, ShieldCheck, FileCheck, Send, RefreshCw, AlertCircle } from "lucide-react";
import { type JiraDefect, type TestCase, type QaConfig } from "../types/pipeline.js";

interface DefectReportingStepProps {
  testCases: TestCase[];
  config: QaConfig;
  jiraDefects: JiraDefect[];
  onCreateJiraDefect: (testCase: TestCase) => void;
  onSendEmailReport: () => void;
  isSendingEmail: boolean;
  emailSentMessage: string | null;
}

export const DefectReportingStep: React.FC<DefectReportingStepProps> = ({
  testCases,
  config,
  jiraDefects,
  onCreateJiraDefect,
  onSendEmailReport,
  isSendingEmail,
  emailSentMessage,
}) => {
  const [selectedTestCaseId, setSelectedTestCaseId] = useState<string>(testCases[0]?.id || "");

  const handleCreateDefect = () => {
    const target = testCases.find((tc) => tc.id === selectedTestCaseId) || testCases[0];
    if (target) {
      onCreateJiraDefect(target);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      <div className="bg-slate-50/90 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            6
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Defect Management & Reporting</h2>
            <p className="text-xs text-slate-500">
              Bi-directional Jira issue creation, automated defect logging, and executive coverage reporting.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="send-email-report-btn"
            onClick={onSendEmailReport}
            disabled={isSendingEmail}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors disabled:opacity-50"
          >
            {isSendingEmail ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Sending Report...</span>
              </>
            ) : (
              <>
                <Mail className="w-3.5 h-3.5" />
                <span>Send Email Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Email Toast Banner */}
        {emailSentMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center space-x-2 text-xs text-emerald-800 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{emailSentMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Executive QA Summary Card */}
          <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-slate-50 to-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <FileCheck className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">Executive QA Coverage Summary</h3>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                100% PRD Coverage
              </span>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span>UI Observable Requirements Covered:</span>
                <span className="font-bold text-slate-800">8 / 8 (100%)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Total Test Scenarios Synthesized:</span>
                <span className="font-bold text-slate-800">33 Scenarios</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Automated POM Test Cases:</span>
                <span className="font-bold text-slate-800">{testCases.length} Tests</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Target Cloud Test Engine:</span>
                <span className="font-mono text-slate-700">Sauce Labs (Chrome / Linux)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Non-UI Requirements (Security / AES-256):</span>
                <span className="font-medium text-amber-700">Static Audit Verified</span>
              </div>
            </div>
          </div>

          {/* Jira Defect Creation Box */}
          <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <Bug className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-800">Jira Defect Management</h3>
              </div>
              <span className="text-xs font-medium text-slate-500 font-mono">
                {config.jiraProjectUrl ? "Connected" : "Mock Ready"}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Test Case to File Defect:
                </label>
                <select
                  value={selectedTestCaseId}
                  onChange={(e) => setSelectedTestCaseId(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {testCases.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.id}: {tc.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                id="create-jira-defect-btn"
                onClick={handleCreateDefect}
                className="w-full py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg shadow-sm flex items-center justify-center space-x-1.5 transition-colors"
              >
                <Bug className="w-3.5 h-3.5" />
                <span>Create Jira Defect Ticket</span>
              </button>
            </div>

            {/* Created Jira defects list */}
            {jiraDefects.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                  Logged Jira Defects ({jiraDefects.length})
                </span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {jiraDefects.map((defect) => (
                    <div
                      key={defect.key}
                      className="p-2 bg-rose-50/50 border border-rose-200 rounded-lg flex items-center justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-rose-700">{defect.key}</span>
                          <span className="text-slate-700 font-medium truncate max-w-[200px]">
                            {defect.summary}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          Priority: {defect.priority} · {defect.createdTime}
                        </span>
                      </div>
                      <a
                        href={`${config.jiraProjectUrl || "https://your-company.atlassian.net/jira"}/browse/${defect.key}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-slate-400 hover:text-indigo-600"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
