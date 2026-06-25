import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { UploadCloud, Sparkles, AlertTriangle, FileCode2, Play } from "lucide-react";
import { SAMPLE_CODES } from "../samples";

interface CodeInputAreaProps {
  code: string;
  setCode: (code: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  analysisType: "all" | "general" | "security" | "performance" | "style";
  setAnalysisType: (type: "all" | "general" | "security" | "performance" | "style") => void;
  isLoading: boolean;
  onAnalyze: () => void;
}

const SUPPORTED_LANGUAGES = [
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "sql", label: "SQL" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "plaintext", label: "Plain Text" },
];

export default function CodeInputArea({
  code,
  setCode,
  language,
  setLanguage,
  analysisType,
  setAnalysisType,
  isLoading,
  onAnalyze,
}: CodeInputAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synced line numbering counts
  const lineCount = code.split("\n").length;
  const lineNumbers = Array.from({ length: Math.max(lineCount, 1) }, (_, i) => i + 1);

  // File drag & drop handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target && typeof event.target.result === "string") {
        setCode(event.target.result);

        // Auto-detect language by file extension
        const ext = file.name.split(".").pop()?.toLowerCase();
        if (ext) {
          const extensionMap: Record<string, string> = {
            py: "python",
            js: "javascript",
            jsx: "javascript",
            ts: "typescript",
            tsx: "typescript",
            sql: "sql",
            go: "go",
            rs: "rust",
            java: "java",
            cpp: "cpp",
            cc: "cpp",
            h: "cpp",
            html: "html",
            css: "css",
          };
          if (extensionMap[ext]) {
            setLanguage(extensionMap[ext]);
          }
        }
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const selectSample = (sampleIndex: number) => {
    const sample = SAMPLE_CODES[sampleIndex];
    setCode(sample.code);
    setLanguage(sample.language);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 flex flex-col space-y-5" id="code-input-panel">
      {/* Configuration row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="config-row">
        {/* Language selector */}
        <div id="language-selection-container">
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
            Language / Environment
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isLoading}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:bg-white focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-hidden transition-all shadow-2xs cursor-pointer"
            id="language-dropdown"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Audit type selector */}
        <div id="audit-focus-container">
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
            Analysis Focus
          </label>
          <select
            value={analysisType}
            onChange={(e) => setAnalysisType(e.target.value as any)}
            disabled={isLoading}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:bg-white focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-hidden transition-all shadow-2xs cursor-pointer"
            id="audit-focus-dropdown"
          >
            <option value="all">Full Structural Scan (Recommended)</option>
            <option value="general">Quality & Refactoring Opportunities</option>
            <option value="security">Security Vulnerability Audit (OWASP)</option>
            <option value="performance">Speed & Performance Profiling</option>
            <option value="style">Formatting & Style Consistency</option>
          </select>
        </div>
      </div>

      {/* Quick samples tabs */}
      <div id="quick-samples-section">
        <span className="text-xs font-semibold text-gray-500 mr-2">Try a Buggy Sample:</span>
        <div className="flex flex-wrap gap-2 mt-1.5" id="sample-tabs-container">
          {SAMPLE_CODES.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => selectSample(idx)}
              disabled={isLoading}
              className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 hover:text-gray-900 border border-gray-200 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center space-x-1 shadow-2xs"
              title={sample.description}
              id={`sample-btn-${idx}`}
            >
              <FileCode2 className="h-3.5 w-3.5 text-indigo-500" />
              <span>{sample.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Textarea + line numbers container with Drag & Drop overlay */}
      <div
        className={`relative flex flex-col border rounded-xl overflow-hidden min-h-[380px] flex-1 transition-all ${
          isDragging
            ? "border-indigo-500 ring-2 ring-indigo-100 bg-indigo-50/20"
            : "border-gray-200 bg-gray-50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        id="editor-drag-container"
      >
        {/* Header toolbar for editor */}
        <div className="bg-gray-100/80 px-4 py-2 border-b border-gray-200 flex justify-between items-center text-xs" id="editor-toolbar">
          <span className="font-mono text-gray-500 flex items-center">
            <FileCode2 className="h-3.5 w-3.5 mr-1 text-gray-400" />
            editor.src
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors cursor-pointer flex items-center space-x-1"
            id="upload-file-trigger"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            <span>Upload File</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            id="manual-file-input"
          />
        </div>

        {/* Drag & Drop full overlay if dragging */}
        {isDragging && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center z-20 pointer-events-none" id="drag-overlay">
            <UploadCloud className="h-12 w-12 text-indigo-600 animate-bounce" />
            <h3 className="text-sm font-bold text-gray-900 mt-2">Drop Code File Here</h3>
            <p className="text-xs text-gray-500 mt-1">Accepts any source code or textual script</p>
          </div>
        )}

        {/* Dynamic Editor Pane */}
        <div className="flex flex-1 relative font-mono text-xs leading-relaxed" id="editor-inner-pane">
          {/* Gutter */}
          <div className="w-12 select-none border-r border-gray-200/60 bg-gray-100/50 text-gray-400 text-right pr-3.5 py-4 font-mono select-none" id="gutter-lines">
            {lineNumbers.map((num) => (
              <div key={num} className="h-6">
                {num}
              </div>
            ))}
          </div>

          {/* Text Area */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={isLoading}
            placeholder="// Paste your raw code here, drop a file, or click a buggy sample above..."
            className="flex-1 min-h-[340px] px-4 py-4 bg-transparent text-gray-800 font-mono outline-hidden border-0 resize-none whitespace-pre focus:ring-0 overflow-x-auto h-full"
            style={{
              lineHeight: "1.5rem",
              fontFamily: 'Consolas, "Fira Code", "JetBrains Mono", monospace',
            }}
            id="editor-textarea"
          />
        </div>
      </div>

      {/* CTAs Row */}
      <div className="flex items-center justify-between pt-2" id="input-footer-row">
        <p className="text-xs text-gray-500">
          Tip: You can drag and drop code files directly into the editor pane.
        </p>

        <button
          onClick={onAnalyze}
          disabled={isLoading || !code.trim()}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium text-sm transition-all shadow-xs ${
            isLoading || !code.trim()
              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
              : "bg-gray-950 hover:bg-gray-900 text-white cursor-pointer active:scale-98"
          }`}
          id="analyze-submit-btn"
        >
          <Play className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          <span>{isLoading ? "Running Agent Audit..." : "Analyze Snippet"}</span>
        </button>
      </div>
    </div>
  );
}
