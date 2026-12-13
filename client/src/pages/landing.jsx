import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=85";

const WORKFLOW_IMAGE =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80";

const SECTORS = [
  {
    tag: "Defense",
    name: "Defense & Aerospace",
    desc: "DRDO, Ordnance factories, Air Force, and naval procurement contracts.",
    image:
      "https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "Transport",
    name: "Railways & Transport",
    desc: "Indian Railways, metro rail corridors, port trusts, and freight logistics.",
    image:
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "Energy",
    name: "Electrical & Electronics",
    desc: "Power grids, solar installations, high-voltage transformers, and lighting.",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "Healthcare",
    name: "Healthcare & Medical Supplies",
    desc: "AIIMS, government hospitals, pharmaceuticals, and diagnostic equipment.",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "Technology",
    name: "IT & Software Systems",
    desc: "Cloud infrastructure, cybersecurity, ERP integration, and enterprise software.",
    image:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "Infrastructure",
    name: "Civil Construction",
    desc: "National highways, bridges, public buildings, and urban infrastructure.",
    image:
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Select Your Industries",
    desc: "Create your account and pick the procurement sectors relevant to your company.",
  },
  {
    step: "02",
    title: "Automated Daily Ingestion",
    desc: "Every morning at 8:00 AM IST, our scraper parses, deduplicates, and vectorizes active tenders from eprocure.gov.in.",
  },
  {
    step: "03",
    title: "Search, Summarize & Automate",
    desc: "Run semantic searches, stream 3-bullet AI briefs, or receive signed HMAC webhooks directly in your internal tools.",
  },
];

