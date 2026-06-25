import { History, Trash2, ChevronRight, Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { HistoryItem } from "../types";

interface SidebarHistoryProps {
  history: HistoryItem[];
  currentHistoryId: string | null;
  onSelectHistory: (id: string) => void;
  onDeleteHistory: (id: string) => void;
  onClearAll: () => void;
}

export default function SidebarHistory({
  history,
  currentHistoryId,
  onSelectHistory,
  onDeleteHistory,
  onClearAll,
}: SidebarHistoryProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHistory = history.filter((item) => {
    const searchString = `${item.title} ${item.language} ${item.analysisType} ${item.result.summary}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full bg-gray-50 border-r border-gray-200" id="sidebar-container">
      {/* Title block */}
      <div className="p-4 border-b border-gray-200" id="sidebar-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-gray-700 font-semibold text-sm">
            <History className="h-4 w-4" />
            <span>Inspection History</span>
            <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full font-mono font-medium">
              {history.length}
            </span>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-xs text-rose-600 hover:text-rose-800 font-medium transition-colors cursor-pointer"
              id="clear-all-history-btn"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Search input */}
        <div className="relative mt-3" id="sidebar-search-container">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search scans..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white text-gray-800 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-hidden transition-all shadow-2xs"
            id="sidebar-search-input"
          />
        </div>
      </div>

      {/* History scroll list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2" id="sidebar-history-list">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-8 px-4" id="empty-history-indicator">
            <History className="h-8 w-8 text-gray-300 mx-auto mb-2 stroke-1" />
            <p className="text-xs font-sans text-gray-400">
              {searchTerm ? "No matching scans found" : "No previous analyses yet"}
            </p>
          </div>
        ) : (
          filteredHistory.map((item) => {
            const isSelected = item.id === currentHistoryId;
            const date = new Date(item.timestamp);
            const formattedDate = date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={item.id}
                className={`group relative flex items-start justify-between p-3 rounded-xl cursor-pointer transition-all border ${
                  isSelected
                    ? "bg-white border-gray-900 shadow-xs"
                    : "bg-transparent hover:bg-white border-transparent hover:border-gray-200"
                }`}
                onClick={() => onSelectHistory(item.id)}
                id={`history-item-${item.id}`}
              >
                <div className="flex-1 min-w-0 pr-6">
                  {/* Title */}
                  <h4 className="text-xs font-semibold text-gray-900 truncate" title={item.title}>
                    {item.title}
                  </h4>

                  {/* Metadata line */}
                  <div className="flex items-center space-x-2 mt-1.5 flex-wrap gap-y-1">
                    <span className="bg-gray-100 text-gray-600 font-mono text-[10px] px-1.5 py-0.5 rounded font-medium capitalize">
                      {item.language}
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center">
                      <Sparkles className="h-2.5 w-2.5 mr-0.5 text-indigo-500" />
                      {item.analysisType === "all" ? "Full Scan" : item.analysisType}
                    </span>
                  </div>

                  <span className="text-[9px] text-gray-400 block mt-1">{formattedDate}</span>
                </div>

                {/* Trash & navigation triggers */}
                <div className="flex items-center space-x-1 self-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteHistory(item.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-all cursor-pointer"
                    title="Delete historical scan"
                    id={`delete-history-btn-${item.id}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <ChevronRight
                    className={`h-4 w-4 ${
                      isSelected ? "text-gray-900" : "text-gray-300 group-hover:text-gray-400"
                    } transition-colors`}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Sidebar Footer detailing the workspace */}
      <div className="p-4 border-t border-gray-200 bg-gray-100/50" id="sidebar-footer">
        <div className="flex items-center space-x-2 text-gray-500 text-[11px]">
          <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
          <span>Analyses are stored securely in local cache.</span>
        </div>
      </div>
    </div>
  );
}
