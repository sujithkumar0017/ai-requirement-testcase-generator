import React from "react";
import { Bot, Sparkles, ShieldCheck, PlayCircle, Layers } from "lucide-react";

interface HeaderProps {
  onStartPipeline: () => void;
  isPipelineRunning: boolean;
  activeStep: number;
}

export const Header: React.FC<HeaderProps> = ({
  onStartPipeline,
  isPipelineRunning,
  activeStep,
}) => {
  return (
    <header className="w-full bg-[#16162a] text-white border-b border-slate-800/80 shadow-md">
      {/* Top micro bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between border-b border-slate-800/60 text-xs">
        <div className="flex items-center space-x-2 text-slate-300">
          <div className="w-6 h-6 rounded-md bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
            <Bot className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-white tracking-wide">QA AI Agent</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">PRD to QA automation workflow</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 text-emerald-400 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>AI Model: Gemini 3.7 Flash</span>
          </div>
          <div className="text-slate-400 hidden sm:inline-block">
            Playwright Engine: <span className="text-slate-200">Chromium v1.50</span>
          </div>
        </div>
      </div>

      {/* Main Banner Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span>Upload a PRD and generate test coverage automatically</span>
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            Generate scenarios, create test cases, build Playwright Page Object Model (POM) scripts, execute them on Sauce Labs / live browser, and raise Jira defects automatically.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            id="start-qa-pipeline-header-btn"
            onClick={onStartPipeline}
            disabled={isPipelineRunning}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center space-x-2 transition-all shadow-lg ${
              isPipelineRunning
                ? "bg-indigo-700/60 text-indigo-200 cursor-wait animate-pulse"
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 hover:shadow-indigo-600/50"
            }`}
          >
            {isPipelineRunning ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Running Pipeline (Step {activeStep}/6)...</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4" />
                <span>Start QA Pipeline</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
