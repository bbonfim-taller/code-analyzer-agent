import { useState } from "react";
import {
  Sparkles,
  Bug,
  ShieldAlert,
  Zap,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Settings,
  Search,
  ChevronDown,
  Info,
} from "lucide-react";
import { CodeAnalysisResult, Issue } from "../types";
import MetricsDisplay from "./MetricsDisplay";

interface AnalysisResultsProps {
  result: CodeAnalysisResult;
  code: string;
}

export default function AnalysisResults({ result, code }: AnalysisResultsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const [issueSearch, setIssueSearch] = useState("");
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);

  // Filter issues locally based on category, severity, and search term
  const filteredIssues = result.issues.filter((issue) => {
    const categoryMatch = selectedCategory === "all" || issue.category === selectedCategory;
    const severityMatch = selectedSeverity === "all" || issue.severity === selectedSeverity;
    const textMatch =
      issue.description.toLowerCase().includes(issueSearch.toLowerCase()) ||
      issue.suggestion.toLowerCase().includes(issueSearch.toLowerCase());

    return categoryMatch && severityMatch && textMatch;
  });

  const handleCopyRawJson = () => {
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopiedRaw(true);
    setTimeout(() => setCopiedRaw(false), 2000);
  };

  const handleCopySuggestion = (suggestionText: string, id: string) => {
    navigator.clipboard.writeText(suggestionText);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleDownloadReport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `code_analysis_report_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Icon selector based on category
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "bug":
        return <Bug className="h-4 w-4 text-rose-500" />;
      case "security":
        return <ShieldAlert className="h-4 w-4 text-red-600" />;
      case "performance":
        return <Zap className="h-4 w-4 text-amber-500" />;
      case "style":
        return <Sparkles className="h-4 w-4 text-indigo-500" />;
      default:
        return <Settings className="h-4 w-4 text-slate-500" />;
    }
  };

  // Color mappings for severities
  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case "high":
        return {
          badge: "bg-red-50 text-red-700 border-red-100",
          border: "border-l-4 border-l-red-500",
          accent: "text-red-700 bg-red-50/50",
        };
      case "medium":
        return {
          badge: "bg-amber-50 text-amber-700 border-amber-100",
          border: "border-l-4 border-l-amber-500",
          accent: "text-amber-700 bg-amber-50/50",
        };
      default:
        return {
          badge: "bg-slate-100 text-slate-700 border-slate-200",
          border: "border-l-4 border-l-slate-400",
          accent: "text-slate-700 bg-slate-50",
        };
    }
  };

  return (
    <div className="space-y-6" id="analysis-results-panel">
      {/* Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4" id="results-toolbar">
        <div>
          <h2 className="text-xl font-bold font-sans text-gray-900 tracking-tight">Audit Report</h2>
          <p className="text-xs text-gray-500">Inspection finished with structured machine analysis.</p>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto" id="toolbar-buttons">
          <button
            onClick={() => setShowRawJson(!showRawJson)}
            className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 hover:text-gray-900 rounded-lg text-xs font-medium transition-colors shadow-2xs cursor-pointer flex items-center space-x-1"
            id="toggle-raw-json-btn"
          >
            <Info className="h-3.5 w-3.5" />
            <span>{showRawJson ? "Hide Raw Data" : "Inspect JSON"}</span>
          </button>

          <button
            onClick={handleCopyRawJson}
            className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 hover:text-gray-900 rounded-lg text-xs font-medium transition-colors shadow-2xs cursor-pointer flex items-center space-x-1"
            id="copy-json-btn"
          >
            {copiedRaw ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedRaw ? "Copied" : "Copy Payload"}</span>
          </button>

          <button
            onClick={handleDownloadReport}
            className="px-3 py-1.5 bg-gray-950 hover:bg-gray-900 text-white rounded-lg text-xs font-medium transition-all shadow-2xs cursor-pointer flex items-center space-x-1 active:scale-98"
            id="download-report-btn"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {/* Raw JSON inspection drawer/panel */}
      {showRawJson && (
        <div className="bg-gray-900 rounded-2xl p-4 shadow-inner border border-gray-800 transition-all" id="raw-json-panel">
          <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-3">
            <span className="text-xs text-gray-400 font-mono">Payload: structured_output.json</span>
            <button
              onClick={handleCopyRawJson}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-mono flex items-center space-x-1 cursor-pointer"
              id="raw-json-panel-copy-btn"
            >
              {copiedRaw ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
              <span>{copiedRaw ? "Copied!" : "Copy"}</span>
            </button>
          </div>
          <pre className="text-xs text-gray-300 font-mono overflow-x-auto max-h-[300px] whitespace-pre-wrap leading-normal" id="raw-json-pre">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      {/* LLM Sparkle Summary Block */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-gray-950 via-slate-900 to-gray-950 p-6 text-white shadow-lg border border-slate-800" id="results-summary-card">
        {/* Subtle decorative grid background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))] pointer-events-none"></div>

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="h-4 w-4 animate-pulse text-indigo-400" />
              <span>Inspection Summary Overview</span>
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-gray-200">
              {result.summary}
            </p>
          </div>
        </div>
      </div>

      {/* MetricsDisplay Bento Row */}
      <div id="results-metrics-grid">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
          Agent Metrics Audit
        </h3>
        <MetricsDisplay metrics={result.metrics} />
      </div>

      {/* Core Issues Section */}
      <div className="space-y-4" id="results-issues-section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-2" id="issues-section-header">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
            Detected Code Issues ({result.issues.length})
          </h3>

          {/* Filtering selectors */}
          <div className="flex flex-wrap items-center gap-2" id="issues-filters-row">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-700 outline-hidden cursor-pointer shadow-2xs"
              id="filter-category-dropdown"
            >
              <option value="all">All Types</option>
              <option value="bug">Bugs</option>
              <option value="security">Security</option>
              <option value="performance">Performance</option>
              <option value="style">Style</option>
            </select>

            {/* Severity Filter */}
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-700 outline-hidden cursor-pointer shadow-2xs"
              id="filter-severity-dropdown"
            >
              <option value="all">All Severities</option>
              <option value="high">High Only</option>
              <option value="medium">Medium Only</option>
              <option value="low">Low Only</option>
            </select>
          </div>
        </div>

        {/* Local Search input for issues */}
        <div className="relative max-w-md" id="issues-search-bar">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search within code issues..."
            value={issueSearch}
            onChange={(e) => setIssueSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 bg-white rounded-lg text-xs text-gray-800 outline-hidden focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-all shadow-2xs"
            id="issues-search-input"
          />
        </div>

        {/* Dynamic Issues List */}
        <div className="space-y-4" id="issues-list-container">
          {filteredIssues.length === 0 ? (
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-8 text-center" id="empty-issues-celebration">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-2 stroke-1.5" />
              <h4 className="font-bold text-emerald-900 text-sm">Prisinte Health Verification</h4>
              <p className="text-xs text-emerald-700/80 max-w-md mx-auto mt-1">
                No active concerns matching your criteria. Either the code is clean or your filters exclude the results!
              </p>
            </div>
          ) : (
            filteredIssues.map((issue, idx) => {
              const styles = getSeverityStyles(issue.severity);
              return (
                <div
                  key={idx}
                  className={`bg-white rounded-xl border border-gray-150 shadow-2xs overflow-hidden transition-all hover:shadow-xs ${styles.border}`}
                  id={`issue-card-${idx}`}
                >
                  {/* Issue Header Bar */}
                  <div className="px-4 py-3 bg-gray-50/40 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2" id={`issue-card-header-${idx}`}>
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-white rounded-md border border-gray-100 shadow-2xs flex items-center justify-center">
                        {getCategoryIcon(issue.category)}
                      </div>
                      <span className="text-xs font-semibold text-gray-800 capitalize font-sans">
                        {issue.category} Issue
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-[11px] font-mono font-medium text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                        {issue.line > 0 ? `Line ${issue.line}` : "Global Scope"}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${styles.badge}`}
                      id={`issue-card-severity-badge-${idx}`}
                    >
                      {issue.severity} Severity
                    </span>
                  </div>

                  {/* Issue Content Block */}
                  <div className="p-4 space-y-3.5" id={`issue-card-body-${idx}`}>
                    {/* Description */}
                    <div className="text-xs sm:text-sm text-gray-700 leading-relaxed font-sans" id={`issue-card-description-${idx}`}>
                      {issue.description}
                    </div>

                    {/* Practical Refactoring Suggestion block */}
                    <div className="rounded-lg bg-gray-50 border border-gray-150 p-3.5 relative" id={`issue-card-suggestion-block-${idx}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center">
                          <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" />
                          Recommended Solution Proposal
                        </span>
                        <button
                          onClick={() => handleCopySuggestion(issue.suggestion, `sug-${idx}`)}
                          className="text-[10px] text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-0.5 cursor-pointer"
                          title="Copy suggestion proposal"
                          id={`issue-copy-sug-btn-${idx}`}
                        >
                          {copiedText === `sug-${idx}` ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>{copiedText === `sug-${idx}` ? "Copied" : "Copy"}</span>
                        </button>
                      </div>

                      {/* Code Block or standard formatting */}
                      <pre className="text-xs text-gray-800 font-mono whitespace-pre-wrap leading-normal mt-2 bg-white/50 p-2.5 rounded-md border border-gray-200/50" id={`issue-suggestion-pre-${idx}`}>
                        <code>{issue.suggestion}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* General Suggestions Checklist Section */}
      {result.suggestions && result.suggestions.length > 0 && (
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3" id="results-suggestions-section">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
            <Sparkles className="h-4 w-4 mr-1 text-indigo-500 animate-pulse" />
            General Architectural Best Practices
          </h3>
          <ul className="space-y-2.5" id="results-suggestions-list">
            {result.suggestions.map((sug, i) => (
              <li key={i} className="flex items-start text-xs sm:text-sm text-slate-700 leading-normal" id={`sug-list-item-${i}`}>
                <span className="p-0.5 bg-emerald-100 text-emerald-700 rounded-full mr-2.5 mt-0.5 flex-shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <span className="font-sans">{sug}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