function useScrollReveal() {
  const containerRef = useRef(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const elements = root.querySelectorAll(".reveal-section");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return containerRef;
}

function Landing() {
  const token = localStorage.getItem("token");
  const pageRef = useScrollReveal();

  const quickActions = [
    {
      title: "Live Tender Feed",
      sub: "Matched to your sectors",
      to: token ? "/dashboard" : "/signup",
      icon: (
        <svg className="w-4 h-4 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M3 12h18M3 17h12" />
        </svg>
      ),
    },
    {
      title: "Semantic AI Search",
      sub: "768D vector matching",
      to: token ? "/dashboard" : "/signup",
      icon: (
        <svg className="w-4 h-4 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z" />
        </svg>
      ),
    },
    {
      title: "Developer Webhooks",
      sub: "HMAC-signed POST alerts",
      to: token ? "/webhooks" : "/signup",
      icon: (
        <svg className="w-4 h-4 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      title: "Choose Sectors",
      sub: "6+ core industries",
      to: token ? "/categories" : "/signup",
      icon: (
        <svg className="w-4 h-4 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div ref={pageRef} className="min-h-screen bg-[#f4f7fb] text-slate-900 flex flex-col font-sans">
      {/* Hero Section — Layered Ice-Blue/Slate Atmosphere + Vibrant Photo + Dark Frosted Contrast */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#eaf1ff] via-[#f4f7fb] to-[#e2e9f4] border-b border-slate-200">
        {/* Subtle ambient depth orbs + faint grid */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-400/15 blur-3xl animate-float-slow pointer-events-none" />
        <div className="absolute -bottom-24 right-10 w-96 h-96 rounded-full bg-indigo-400/15 blur-3xl animate-float-slow pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:28px_28px] opacity-40 pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 animate-hero-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-blue-200/80 text-[#1d4ed8] text-xs font-semibold mb-6 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Central Procurement Intelligence</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.12] mb-5">
                Government Tenders,{" "}
                <span className="text-[#2563eb]">Structured &amp; Instant</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl mb-8">
                Our <strong className="text-slate-950 font-semibold">automated engine</strong>{" "}
                monitors <span className="text-slate-900 font-medium underline decoration-blue-300 decoration-2 underline-offset-4">eprocure.gov.in</span> daily,
                filters out expired notices, and delivers{" "}
                <strong className="text-slate-950 font-semibold">AI summaries and semantic search</strong>{" "}
                before bidding deadlines close.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10">
                <Link
                  to={token ? "/dashboard" : "/signup"}
                  className="px-6 py-3.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold text-center shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
                >
                  <span>{token ? "Open Dashboard" : "Get Started Free"}</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to={token ? "/webhooks" : "/login"}
                  className="px-6 py-3.5 rounded-xl bg-white/90 hover:bg-white border border-slate-300/80 text-slate-800 text-sm font-semibold text-center shadow-xs transition"
                >
                  {token ? "Developer Webhooks" : "Sign In"}
                </Link>
              </div>

              {/* Clean Metrics Cards with Borders & Depth */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-slate-300/60 max-w-lg">
                <div className="bg-white/80 backdrop-blur-xs border border-slate-200/90 rounded-xl px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
                  <span className="block text-lg sm:text-xl font-bold text-slate-950">8:00 AM</span>
                  <span className="text-[11px] text-slate-500 font-medium">Daily IST sync</span>
                </div>
                <div className="bg-white/80 backdrop-blur-xs border border-slate-200/90 rounded-xl px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
                  <span className="block text-lg sm:text-xl font-bold text-slate-950">6+ Sectors</span>
                  <span className="text-[11px] text-slate-500 font-medium">Auto-classified</span>
                </div>
                <div className="bg-white/80 backdrop-blur-xs border border-blue-200/80 rounded-xl px-3.5 py-3 shadow-[0_2px_10px_rgba(37,99,235,0.08)]">
                  <span className="block text-lg sm:text-xl font-bold text-[#2563eb]">768D</span>
                  <span className="text-[11px] text-slate-500 font-medium">Vector search</span>
                </div>
              </div>
            </div>

            {/* Right Vibrant Architectural Photo + Dark Frosted Contrast Panel */}
            <div className="lg:col-span-6 animate-hero-fade-up-delay">
              <div className="relative rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/10 bg-slate-200">
                <img
                  src={HERO_IMAGE}
                  alt="Modern institutional glass architecture"
                  className="w-full h-[400px] sm:h-[460px] object-cover object-center animate-hero-bg"
                />
                <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent pointer-events-none" />

                {/* Floating Dark Frosted 2x2 Panel for high-contrast layering */}
                <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5 bg-slate-900/80 backdrop-blur-lg border border-white/15 rounded-xl p-4 shadow-2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {quickActions.map((item) => (
                      <Link
                        key={item.title}
                        to={item.to}
                        className="group flex items-start gap-2.5 p-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 hover:border-blue-400/50 transition-all duration-150"
                      >
                        <div className="mt-0.5 p-1.5 rounded-md bg-blue-500/15">{item.icon}</div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white group-hover:text-blue-300 transition-colors">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-300 leading-snug">
                            {item.sub}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Intelligence Preview Section — Clean White Surface */}
      <section className="bg-white border-b border-slate-200/80 py-20 reveal-section">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb] mb-2">
                Live Procurement Feed
              </p>
              <h2 className="text-3xl font-bold text-slate-950 tracking-tight mb-4">
                Every Tender Parsed, Summarized, and Ranked
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Instead of manually opening slow government portals, GovTapp structures every tender
                with live deadline urgency, streams 3-bullet AI summaries in real time, and lets you
                search across concepts—not just exact keywords.
              </p>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-[#2563eb] flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <span>Zero expired tenders cluttering your active feed</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-[#2563eb] flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <span>Live token-streamed Gemini summaries cached per tender</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-[#2563eb] flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <span>Direct links back to official eprocure.gov.in notices</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-gradient-to-b from-slate-100/90 to-slate-200/60 border border-slate-300/70 rounded-2xl shadow-[0_14px_40px_rgba(15,23,42,0.08)] p-5 sm:p-6 transition-all hover:shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-300/60">
                  <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Active Tender Sample
                  </span>
                  <span className="bg-emerald-100 text-emerald-800 border border-emerald-300/70 text-xs font-semibold px-2.5 py-0.5 rounded-full shadow-2xs">
                    Verified: eprocure.gov.in
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_4px_16px_rgba(15,23,42,0.05)] ring-1 ring-inset ring-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="bg-slate-100 border border-slate-200/80 text-slate-700 font-mono text-xs px-2.5 py-1 rounded">
                      30003/DTK/19TF/ENQ-36
                    </span>
                    <span className="bg-blue-50 text-[#2563eb] text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
                      Defense &amp; Aerospace
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">
                    SUPPLY AND INSTALLATION OF HIGH-PRECISION NAVIGATIONAL RADAR SYSTEMS
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Border Roads Organisation · HQ CE (P) Dantak
                  </p>

                  <div className="bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-slate-50 border border-blue-200/80 border-l-4 border-l-[#2563eb] rounded-xl p-4 mb-4 shadow-2xs">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8] mb-2">
                      AI Summary Stream
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      <li>• <strong>Scope:</strong> Supply, installation, and commissioning of navigational radar units.</li>
                      <li>• <strong>Authority:</strong> Issued by Border Roads Organisation under Ministry of Defence.</li>
                      <li>• <strong>Deadline:</strong> Closes in 17 days; technical &amp; financial bids due online.</li>
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-2 text-slate-600">
                      <span>Deadline: <strong>25 Nov 2026</strong></span>
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2 py-0.5 rounded-full font-medium">
                        17 days left
                      </span>
                    </div>
                    <Link
                      to={token ? "/dashboard" : "/signup"}
                      className="text-[#2563eb] font-semibold hover:underline"
                    >
                      Open in Feed →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sectors Covered — Cool Slate Mist Surface + Elevated White Photo Cards */}
      <section className="bg-gradient-to-b from-[#e9eef5] to-[#f1f5f9] border-b border-slate-200 py-20 reveal-section">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb] mb-2">
                Sectors Covered
              </p>
              <h2 className="text-3xl font-bold text-slate-950 tracking-tight">
                Focused Coverage Across 6 Core Industries
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Subscribe only to the sectors your firm bids on—your feed and webhook alerts stay focused.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SECTORS.map((sec) => (
              <div
                key={sec.name}
                className="group rounded-2xl overflow-hidden bg-gradient-to-b from-white to-slate-50/90 border border-slate-300/70 hover:border-blue-300 shadow-[0_6px_20px_rgba(15,23,42,0.07)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.13)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-44 overflow-hidden bg-slate-200 border-b border-slate-200/80">
                  <img
                    src={sec.image}
                    alt={sec.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 backdrop-blur-xs text-slate-800 border border-slate-200/80 shadow-sm">
                    {sec.tag}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 mb-1.5 group-hover:text-[#2563eb] transition-colors">
                      {sec.name}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {sec.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow + Developer Webhooks Section — Soft Layered Light Shade + Framed Code Card */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f8fafc] via-[#eef3fb] to-[#e4ebf5] border-b border-slate-200/90 py-20 reveal-section">
        <div className="absolute -top-24 right-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-10 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb] mb-2">
                How It Works
              </p>
              <h2 className="text-3xl font-bold text-slate-950 tracking-tight mb-8">
                From Portal Scrape to Your Team in Seconds
              </h2>

              <div className="space-y-4">
                {STEPS.map((s) => (
                  <div
                    key={s.step}
                    className="flex gap-4 p-4 rounded-2xl bg-white/90 backdrop-blur-xs border border-slate-200/90 hover:border-blue-300/80 shadow-[0_4px_18px_rgba(15,23,42,0.05)] hover:shadow-[0_10px_28px_rgba(15,23,42,0.09)] transition-all duration-200"
                  >
                    <span className="font-mono text-xs font-bold text-[#2563eb] bg-blue-50 border border-blue-200/80 rounded-xl h-9 w-9 flex items-center justify-center shrink-0 shadow-2xs">
                      {s.step}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 mb-1">
                        {s.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {s.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white border border-slate-200/90 p-3 shadow-[0_18px_45px_rgba(15,23,42,0.1)] ring-1 ring-inset ring-white">
                <div className="rounded-xl overflow-hidden mb-3 border border-slate-200/80">
                  <img
                    src={WORKFLOW_IMAGE}
                    alt="Enterprise engineering workspace"
                    loading="lazy"
                    className="w-full h-48 object-cover"
                  />
                </div>
                <div className="rounded-xl bg-slate-900 p-5 border border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3 pb-2.5 border-b border-slate-800">
                    <span className="font-mono text-blue-300">POST /your-webhook-endpoint</span>
                    <span className="text-emerald-400 font-medium">HMAC-SHA256 Signed</span>
                  </div>
                  <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
{`{
  "event": "tender.discovered",
  "data": {
    "title": "Solar Microgrid Installation - CPWD",
    "department": "Central Public Works Dept",
    "referenceNo": "CPWD/2026/884"
  }
}`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action — Rich Cobalt-Navy Gradient Card */}
      <section className="max-w-5xl mx-auto w-full px-6 py-20 reveal-section">
        <div className="bg-gradient-to-r from-[#1e3a8a] via-[#1d4ed8] to-[#2563eb] rounded-2xl p-8 sm:p-12 border border-blue-400/30 ring-1 ring-inset ring-white/15 shadow-[0_24px_55px_rgba(37,99,235,0.28)] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
              Start Monitoring Government Tenders Today
            </h2>
            <p className="text-sm text-blue-100 max-w-xl">
              Set up your industry preferences in under a minute and never miss an upcoming bid deadline.
            </p>
          </div>
          <Link
            to={token ? "/dashboard" : "/signup"}
            className="px-7 py-3.5 bg-white hover:bg-blue-50 text-[#1e3a8a] text-sm font-bold rounded-xl shadow-lg transition hover:-translate-y-0.5 text-center shrink-0"
          >
            {token ? "Go to Dashboard →" : "Create Free Account →"}
          </Link>
        </div>
      </section>

      {/* Enterprise Multi-Column Footer */}
      <footer className="bg-[#0b1222] text-slate-300 border-t border-slate-800/90 mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-slate-800">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-[2px] rounded-xl bg-gradient-to-br from-blue-500 to-indigo-400 shadow-md">
                  <img
                    src="/logo.jpg"
                    alt="GovTapp"
                    className="w-8 h-8 rounded-[10px] object-cover bg-white block"
                  />
                </div>
                <div>
                  <span className="block text-base font-bold text-white tracking-tight">
                    GovTapp
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    Tender Intelligence Platform
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs mb-4">
                Automated procurement discovery, semantic vector search, and real-time webhook
                notifications for Indian contractors and MSMEs.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Daily Automated Sync · 8:00 AM IST</span>
              </div>
            </div>

            {/* Platform Links */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                Platform
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link to={token ? "/dashboard" : "/signup"} className="hover:text-white transition">
                    Live Tender Feed
                  </Link>
                </li>
                <li>
                  <Link to={token ? "/categories" : "/signup"} className="hover:text-white transition">
                    Industry Sectors
                  </Link>
                </li>
                <li>
                  <Link to={token ? "/webhooks" : "/signup"} className="hover:text-white transition">
                    Developer Webhooks
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-white transition">
                    Create Free Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Sectors */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                Monitored Sectors
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>Defense &amp; Aerospace</li>
                <li>Railways &amp; Transport</li>
                <li>Electrical &amp; Electronics</li>
                <li>Healthcare &amp; Civil Works</li>
              </ul>
            </div>

            {/* Source & Security */}
            <div className="lg:col-span-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                Source &amp; Trust
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href="https://eprocure.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition inline-flex items-center gap-1"
                  >
                    <span>eprocure.gov.in</span>
                    <span>↗</span>
                  </a>
                </li>
                <li>HMAC-SHA256 Webhooks</li>
                <li>768D Vector Indexing</li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} GovTapp. Independent procurement platform — not an official government portal.
            </p>
            <div className="flex items-center gap-5 text-slate-400">
              <Link to="/login" className="hover:text-white transition">
                Sign In
              </Link>
              <Link to="/signup" className="hover:text-white transition">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
