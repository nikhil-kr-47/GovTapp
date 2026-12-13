import { useState } from "react";
import api from "../api.js";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);

      if (res.data.hasPreferences) {
        navigate("/dashboard");
      } else {
        navigate("/categories");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#eaf1ff] via-[#f4f7fb] to-[#e4ebf5] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-sm border border-slate-200/90 rounded-2xl shadow-[0_16px_45px_rgba(15,23,42,0.09)] ring-1 ring-inset ring-white p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-[2px] rounded-xl bg-gradient-to-br from-[#2563eb] via-indigo-400 to-slate-300 shadow-[0_6px_18px_rgba(37,99,235,0.22)] mb-4">
            <img
              src="/logo.jpg"
              alt="GovTapp"
              className="w-11 h-11 rounded-[10px] object-cover bg-white block"
            />
          </div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to access your tender alerts and dashboard
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-3.5 bg-red-50 border border-red-200 border-l-4 border-l-red-500 text-red-700 text-xs font-medium rounded-lg flex items-center gap-2.5">
            <svg className="w-4 h-4 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              required
              placeholder="name@company.com"
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50/80 border border-slate-300/90 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] focus:bg-white transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              required
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50/80 border border-slate-300/90 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] focus:bg-white transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-blue-400 text-white text-sm font-semibold rounded-xl shadow-[0_6px_16px_rgba(37,99,235,0.28)] transition duration-150 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
          Don&apos;t have an account yet?{" "}
          <Link
            to="/signup"
            className="text-[#2563eb] hover:text-[#1d4ed8] font-semibold hover:underline"
          >
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
