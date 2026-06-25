import { Zap, Eye, CheckSquare, Sparkles } from "lucide-react";
import { Metrics } from "../types";

interface MetricsDisplayProps {
  metrics: Metrics;
}

export default function MetricsDisplay({ metrics }: MetricsDisplayProps) {
  // Helper to resolve color indicators based on value and metric type
  // For complexity: high = red (danger), low = green (good)
  // For readability & testCoverage: high = green (good), low = red (danger)
  const getMetricConfig = (key: keyof Metrics, val: string) => {
    const value = (val || "medium").toLowerCase();

    if (key === "complexity") {
      if (value.includes("low")) {
        return { color: "text-emerald-600 bg-emerald-50", barColor: "bg-emerald-500", label: "Low Complexity", percentage: 25 };
      } else if (value.includes("high")) {
        return { color: "text-rose-600 bg-rose-50", barColor: "bg-rose-500", label: "High Complexity", percentage: 90 };
      } else {
        return { color: "text-amber-600 bg-amber-50", barColor: "bg-amber-500", label: "Moderate Complexity", percentage: 60 };
      }
    } else {
      // Readability and Test Coverage
      if (value.includes("high")) {
        return { color: "text-emerald-600 bg-emerald-50", barColor: "bg-emerald-500", label: "Strong / High", percentage: 85 };
      } else if (value.includes("low")) {
        return { color: "text-rose-600 bg-rose-50", barColor: "bg-rose-500", label: "Weak / Low", percentage: 30 };
      } else {
        return { color: "text-amber-600 bg-amber-50", barColor: "bg-amber-500", label: "Moderate / Medium", percentage: 55 };
      }
    }
  };

  const compConfig = getMetricConfig("complexity", metrics.complexity);
  const readConfig = getMetricConfig("readability", metrics.readability);
  const testConfig = getMetricConfig("testCoverageEstimate", metrics.testCoverageEstimate);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="metrics-bento-grid">
      {/* Complexity Card */}
      <div className="bg-white border border-gray-150 rounded-xl p-4 shadow-2xs flex flex-col justify-between" id="metric-card-complexity">
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Complexity</span>
            <span className="text-lg font-bold text-gray-900 mt-1">{metrics.complexity}</span>
          </div>
          <div className={`p-2 rounded-lg ${compConfig.color}`} id="metric-complexity-icon">
            <Zap className="h-4 w-4" />
          </div>
        </div>
        {/* Progress meter */}
        <div className="mt-4" id="metric-complexity-meter">
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full ${compConfig.barColor} transition-all duration-500`}
              style={{ width: `${compConfig.percentage}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-gray-400 mt-1 block">
            Lower is generally better for readability and refactoring.
          </span>
        </div>
      </div>

      {/* Readability Card */}
      <div className="bg-white border border-gray-150 rounded-xl p-4 shadow-2xs flex flex-col justify-between" id="metric-card-readability">
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Readability</span>
            <span className="text-lg font-bold text-gray-900 mt-1">{metrics.readability}</span>
          </div>
          <div className={`p-2 rounded-lg ${readConfig.color}`} id="metric-readability-icon">
            <Eye className="h-4 w-4" />
          </div>
        </div>
        {/* Progress meter */}
        <div className="mt-4" id="metric-readability-meter">
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full ${readConfig.barColor} transition-all duration-500`}
              style={{ width: `${readConfig.percentage}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-gray-400 mt-1 block">
            Formatting, comments, structure and naming.
          </span>
        </div>
      </div>

      {/* Test Coverage Card */}
      <div className="bg-white border border-gray-150 rounded-xl p-4 shadow-2xs flex flex-col justify-between" id="metric-card-test-coverage">
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Testability</span>
            <span className="text-lg font-bold text-gray-900 mt-1">{metrics.testCoverageEstimate}</span>
          </div>
          <div className={`p-2 rounded-lg ${testConfig.color}`} id="metric-testability-icon">
            <CheckSquare className="h-4 w-4" />
          </div>
        </div>
        {/* Progress meter */}
        <div className="mt-4" id="metric-testability-meter">
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full ${testConfig.barColor} transition-all duration-500`}
              style={{ width: `${testConfig.percentage}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-gray-400 mt-1 block">
            Decoupling level and ease of writing mock assertions.
          </span>
        </div>
      </div>
    </div>
  );
}
