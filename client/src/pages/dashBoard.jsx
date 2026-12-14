import api from "../api.js";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const SECTOR_STYLES = {
  "Defense & Aerospace": {
    bar: "bg-indigo-600",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
  "Railways & Transport": {
    bar: "bg-sky-600",
    badge: "bg-sky-50 text-sky-700 border-sky-200/80",
  },
  "Electrical & Electronics": {
    bar: "bg-amber-500",
    badge: "bg-amber-50 text-amber-800 border-amber-200/80",
  },
  "Healthcare & Medical Supplies": {
    bar: "bg-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  "Information Technology & Software": {
    bar: "bg-violet-600",
    badge: "bg-violet-50 text-violet-700 border-violet-200/80",
  },
  "Civil Construction": {
    bar: "bg-blue-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
};

function getSectorStyle(categoryName) {
  return (
    SECTOR_STYLES[categoryName] || {
      bar: "bg-slate-600",
      badge: "bg-slate-100 text-slate-700 border-slate-200/80",
    }
  );
}

function formatDeadline(deadlineStr) {
  if (!deadlineStr) {
    return {
      text: "Refer to portal",
      badge: null,
      isExpired: false,
    };
  }

  const deadline = new Date(deadlineStr);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();

  if (diffMs <= 0) {
    return {
      text: "Expired",
      badge: "Expired",
      isExpired: true,
    };
  }

  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const dateFormatted = deadline.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const timeFormatted = deadline.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (diffHours <= 24) {
    return {
      text: `${dateFormatted} · ${timeFormatted}`,
      badge: "Closes Today",
      urgency: "critical",
      isExpired: false,
    };
  }

  if (diffDays === 1) {
    return {
      text: `${dateFormatted} · ${timeFormatted}`,
      badge: "Closes Tomorrow",
      urgency: "urgent",
      isExpired: false,
    };
  }

  return {
    text: `${dateFormatted}`,
    badge: `${diffDays}d left`,
    urgency: "normal",
    isExpired: false,
  };
}

function Dashboard() {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [savedIds, setSavedIds] = useState(new Set());
  const [summarizingId, setSummarizingId] = useState(null);
  const [expandedSummaries, setExpandedSummaries] = useState({});

  useEffect(() => {
    api
      .get("/tenders/matching")
      .then((res) => {
        const currentTime = Date.now();
        const activeOnly = res.data.filter((t) => {
          if (!t.deadline) return true;
          return new Date(t.deadline).getTime() >= currentTime;
        });
        setTenders(activeOnly);
      })
      .catch((err) => {
        console.error("Failed fetching tenders:", err);
      })
      .finally(() => setLoading(false));

    api
      .get("/tenders/saved/ids")
      .then((res) => {
        setSavedIds(new Set(res.data));
      })
      .catch((err) => {
        console.error("Failed fetching saved IDs:", err);
      });
  }, []);

  useEffect(() => {
    const query = search.trim();
    if (!query) {
      return;
    }

    const timer = setTimeout(() => {
      api
        .get(`/tenders/search?q=${encodeURIComponent(query)}`)
        .then((res) => {
          setSearchResults(res.data);
        })
        .catch((err) => {
          console.error("Semantic search failed:", err);
        })
        .finally(() => {
          setIsSearching(false);
        });
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const handleToggleSave = async (tenderId) => {
    const isCurrentlySaved = savedIds.has(tenderId);

    setSavedIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlySaved) next.delete(tenderId);
      else next.add(tenderId);
      return next;
    });

    try {
      await api.post(`/tenders/${tenderId}/save`);
    } catch (err) {
      console.error("Failed saving tender:", err);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlySaved) next.add(tenderId);
        else next.delete(tenderId);
        return next;
      });
      alert("Could not update saved tender status.");
    }
  };

  const handleSummarize = async (tenderId) => {
    const targetTender = tenders.find((t) => t.id === tenderId);

    if (targetTender?.summary && summarizingId !== tenderId) {
      setExpandedSummaries((prev) => ({
        ...prev,
        [tenderId]: !prev[tenderId],
      }));
      return;
    }

    setSummarizingId(tenderId);
    setExpandedSummaries((prev) => ({ ...prev, [tenderId]: true }));

    try {
      const token = localStorage.getItem("token");
      const baseURL = api.defaults.baseURL || "http://localhost:8000/api";

      const response = await fetch(`${baseURL}/tenders/${tenderId}/summarize`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkStr = decoder.decode(value, { stream: true });
        const lines = chunkStr.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const rawJson = line.slice(6).trim();
            if (!rawJson) continue;

            try {
              const parsed = JSON.parse(rawJson);

              if (parsed.text === "[DONE]") {
                setSummarizingId(null);
                break;
              }

              if (parsed.text) {
                accumulated += parsed.text;
                setTenders((prev) =>
                  prev.map((t) =>
                    t.id === tenderId ? { ...t, summary: accumulated } : t
                  )
                );
              }
            } catch {
              // Partial JSON boundary - ignore
            }
          }
        }
      }
    } catch (err) {
      console.error("Failed generating summary:", err);
      alert("Could not generate AI summary at this moment. Please try again.");
    } finally {
      setSummarizingId(null);
    }
  };

  const filteredTenders = search.trim() && searchResults !== null ? searchResults : tenders;

  const displayedTenders = filteredTenders.filter((t) => {
    if (activeTab === "saved") {
      return savedIds.has(t.id);
    }
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#eaeff6] flex items-center justify-center px-6">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-600 font-medium text-sm">
            Fetching your personalized tenders...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#eaeff6] py-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header & Search Control Card */}
        <div className="bg-white border border-slate-300/75 rounded-2xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.06)] mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
                  Tender Feed
                </h1>
                <span className="bg-blue-50 border border-blue-200 text-[#1d4ed8] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {filteredTenders.length} Active
                </span>
                {search.trim() && searchResults !== null && (
                  <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    Semantic Match
                  </span>
                )}
              </div>
              <p className="text-slate-500 text-xs">
                Live tenders scraped from eprocure.gov.in matching your selected industries.
              </p>
            </div>

            {/* Semantic Search Input */}
            <div className="relative w-full lg:w-96">
              <input
                type="text"
                placeholder="AI Search (e.g. solar energy, hospital beds)..."
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  if (!val.trim()) {
                    setSearchResults(null);
                    setIsSearching(false);
                  } else {
                    setIsSearching(true);
                  }
                }}
                className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] focus:bg-white shadow-2xs transition"
              />
              <span className="absolute left-3.5 top-3 text-slate-400">
                {isSearching ? (
                  <span className="block w-4 h-4 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z" />
                  </svg>
                )}
              </span>
              {search && (
                <button
                  onClick={() => {
                    setSearch("");
                    setSearchResults(null);
                    setIsSearching(false);
                  }}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 text-xs font-semibold p-0.5 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === "all"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Tenders ({filteredTenders.length})
            </button>
            <button
              onClick={() => setActiveTab("saved")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === "saved"
                  ? "bg-amber-500 text-white shadow-xs"
                  : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
              }`}
            >
              <svg className="w-3.5 h-3.5" fill={activeTab === "saved" ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <span>Saved Watchlist ({savedIds.size})</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {displayedTenders.length === 0 ? (
          <div className="bg-white border border-slate-300/75 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto mb-4">
              {activeTab === "saved" ? (
                <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {activeTab === "saved"
                ? "No saved tenders yet"
                : search
                ? "No tenders found"
                : "No matching tenders yet"}
            </h3>
            <p className="text-slate-500 text-xs mb-6 leading-relaxed">
              {activeTab === "saved"
                ? "Click the 'Save' button on any tender card to bookmark it to your watchlist for quick access."
                : search
                ? `No tenders match "${search}". Try searching a different concept or keyword.`
                : "We haven't found tenders for your currently selected categories yet."}
            </p>
            {activeTab === "saved" ? (
              <button
                onClick={() => setActiveTab("all")}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                Browse All Tenders
              </button>
            ) : search ? (
              <button
                onClick={() => {
                  setSearch("");
                  setSearchResults(null);
                  setIsSearching(false);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                Clear Search
              </button>
            ) : (
              <Link
                to="/categories"
                className="px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold rounded-lg transition inline-block"
              >
                Adjust Categories
              </Link>
            )}
          </div>
        ) : (
          /* Tenders Grid — Distinct 3-Zone Cards with Sector Accent Bars */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayedTenders.map((t) => {
              const sectorStyle = getSectorStyle(t.category?.name);
              const dInfo = formatDeadline(t.deadline);
              const isSaved = savedIds.has(t.id);

              return (
                <article
                  key={t.id}
                  className="bg-white border border-slate-300/80 hover:border-blue-300 rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(15,23,42,0.06),0_12px_28px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_34px_rgba(15,23,42,0.11)] transition-all duration-200 flex flex-col justify-between"
                >
                  {/* Top Sector Accent Line */}
                  <div className={`h-1 w-full ${sectorStyle.bar}`} />

                  {/* Zone 1: Card Header Strip */}
                  <div className="px-5 py-3 bg-slate-50/80 border-b border-slate-200/75 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 min-w-0">
                      {t.category?.name && (
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${sectorStyle.badge}`}
                        >
                          {t.category.name}
                        </span>
                      )}
                      <span className="text-slate-500 font-mono text-[11px] truncate">
                        {t.referenceNo}
                      </span>
                    </div>

                    <button
                      onClick={() => handleToggleSave(t.id)}
                      title={isSaved ? "Remove from Saved" : "Save Tender"}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition flex items-center gap-1 cursor-pointer shrink-0 ${
                        isSaved
                          ? "bg-amber-50 text-amber-700 border-amber-300 font-semibold shadow-2xs"
                          : "bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300"
                      }`}
                    >
                      <span>{isSaved ? "★" : "☆"}</span>
                      <span>{isSaved ? "Saved" : "Save"}</span>
                    </button>
                  </div>

                  {/* Zone 2: Main Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-[15px] font-bold text-slate-950 leading-snug mb-3">
                        {t.title}
                      </h2>

                      <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100/80 border border-slate-200/70 text-slate-600 text-xs mb-4 max-w-full">
                        <svg className="w-3.5 h-3.5 shrink-0 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11m16-11v11M8 14v3m4-3v3m4-3v3" />
                        </svg>
                        <span className="truncate font-medium">{t.department}</span>
                      </div>
                    </div>

                    {/* AI Summary Trigger + Stream Box */}
                    <div>
                      <button
                        onClick={() => handleSummarize(t.id)}
                        disabled={summarizingId === t.id}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-[#1d4ed8] hover:bg-blue-100 border border-blue-200/80 transition disabled:opacity-60 cursor-pointer"
                      >
                        {summarizingId === t.id ? (
                          <>
                            <span className="w-3 h-3 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin" />
                            <span>Analyzing tender...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <span>
                              {t.summary
                                ? expandedSummaries[t.id]
                                  ? "Hide AI Summary"
                                  : "View AI Summary"
                                : "Summarize with AI"}
                            </span>
                          </>
                        )}
                      </button>

                      {expandedSummaries[t.id] && (t.summary || summarizingId === t.id) && (
                        <div className="mt-3 p-3.5 bg-gradient-to-r from-blue-50/85 via-indigo-50/40 to-slate-50 border border-blue-200/80 border-l-4 border-l-[#2563eb] rounded-xl text-xs">
                          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-blue-200/50">
                            <span className="font-bold text-[#1e3a8a] text-[11px] uppercase tracking-wider">
                              AI Intelligence Breakdown
                            </span>
                            <span className="text-[10px] text-[#1d4ed8] bg-white border border-blue-200/70 px-1.5 py-0.5 rounded font-semibold flex items-center gap-1">
                              {summarizingId === t.id && (
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2563eb] animate-ping" />
                              )}
                              <span>Gemini 3.5</span>
                            </span>
                          </div>
                          <div className="whitespace-pre-line leading-relaxed text-slate-700 font-normal">
                            {t.summary || "Connecting to AI stream..."}
                            {summarizingId === t.id && (
                              <span className="inline-block w-1.5 h-3 ml-0.5 bg-[#2563eb] animate-pulse align-middle" />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Zone 3: Card Footer */}
                  <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-200/75 flex items-center justify-between text-xs gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-slate-600 flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <strong className="text-slate-800">{dInfo.text}</strong>
                      </span>
                      {dInfo.badge && (
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            dInfo.urgency === "critical"
                              ? "bg-red-50 text-red-700 border-red-200"
                              : dInfo.urgency === "urgent"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {dInfo.badge}
                        </span>
                      )}
                    </div>

                    {t.sourceUrl && (
                      <a
                        href={t.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-[#1d4ed8] font-semibold transition shrink-0"
                      >
                        View Portal ↗
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
