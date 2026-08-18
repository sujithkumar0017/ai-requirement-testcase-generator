import React from "react";
import { Terminal, Trash2, ShieldCheck, CheckCircle2, Info, AlertTriangle, AlertCircle, Sparkles } from "lucide-react";
import { type ActivityLogItem } from "../types/pipeline.js";

interface ActivityLogProps {
  logs: ActivityLogItem[];
  onClearLogs: () => void;
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ logs, onClearLogs }) => {
  const getBadgeStyle = (type: ActivityLogItem["type"]) => {
    switch (type) {
      case "success":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "pipeline":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "warning":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "error":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      <div className="bg-slate-50/90 px-6 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <Terminal className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Real-Time Activity Log</h3>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500 font-mono">{logs.length} events recorded</span>
        </div>

        <button
          onClick={onClearLogs}
          className="text-xs text-slate-400 hover:text-slate-600 flex items-center space-x-1 p-1 rounded hover:bg-slate-200/50 transition-colors"
          title="Clear Log Console"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>

      <div className="p-4 bg-slate-900 text-slate-200 font-mono text-xs max-h-64 overflow-y-auto space-y-2 select-text">
        {logs.length > 0 ? (
          logs.map((item) => (
            <div key={item.id} className="flex items-start space-x-2.5 leading-relaxed">
              <span className="text-slate-500 text-[11px] shrink-0">{item.timestamp}</span>
              <span
                className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded border ${
                  item.type === "success"
                    ? "bg-emerald-950/80 text-emerald-400 border-emerald-800"
                    : item.type === "pipeline"
                    ? "bg-indigo-950/80 text-indigo-400 border-indigo-800"
                    : item.type === "error"
                    ? "bg-rose-950/80 text-rose-400 border-rose-800"
                    : item.type === "warning"
                    ? "bg-amber-950/80 text-amber-400 border-amber-800"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}
              >
                {item.type}
              </span>
              <span className="text-slate-200 flex-1">{item.message}</span>
            </div>
          ))
        ) : (
          <div className="text-slate-500 italic">No activity recorded yet. Start QA Pipeline to stream events.</div>
        )}
      </div>
    </div>
  );
};
