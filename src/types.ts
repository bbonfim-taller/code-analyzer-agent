export interface Issue {
  severity: "high" | "medium" | "low";
  line: number;
  category: "bug" | "security" | "performance" | "style" | "maintainability";
  description: string;
  suggestion: string;
}

export interface Metrics {
  complexity: string; // "low" | "medium" | "high"
  readability: string; // "low" | "medium" | "high"
  testCoverageEstimate: string; // "low" | "medium" | "high"
}

export interface CodeAnalysisResult {
  summary: string;
  issues: Issue[];
  suggestions: string[];
  metrics: Metrics;
}

export interface HistoryItem {
  id: string;
  title: string;
  code: string;
  language: string;
  analysisType: "general" | "security" | "performance" | "style" | "all";
  timestamp: string;
  result: CodeAnalysisResult;
}
