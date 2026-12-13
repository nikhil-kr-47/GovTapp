import { useState, useEffect } from "react";
import api from "../api";

export default function Webhooks() {
  const [webhook, setWebhook] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [newSecret, setNewSecret] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchInitialData() {
      try {
        const [catsRes, subsRes] = await Promise.all([
          api.get("/categories"),
          api.get("/webhooks"),
        ]);
        setCategories(catsRes.data);
        setSubscriptions(subsRes.data);
      } catch (err) {
        console.error("Failed loading webhooks page:", err);
        setError("Failed to load webhooks. Please refresh.");
      } finally {
        setLoading(false);
      }
    }

    fetchInitialData();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNewSecret("");
    setSubmitting(true);

    try {
      const res = await api.post("/webhooks", {
        webhook: webhook.trim(),
        description: description.trim(),
        category: category || null,
      });

      const created = res.data.subscription;
      setNewSecret(created.secretKey);

      const matchedCat = categories.find((c) => c.id === created.categoryId) || null;
      const maskedCreated = {
        ...created,
        category: matchedCat,
        secretKey:
          created.secretKey.length >= 12
            ? `${created.secretKey.slice(0, 8)}••••••••${created.secretKey.slice(-4)}`
            : "••••••••",
      };

      setSubscriptions((prev) => [maskedCreated, ...prev]);
      setWebhook("");
      setDescription("");
      setCategory("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to register webhook.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(id) {
    try {
      const res = await api.patch(`/webhooks/${id}/toggle`);
      const updated = res.data.subscription;
      setSubscriptions((prev) =>
        prev.map((sub) => (sub.id === id ? { ...sub, isActive: updated.isActive } : sub))
      );
    } catch (err) {
      console.error("Failed toggling webhook:", err);
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/webhooks/${id}`);
      setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
    } catch (err) {
      console.error("Failed deleting webhook:", err);
    }
  }

  function handleCopySecret() {
    navigator.clipboard.writeText(newSecret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#f4f7fb] flex items-center justify-center px-6">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm font-medium">Loading webhooks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f4f7fb] py-8 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)] mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb] mb-1">
            Outbound Gateway
          </p>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Developer Webhooks
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Receive real-time HMAC-SHA256 signed POST notifications whenever matching tenders are discovered.
          </p>
        </div>

        {/* One-time secret banner */}
        {newSecret && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-500 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-semibold text-emerald-900">
                Webhook registered! Save your signing secret now — it won&apos;t be shown again:
              </span>
              <button
                type="button"
                onClick={() => setNewSecret("")}
                className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <div className="flex items-center gap-2 bg-white border border-emerald-200 rounded-lg px-3 py-2">
              <code className="text-xs font-mono text-slate-800 break-all flex-1">
                {newSecret}
              </code>
              <button
                type="button"
                onClick={handleCopySecret}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-md transition shrink-0 cursor-pointer"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        )}

        {/* Registration Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)] mb-8"
        >
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Register New Endpoint
          </h2>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 bg-red-50 border border-red-200 border-l-4 border-l-red-500 text-red-700 text-xs font-medium rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Endpoint URL *
              </label>
              <input
                type="url"
                required
                placeholder="https://your-company.com/api/tenders-webhook"
                value={webhook}
                onChange={(e) => setWebhook(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50/80 border border-slate-300/90 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Description *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Production ERP / Slack Notifier"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50/80 border border-slate-300/90 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:bg-white transition"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Tender Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50/80 border border-slate-300/90 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:bg-white transition"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-blue-400 text-white text-sm font-semibold rounded-xl shadow-[0_6px_16px_rgba(37,99,235,0.28)] transition cursor-pointer"
            >
              {submitting ? "Registering..." : "Register Webhook"}
            </button>
          </div>
        </form>

        {/* Registered Webhooks List */}
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-3">
            Registered Endpoints ({subscriptions.length})
          </h2>

          {subscriptions.length === 0 ? (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center text-slate-500 text-sm shadow-xs">
              No webhooks registered yet. Add your first endpoint above.
            </div>
          ) : (
            <div className="space-y-3">
              {subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white border border-slate-200/90 hover:border-blue-200 rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.07)] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">
                        {sub.description || "Webhook Endpoint"}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          sub.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {sub.isActive ? "Active" : "Paused"}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#1d4ed8] border border-blue-200/80">
                        {sub.category?.name || "All Categories"}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-600 truncate">
                      {sub.url}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 mt-1">
                      Secret: {sub.secretKey}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggle(sub.id)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
                    >
                      {sub.isActive ? "Pause" : "Resume"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(sub.id)}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-semibold rounded-lg transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
