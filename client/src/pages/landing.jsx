import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=85";

const WORKFLOW_IMAGE =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80";

const SECTORS = [
  {
    name: "Defense & Aerospace",
    desc: "DRDO, Ordnance factories, Air Force, and naval procurement contracts.",
    image:
      "https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Railways & Transport",
    desc: "Indian Railways, metro rail corridors, port trusts, and freight logistics.",
    image:
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Electrical & Electronics",
    desc: "Power grids, solar installations, high-voltage transformers, and lighting.",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Healthcare & Medical Supplies",
    desc: "AIIMS, government hospitals, pharmaceuticals, and diagnostic equipment.",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "IT & Software Systems",
    desc: "Cloud infrastructure, cybersecurity, ERP integration, and enterprise software.",
    image:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
  },
  {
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
        <svg className="w-4 h-4 text-[#2563eb] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M3 12h18M3 17h12" />
        </svg>
      ),
    },
    {
      title: "Semantic AI Search",
      sub: "768D vector matching",
      to: token ? "/dashboard" : "/signup",
      icon: (
        <svg className="w-4 h-4 text-[#2563eb] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z" />
        </svg>
      ),
    },
    {
      title: "Developer Webhooks",
      sub: "HMAC-signed POST alerts",
      to: token ? "/webhooks" : "/signup",
      icon: (
        <svg className="w-4 h-4 text-[#2563eb] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      title: "Choose Sectors",
      sub: "6+ core industries",
      to: token ? "/categories" : "/signup",
      icon: (
        <svg className="w-4 h-4 text-[#2563eb] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div ref={pageRef} className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans">
      {/* Hero Section — Airy Minimalist Split with Bright Framed Photo & Floating Frosted Panel */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5f9] border-b border-slate-200/70">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.07),_transparent_55%)] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 animate-hero-fade-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-[#1d4ed8] text-xs font-semibold mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Central Procurement Intelligence</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.12] mb-5">
                Government Tenders,{" "}
                <span className="text-[#2563eb]">Structured &amp; Instant</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Our <strong className="text-slate-900 font-semibold">automated engine</strong>{" "}
                monitors <span className="text-slate-800 font-medium">eprocure.gov.in</span> daily,
                filters out expired notices, and delivers{" "}
                <strong className="text-slate-900 font-semibold">AI summaries and semantic search</strong>{" "}
                before bidding deadlines close.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10">
                <Link
                  to={token ? "/dashboard" : "/signup"}
                  className="px-6 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold text-center shadow-[0_4px_14px_rgba(37,99,235,0.28)] transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
                >
                  <span>{token ? "Open Dashboard" : "Get Started Free"}</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to={token ? "/webhooks" : "/login"}
                  className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-700 text-sm font-semibold text-center shadow-xs transition"
                >
                  {token ? "Developer Webhooks" : "Sign In"}
                </Link>
              </div>

              {/* Clean Metrics */}
              <div className="grid grid-cols-3 gap-6 pt-7 border-t border-slate-200/80 max-w-md">
                <div>
                  <span className="block text-xl font-bold text-slate-950">8:00 AM</span>
                  <span className="text-xs text-slate-500">Daily IST sync</span>
                </div>
                <div>
                  <span className="block text-xl font-bold text-slate-950">6+ Sectors</span>
                  <span className="text-xs text-slate-500">Auto-classified</span>
                </div>
                <div>
                  <span className="block text-xl font-bold text-slate-950">768D</span>
                  <span className="text-xs text-slate-500">Vector search</span>
                </div>
              </div>
            </div>

            {/* Right Framed Photo + Floating Frosted Quick-Action Card */}
            <div className="lg:col-span-6 animate-hero-fade-up-delay">
              <div className="relative rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.12)] ring-1 ring-slate-200/90 bg-slate-100">
                <img
                  src={HERO_IMAGE}
                  alt="Modern institutional glass architecture"
                  className="w-full h-[380px] sm:h-[440px] object-cover object-center animate-hero-bg"
                />
                {/* Subtle light bottom gradient only where the floating card sits */}
                <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-slate-950/35 via-slate-950/10 to-transparent pointer-events-none" />

                {/* Floating Frosted 2x2 Panel */}
                <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5 bg-white/90 backdrop-blur-md border border-white/80 rounded-xl p-4 shadow-[0_12px_32px_rgba(15,23,42,0.14)]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {quickActions.map((item) => (
                      <Link
                        key={item.title}
                        to={item.to}
                        className="group flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50/80 hover:bg-white border border-slate-200/70 hover:border-blue-300/80 transition-all duration-150"
                      >
                        <div className="mt-0.5 p-1.5 rounded-md bg-blue-50/90">{item.icon}</div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 group-hover:text-[#2563eb] transition-colors">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500 leading-snug">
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

      {/* Live Intelligence Preview Section — Clean White Card Layer */}
      <section className="max-w-6xl mx-auto w-full px-6 py-20 reveal-section">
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
                <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200/70 text-[#2563eb] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <span>Zero expired tenders cluttering your active feed</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200/70 text-[#2563eb] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <span>Live token-streamed Gemini summaries cached per tender</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200/70 text-[#2563eb] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <span>Direct links back to official eprocure.gov.in notices</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_32px_rgba(15,23,42,0.06)] p-6 sm:p-7 transition-shadow hover:shadow-[0_16px_40px_rgba(15,23,42,0.09)]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Active Tender Sample
                </span>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  Verified: eprocure.gov.in
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="bg-slate-100 text-slate-700 font-mono text-xs px-2.5 py-1 rounded">
                  30003/DTK/19TF/ENQ-36
                </span>
                <span className="bg-blue-50 text-[#2563eb] text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-100">
                  Defense &amp; Aerospace
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">
                SUPPLY AND INSTALLATION OF HIGH-PRECISION NAVIGATIONAL RADAR SYSTEMS
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Border Roads Organisation · HQ CE (P) Dantak
              </p>

              <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-4 mb-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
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
                  <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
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
      </section>

      {/* Sectors Covered — Crisp Split Cards with Un-obscured Real Photography */}
      <section className="bg-white border-y border-slate-200/80 py-20 reveal-section">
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
            <p className="text-sm text-slate-500 max-w-md">
              Subscribe only to the sectors your firm bids on—your feed and webhook alerts stay focused.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SECTORS.map((sec) => (
              <div
                key={sec.name}
                className="group rounded-2xl overflow-hidden bg-white border border-slate-200/90 shadow-xs hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)] transition-all duration-300 flex flex-col"
              >
                <div className="h-44 overflow-hidden bg-slate-100">
                  <img
                    src={sec.image}
                    alt={sec.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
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

      {/* Workflow + Developer Webhooks Section — Soft Mist Surface + Contrasting Code Card */}
      <section className="bg-[#f1f5f9] border-b border-slate-200/80 py-20 reveal-section">
        <div className="max-w-6xl mx-auto px-6">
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
                    className="flex gap-4 p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs"
                  >
                    <span className="font-mono text-xs font-bold text-[#2563eb] bg-blue-50 border border-blue-200/70 rounded-lg h-9 w-9 flex items-center justify-center shrink-0">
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
              <div className="rounded-2xl overflow-hidden bg-white border border-slate-200/90 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
                <img
                  src={WORKFLOW_IMAGE}
                  alt="Enterprise engineering workspace"
                  loading="lazy"
                  className="w-full h-48 object-cover"
                />
                <div className="bg-slate-900 p-6">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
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

      {/* Final Call to Action */}
      <section className="max-w-5xl mx-auto w-full px-6 py-20 reveal-section">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 sm:p-12 shadow-[0_4px_20px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight mb-2">
              Start Monitoring Government Tenders Today
            </h2>
            <p className="text-sm text-slate-600 max-w-xl">
              Set up your industry preferences in under a minute and never miss an upcoming bid deadline.
            </p>
          </div>
          <Link
            to={token ? "/dashboard" : "/signup"}
            className="px-7 py-3.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold rounded-xl shadow-[0_4px_14px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 text-center shrink-0"
          >
            {token ? "Go to Dashboard →" : "Create Free Account →"}
          </Link>
        </div>
      </section>

      {/* Minimalist Footer */}
      <footer className="bg-white border-t border-slate-200/80 text-slate-500 py-10 text-xs mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
            <img
              src="/logo.jpg"
              alt="GovTapp"
              className="w-6 h-6 rounded-md object-cover ring-1 ring-slate-200"
            />
            <span>GovTapp</span>
          </div>

          <p className="text-center sm:text-left text-slate-500">
            Public procurement data indexed from{" "}
            <a
              href="https://eprocure.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-700 font-medium hover:underline"
            >
              eprocure.gov.in
            </a>
            . Independent platform, not an official government portal.
          </p>

          <div className="flex items-center gap-5 font-medium">
            <Link to="/login" className="hover:text-slate-900 transition">
              Sign In
            </Link>
            <Link to="/signup" className="hover:text-slate-900 transition">
              Sign Up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
