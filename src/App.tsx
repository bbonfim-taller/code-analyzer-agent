import { useState, useEffect } from "react";
import Header from "./components/Header";
import SidebarHistory from "./components/SidebarHistory";
import CodeInputArea from "./components/CodeInputArea";
import AnalysisResults from "./components/AnalysisResults";
import { CodeAnalysisResult, HistoryItem } from "./types";
import { Sparkles, Terminal, ChevronLeft, ChevronRight, AlertTriangle, ShieldCheck } from "lucide-react";

const LOADING_STEPS = [
  "Reading code snippet...",
  "Initializing Gemini AI Agent...",
  "Scanning for memory leaks & bugs...",
  "Evaluating secure control flows...",
  "Synthesizing complexity & readability...",
  "Formatting structured report payload...",
];

export default function App() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [analysisType, setAnalysisType] = useState<"all" | "general" | "security" | "performance" | "style">("all");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Connection and results state
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [currentResult, setCurrentResult] = useState<CodeAnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);

  // Perform quick health check to verify backend server
  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch("/api/health");
        const data = await response.json();
        if (data && data.status === "ok") {
          setBackendOnline(true);
        } else {
          setBackendOnline(false);
        }
      } catch (err) {
        console.error("Health check failed:", err);
        setBackendOnline(false);
      }
    }
    checkHealth();
  }, []);

  // Retrieve previous analyses from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("code_analyzer_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Failed to load history from localStorage:", err);
    }
  }, []);

  // Sync history state to localStorage
  const saveHistory = (updatedHistory: HistoryItem[]) => {
    setHistory(updatedHistory);
    try {
      localStorage.setItem("code_analyzer_history", JSON.stringify(updatedHistory));
    } catch (err) {
      console.error("Failed to persist history to localStorage:", err);
    }
  };

  // Rotating loading steps for user feedback
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 2500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Handle Code Analysis Request
  const handleAnalyze = async () => {
    if (!code.trim()) return;

    setIsLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          language,
          analysisType,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "The server failed to process the code analysis request.");
      }

      const result: CodeAnalysisResult = data.data;
      setCurrentResult(result);

      // Create and insert a new historical item
      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        title: `${language.toUpperCase()} - ${result.summary.substring(0, 32)}...`,
        code,
        language,
        analysisType,
        timestamp: new Date().toISOString(),
        result,
      };

      const updatedHistory = [newHistoryItem, ...history];
      saveHistory(updatedHistory);
      setCurrentHistoryId(newHistoryItem.id);
    } catch (err: any) {
      console.error("Analysis failure:", err);
      setError(err.message || "An unexpected network or syntax error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle clicking on a historical scan item
  const handleSelectHistory = (id: string) => {
    const item = history.find((h) => h.id === id);
    if (item) {
      setCode(item.code);
      setLanguage(item.language);
      setAnalysisType(item.analysisType);
      setCurrentResult(item.result);
      setCurrentHistoryId(id);
      setError(null);
    }
  };

  // Handle deleting a historical item
  const handleDeleteHistory = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    saveHistory(updated);
    if (currentHistoryId === id) {
      setCurrentHistoryId(null);
      setCurrentResult(null);
    }
  };

  // Handle clearing all historical items
  const handleClearAllHistory = () => {
    if (window.confirm("Are you sure you want to clear your entire analysis cache? This cannot be undone.")) {
      saveHistory([]);
      setCurrentHistoryId(null);
      setCurrentResult(null);
    }
  };

  // Handle resetting state for a new clean scan
  const handleNewScan = () => {
    setCode("");
    setCurrentResult(null);
    setCurrentHistoryId(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans" id="app-root">
      {/* Header component */}
      <Header backendOnline={backendOnline} onNewScan={handleNewScan} />

      {/* Main dashboard content workspace */}
      <div className="flex-1 flex overflow-hidden relative" id="app-main-workspace">
        {/* Sidebar History (Collapsible) */}
        {showSidebar && (
          <div className="w-80 shrink-0 hidden md:block" id="sidebar-wrapper">
            <SidebarHistory
              history={history}
              currentHistoryId={currentHistoryId}
              onSelectHistory={handleSelectHistory}
              onDeleteHistory={handleDeleteHistory}
              onClearAll={handleClearAllHistory}
            />
          </div>
        )}

        {/* Workspace panel right */}
        <div className="flex-1 overflow-y-auto" id="workspace-scroller">
          <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6" id="workspace-content">
            {/* Collapse sidebar toggle bar (visible on screens wider than mobile) */}
            <div className="hidden md:flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 shadow-3xs" id="sidebar-toggle-row">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="flex items-center space-x-1.5 text-xs text-gray-500 hover:text-gray-900 transition-colors font-medium cursor-pointer"
                id="toggle-sidebar-button"
              >
                {showSidebar ? (
                  <>
                    <ChevronLeft className="h-4 w-4" />
                    <span>Hide History Rails</span>
                  </>
                ) : (
                  <>
                    <ChevronRight className="h-4 w-4" />
                    <span>Show History Rails</span>
                  </>
                )}
              </button>
              <div className="text-[11px] text-gray-400 font-mono">
                System Time: {new Date().toLocaleDateString()}
              </div>
            </div>

            {/* Error banner block */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 flex items-start space-x-3 shadow-2xs" id="app-error-banner">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-rose-900">Analysis Request Failed</h4>
                  <p className="text-xs text-rose-700/90 mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* If Backend Offline Warning */}
            {backendOnline === false && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 flex items-start space-x-3 shadow-2xs" id="app-offline-banner">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-amber-900">Connecting to Backend API</h4>
                  <p className="text-xs text-amber-700/90 mt-1">
                    The local API service is loading or experiencing delay. Please wait or make sure the server builds successfully before running an audit.
                  </p>
                </div>
              </div>
            )}

            {/* Split row: Editor on left/top, results on right/bottom */}
            <div className="grid grid-cols-1 gap-6" id="app-split-grid">
              {/* Left Column: Code Input area */}
              <div id="grid-col-input">
                <CodeInputArea
                  code={code}
                  setCode={setCode}
                  language={language}
                  setLanguage={setLanguage}
                  analysisType={analysisType}
                  setAnalysisType={setAnalysisType}
                  isLoading={isLoading}
                  onAnalyze={handleAnalyze}
                />
              </div>

              {/* Right Column: Dynamic Loader OR Results Panel */}
              <div id="grid-col-output" className="scroll-mt-16">
                {isLoading ? (
                  /* Animated Audit scanning loader */
                  <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-xs text-center flex flex-col items-center justify-center min-h-[300px]" id="results-loader">
                    <div className="relative" id="spinner-container">
                      {/* Spinning outer circles */}
                      <div className="w-16 h-16 rounded-full border-4 border-gray-100 border-t-indigo-600 animate-spin"></div>
                      <div className="absolute inset-2 w-12 h-12 rounded-full border-4 border-dashed border-indigo-200 animate-pulse"></div>
                    </div>

                    <h3 className="font-bold text-gray-900 text-base tracking-tight mt-6">
                      AI Inspecting Code Structure
                    </h3>
                    <p className="text-sm text-indigo-600 font-mono font-medium mt-1.5 animate-pulse">
                      {LOADING_STEPS[loadingStep]}
                    </p>
                    <p className="text-xs text-gray-400 mt-4 max-w-sm">
                      Our Gemini Agent is running code AST parsing, static analysis rules, security checks, and metrics extraction. This typically takes 3-8 seconds.
                    </p>
                  </div>
                ) : currentResult ? (
                  /* Render results of successful analysis */
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs" id="results-rendered">
                    <AnalysisResults result={currentResult} code={code} />
                  </div>
                ) : (
                  /* Empty state / Welcome screen */
                  <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-xs text-center flex flex-col items-center justify-center min-h-[300px]" id="empty-results-fallback">
                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl shadow-2xs mb-4" id="fallback-icon-box">
                      <Sparkles className="h-8 w-8 animate-pulse text-indigo-500" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg tracking-tight">
                      Ready for Code Audit
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto mt-2 leading-relaxed">
                      Enter your source code or load a buggy sample file to get comprehensive insights, security alerts, and suggestions directly powered by Gemini models.
                    </p>
                    <div className="flex items-center space-x-6 mt-6 text-xs text-gray-400 font-medium" id="fallback-footer-checks">
                      <span className="flex items-center">
                        <ShieldCheck className="h-4 w-4 mr-1 text-emerald-500" />
                        Static Code Scanning
                      </span>
                      <span className="flex items-center">
                        <ShieldCheck className="h-4 w-4 mr-1 text-emerald-500" />
                        OWASP Security Checks
                      </span>
                      <span className="flex items-center">
                        <ShieldCheck className="h-4 w-4 mr-1 text-emerald-500" />
                        Performance Profiling
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
