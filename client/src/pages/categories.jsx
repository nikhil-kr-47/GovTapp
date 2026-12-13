import { useState, useEffect } from "react";
import api from "../api.js";
import { useNavigate } from "react-router-dom";

function getSectorIcon(name) {
  const cls = "w-5 h-5";
  switch (name) {
    case "Defense & Aerospace":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" />
        </svg>
      );
    case "Railways & Transport":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h8m-8 4h8m-7 8l-2 2m10-2l2 2M6 4h12a2 2 0 012 2v9a3 3 0 01-3 3H7a3 3 0 01-3-3V6a2 2 0 012-2z" />
        </svg>
      );
    case "Electrical & Electronics":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case "Healthcare & Medical Supplies":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z" />
        </svg>
      );
    case "Information Technology & Software":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      );
    default:
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      );
  }
}

function Categories() {
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get("/categories"),
      api.get("/categories/mine").catch(() => ({ data: [] })),
    ])
      .then(([allRes, mineRes]) => {
        setCategories(allRes.data);
        if (Array.isArray(mineRes.data) && mineRes.data.length > 0) {
          setSelected(mineRes.data);
        }
      })
      .catch((err) => console.error("Failed loading categories:", err))
      .finally(() => setLoading(false));
  }, []);

  function toggle(id) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  function handleSelectAll() {
    if (selected.length === categories.length) {
      setSelected([]);
    } else {
      setSelected(categories.map((c) => c.id));
    }
  }

  async function handleSave() {
    if (selected.length === 0) {
      alert("Please select at least one category to receive relevant tenders!");
      return;
    }

    setSaving(true);
    try {
      await api.post("/categories/select", { catIds: selected });
      navigate("/dashboard");
    } catch (err) {
      console.error("Failed saving preferences:", err);
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed saving preferences. Please try again.";
      alert(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#f4f7fb] flex items-center justify-center px-6">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm font-medium">
            Loading industries &amp; categories...
          </p>
        </div>
      </div>
    );
  }

  const allSelected = categories.length > 0 && selected.length === categories.length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f4f7fb] py-10 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(15,23,42,0.05)] mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb] mb-1">
                Feed Preferences
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                Select Your Sectors
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Choose the government industries you want to monitor. We&apos;ll personalize
                your dashboard feed and alerts automatically.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                {selected.length} / {categories.length} selected
              </span>
              <button
                type="button"
                onClick={handleSelectAll}
                className="px-3.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-xs font-semibold text-[#2563eb] transition cursor-pointer"
              >
                {allSelected ? "Deselect All" : "Select All"}
              </button>
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {categories.map((cat) => {
            const isChecked = selected.includes(cat.id);

            return (
              <div
                key={cat.id}
                onClick={() => toggle(cat.id)}
                className={`relative p-5 rounded-2xl border cursor-pointer transition-all duration-200 select-none flex flex-col justify-between ${
                  isChecked
                    ? "bg-gradient-to-br from-blue-50/90 to-indigo-50/40 border-[#2563eb] shadow-[0_8px_24px_rgba(37,99,235,0.12)] ring-1 ring-[#2563eb]/20"
                    : "bg-white border-slate-200/90 hover:border-slate-300 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition ${
                      isChecked
                        ? "bg-[#2563eb] text-white shadow-xs"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {getSectorIcon(cat.name)}
                  </div>

                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition ${
                      isChecked
                        ? "bg-[#2563eb] text-white"
                        : "border border-slate-300 bg-white"
                    }`}
                  >
                    {isChecked && (
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                        <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                      </svg>
                    )}
                  </div>
                </div>

                <h3
                  className={`text-sm font-bold leading-snug ${
                    isChecked ? "text-slate-950" : "text-slate-800"
                  }`}
                >
                  {cat.name}
                </h3>
              </div>
            );
          })}
        </div>

        {/* Bottom Save Action */}
        <div className="flex justify-end pt-6 border-t border-slate-200/90">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-blue-400 text-white text-sm font-semibold rounded-xl shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition cursor-pointer flex items-center gap-2"
          >
            {saving ? "Saving..." : "Save Preferences & Go to Dashboard →"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Categories;
