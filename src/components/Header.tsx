import { Code, Terminal, Activity } from "lucide-react";

interface HeaderProps {
  backendOnline: boolean | null;
  onNewScan: () => void;
}

export default function Header({ backendOnline, onNewScan }: HeaderProps) {
  return (
    <header className="border-b border-gray-100 bg-white sticky top-0 z-50 shadow-xs" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand logo/title */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onNewScan} id="header-logo-container">
          <div className="p-2.5 bg-gray-950 text-white rounded-xl shadow-xs" id="header-logo-badge">
            <Code className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-sans font-bold text-lg tracking-tight text-gray-900 leading-none">
              Code Analyzer
            </span>
            <span className="text-xs font-mono text-gray-500 tracking-wider uppercase mt-1">
              AI Agent Inspector
            </span>
          </div>
        </div>

        {/* Right side status indicators & actions */}
        <div className="flex items-center space-x-4" id="header-actions">
          {/* Health check badge */}
          <div
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              backendOnline === true
                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                : backendOnline === false
                ? "bg-rose-50 text-rose-700 border border-rose-100"
                : "bg-amber-50 text-amber-700 border border-amber-100"
            }`}
            id="backend-health-badge"
          >
            <Activity className={`h-3.5 w-3.5 ${backendOnline === true ? "animate-pulse" : ""}`} />
            <span className="font-sans">
              {backendOnline === true
                ? "Agent Service Online"
                : backendOnline === false
                ? "Agent Service Offline"
                : "Connecting Agent..."}
            </span>
          </div>

          <button
            onClick={onNewScan}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 hover:text-gray-900 rounded-lg text-sm font-medium transition-colors border border-gray-200 shadow-2xs"
            id="new-scan-btn"
          >
            <Terminal className="h-4 w-4" />
            <span>New Session</span>
          </button>
        </div>
      </div>
    </header>
  );
}
