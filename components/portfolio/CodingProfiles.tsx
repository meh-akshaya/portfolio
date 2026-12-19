"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface CodeforcesData {
  handle: string;
  rating?: number;
  maxRating?: number;
  rank?: string;
  maxRank?: string;
  avatar?: string;
  titlePhoto?: string;
  organization?: string;
}

interface GithubData {
  login: string;
  avatar_url?: string;
  public_repos?: number;
  followers?: number;
  following?: number;
  bio?: string;
}

interface CodeChefData {
  name?: string;
  handle: string;
  rating?: number;
  highestRating?: number;
  division?: string;
  stars?: string;
  globalRank?: number;
  countryRank?: number;
  contests?: number;
  institution?: string;
  profileUrl?: string;
}

interface Certificate {
  name: string;
  learned: string;
  issuer?: string;
  url?: string;
  image?: string;
}

/**
 * Editable certificates list.
 * Keep your top/featured credential(s) visible by default, and add the rest
 * inside OTHER_CERTIFICATES so visitors can expand "Other Certificates".
 */
const FEATURED_CERTIFICATES: Certificate[] = [
  {
    name: "Microsoft Certified: Security Operations Analyst Associate (SC-200)",
    issuer: "Microsoft",
    url: "https://learn.microsoft.com/en-in/users/akshayaverma-1792/credentials/8a39beb04277494c?ref=https%3A%2F%2Fwww.linkedin.com%2F",
    image: "/images/sc-200-certificate.jpg",
    learned: "Threat hunting with KQL, incident response, Microsoft Sentinel & Defender XDR.",
  },
];

const OTHER_CERTIFICATES: Certificate[] = [
  {
    name: "Developing Secure Software (LFD121)",
    issuer: "The Linux Foundation • OpenSSF",
    url: "https://drive.google.com/file/d/15qUaZWvTSEwGla96Vqx0U0sIHiGIMVCU/view?usp=sharing",
    image: "/images/openssf-lfd121-certificate.jpg",
    learned:
      "Secure coding fundamentals, input validation, authentication, vulnerability mitigation & open-source supply-chain security.",
  },
  {
    name: "The Bits and Bytes of Computer Networking",
    issuer: "Google • Coursera",
    url: "https://coursera.org/share/83f1e0135636174ce938c4772cd402c9",
    image: "/images/google-networking-certificate.jpg",
    learned:
      "TCP/IP fundamentals, DNS, DHCP, routing, subnetting & troubleshooting network layers.",
  },
  {
    name: "Privacy and Security in Online Social Media",
    issuer: "NPTEL • IIIT Hyderabad (Elite + Silver, Top 5% Topper)",
    url: "https://drive.google.com/file/d/1RdwA9z_xtgpfp5R9jh5eOf9Uhq7kjTcK/view?usp=sharing",
    image: "/images/nptel-psosm-certificate.jpg",
    learned:
      "Analyzed privacy threats, misinformation, OSINT, anonymity & security risks across online social networks (85% score, top 5% of 28,451 candidates).",
  },
];

function CertificateList({ items, muted }: { items: Certificate[]; muted?: boolean }) {
  return (
    <div>
      <div className="hidden sm:grid sm:grid-cols-[46%_1fr] gap-6 border-b border-[#2a2a2a] pb-2 text-xs font-mono uppercase tracking-wider text-[#8f8f8c]">
        <span>Certificate</span>
        <span>What I Learned</span>
      </div>
      <div className="divide-y divide-[#1f1f1f]">
        {items.map((cert) => {
          const inner = (
            <>
              <div className="flex flex-col gap-3">
                <div className="min-w-0">
                  <span
                    className={`text-sm font-medium block ${
                      muted ? "text-white/90" : "text-white"
                    } ${cert.url ? "group-hover/cert:underline underline-offset-4" : ""}`}
                  >
                    {cert.name}
                    {cert.url && (
                      <span className="ml-1.5 text-xs text-[#8f8f8c] group-hover/cert:text-[color:var(--color-red-text)] transition-colors">
                        ↗
                      </span>
                    )}
                  </span>
                  {cert.issuer && (
                    <span className="block text-xs text-[#8f8f8c] font-normal mt-0.5">
                      {cert.issuer}
                    </span>
                  )}
                </div>
                {cert.image && (
                  <div className="relative w-full max-w-sm aspect-[4/3] overflow-hidden rounded-sm border border-[#2f2f2f] bg-[#0b0b0b] transition-colors group-hover/cert:border-white/60">
                    <Image
                      src={cert.image}
                      alt={`${cert.name} certificate`}
                      width={768}
                      height={576}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover/cert:scale-[1.02]"
                    />
                  </div>
                )}
              </div>
              <p
                className={`text-sm leading-relaxed sm:self-center ${
                  muted ? "text-[#a8a8a4]" : "text-[#c8c8c4]"
                }`}
              >
                {cert.learned}
              </p>
            </>
          );

          const rowClass =
            "group/cert grid grid-cols-1 sm:grid-cols-[46%_1fr] gap-3 sm:gap-6 py-3.5 px-2 -mx-2 rounded-sm transition-colors";

          if (cert.url) {
            return (
              <a
                key={cert.name}
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${rowClass} hover:bg-white/[0.04] focus-visible:outline-1 focus-visible:outline-white`}
                title={`Verify ${cert.name}`}
              >
                {inner}
              </a>
            );
          }

          return (
            <div key={cert.name} className={rowClass}>
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CodingProfiles() {
  const [cfData, setCfData] = useState<CodeforcesData | null>(null);
  const [ghData, setGhData] = useState<GithubData | null>(null);
  const [ccData, setCcData] = useState<CodeChefData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOtherCerts, setShowOtherCerts] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "ALL" | "GITHUB" | "CERTIFICATES" | "LINKEDIN" | "CODEFORCES" | "CODECHEF"
  >("ALL");

  const fetchData = async () => {
    setLoading(true);

    // 1. Fetch Codeforces Live Data
    try {
      const cfRes = await fetch("https://codeforces.com/api/user.info?handles=meh_akshaya");
      if (cfRes.ok) {
        const json = await cfRes.json();
        if (json.status === "OK" && json.result?.[0]) {
          setCfData(json.result[0]);
        }
      }
    } catch {
      // Fallback
    }

    // 2. Fetch GitHub Live Data
    try {
      const ghRes = await fetch("https://api.github.com/users/meh-akshaya");
      if (ghRes.ok) {
        const json = await ghRes.json();
        setGhData(json);
      }
    } catch {
      // Fallback
    }

    // 3. Web Scraped / API CodeChef Data
    try {
      const ccRes = await fetch("/api/profile-data?platform=codechef");
      if (ccRes.ok) {
        const json = await ccRes.json();
        setCcData(json);
      }
    } catch {
      // Fallback
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <section id="coding" className="py-16 sm:py-20 hairline-top">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 text-meta text-[color:var(--color-ink-muted)] mb-2 font-mono text-xs">
            <span className="h-1.5 w-1.5 bg-[color:var(--color-red)] animate-pulse" />
            <span>
              <span className="text-[color:var(--color-red-text)]">02</span> &bull; TECHNICAL PROFILES &amp; METRICS
            </span>
          </div>
          <h2 className="text-display-md text-white">
            CREDENTIALS
          </h2>
        </div>

        {/* Refresh & Sync CTA */}
        <button
          onClick={fetchData}
          disabled={loading}
          className="self-start sm:self-auto font-mono text-xs text-[color:var(--color-ink-muted)] hover:text-white flex items-center gap-2 border border-[color:var(--color-border-hairline)] px-3 py-1.5 transition-colors"
        >
          <span className={loading ? "animate-spin" : ""}>↻</span>
          <span>{loading ? "SYNCING..." : "LIVE SYNC"}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-3 mb-10 overflow-x-auto pb-2 no-scrollbar font-mono text-xs">
        {(["ALL", "GITHUB", "CERTIFICATES", "LINKEDIN", "CODEFORCES", "CODECHEF"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 border transition-all ${
              activeTab === tab
                ? "border-white bg-black text-white font-semibold"
                : "border-[color:var(--color-border-hairline)] bg-[color:var(--color-black-soft)] text-[color:var(--color-ink-muted)] hover:text-white"
            }`}
          >
            [{tab}]
          </button>
        ))}
      </div>

      {/* Profile Dashboard Cards Grid */}
      <div className="flex flex-col gap-10">
        {/* ================= GITHUB PROFILE ================= */}
        {(activeTab === "ALL" || activeTab === "GITHUB") && (
          <div
            data-cursor="view"
            className="border border-[color:var(--color-border-hairline)] bg-[#0d1117] rounded-lg overflow-hidden font-sans transition-all duration-300 hover:border-white/40"
          >
            {/* GitHub Header Navbar */}
            <div className="bg-[#161b22] px-6 py-3.5 border-b border-[#30363d] flex items-center justify-between font-mono text-xs text-[#c9d1d9]">
              <div className="flex items-center gap-3">
                <svg className="h-5 w-5 fill-current text-white" viewBox="0 0 16 16">
                  <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
                </svg>
                <span className="font-semibold text-white">github.com / meh-akshaya</span>
              </div>
              <a
                href="https://github.com/meh-akshaya"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#21262d] hover:bg-[#30363d] text-white border border-[#30363d] px-3 py-1.5 rounded transition-colors text-xs font-mono"
              >
                OPEN ON GITHUB ↗
              </a>
            </div>

            {/* GitHub Profile Content */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="md:col-span-1 flex flex-col items-start gap-4">
                <div className="relative h-28 w-28 rounded-full overflow-hidden border-2 border-[#30363d] bg-black">
                  <Image
                    src={ghData?.avatar_url || "https://avatars.githubusercontent.com/u/266464144?v=4"}
                    alt="GitHub Avatar"
                    width={112}
                    height={112}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Akshaya</h3>
                  <p className="text-xs text-[#8b949e] font-mono">meh-akshaya</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#8b949e] font-mono pt-1">
                  <span>👥 <strong className="text-white">{ghData?.followers ?? 8}</strong> followers</span>
                  <span>&bull; <strong className="text-white">{ghData?.following ?? 8}</strong> following</span>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col gap-6">
                <div>
                  <p className="text-xs font-mono text-[#8b949e] mb-3 uppercase tracking-wider">Pinned Repository</p>
                  <div className="border border-[#30363d] bg-[#161b22] p-5 rounded-md">
                    <div className="flex items-center justify-between mb-2">
                      <a
                        href="https://github.com/meh-akshaya"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-white hover:underline flex items-center gap-2"
                      >
                        <span>📁 PERSONA</span>
                        <span className="border border-[#30363d] text-xs text-[#8b949e] px-1.5 py-0.5 rounded-full font-mono">
                          Public
                        </span>
                      </a>
                      <span className="text-xs text-[#8b949e]">⭐ 1</span>
                    </div>
                    <p className="text-xs text-[#8b949e] leading-relaxed mb-4">
                      An anonymous discussion platform built around persistent personas with encrypted identity layers.
                    </p>
                    <div className="flex items-center gap-4 text-xs text-[#8b949e] font-mono">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-white" />
                        TypeScript
                      </span>
                      <span>Node.js</span>
                      <span>PostgreSQL</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-mono text-[#8b949e] mb-3 uppercase tracking-wider flex items-center justify-between">
                    <span>Contribution Heatmap</span>
                    <span className="text-white font-mono text-xs">GITHUB DARK BLUE GRAPH</span>
                  </p>
                  <div className="border border-[#30363d] bg-[#0d1117] p-4 rounded-md overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/api/profile-data?platform=github-heatmap"
                      alt="GitHub Contribution Heatmap"
                      className="w-full h-auto opacity-100 transition-opacity"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= CERTIFICATES ================= */}
        {(activeTab === "ALL" || activeTab === "CERTIFICATES") && (
          <div className="border border-[color:var(--color-hairline-on-black)] bg-[#0f0f0f] rounded-lg overflow-hidden transition-all duration-300 hover:border-white/40">
            <div className="bg-[#161616] px-6 py-3.5 border-b border-[#2a2a2a] flex items-center justify-between font-mono text-xs text-[#cfcfcb]">
              <div className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 bg-[color:var(--color-red)]" />
                <span className="font-semibold text-white uppercase tracking-wider">
                  Certificates
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[#8f8f8c]">
                  {FEATURED_CERTIFICATES.length} featured
                  {OTHER_CERTIFICATES.length > 0 ? ` • ${OTHER_CERTIFICATES.length} more` : ""}
                </span>
                {OTHER_CERTIFICATES.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowOtherCerts((prev) => !prev)}
                    aria-expanded={showOtherCerts}
                    aria-controls="other-certificates-panel"
                    className="bg-[#222222] hover:bg-[#333333] text-white border border-[#3a3a3a] px-3 py-1.5 rounded transition-colors text-xs font-mono uppercase tracking-wider"
                  >
                    {showOtherCerts ? "Show less" : "See all"}
                  </button>
                )}
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              {/* Featured certificates */}
              <CertificateList items={FEATURED_CERTIFICATES} />

              {/* Expandable "Other Certificates" sub-section */}
              <div className="pt-2 border-t border-[#222222]">
                <button
                  type="button"
                  onClick={() => setShowOtherCerts((prev) => !prev)}
                  aria-expanded={showOtherCerts}
                  aria-controls="other-certificates-panel"
                  className={`inline-flex items-center gap-2.5 font-mono text-sm sm:text-base text-[#cfcfcb] hover:text-white border border-[#333333] bg-[#141414] hover:border-white/60 px-5 py-2.5 transition-colors ${
                    !showOtherCerts ? "human-blink" : ""
                  }`}
                >
                  <span className="text-[color:var(--color-red-text)]">
                    {showOtherCerts ? "−" : "+"}
                  </span>
                  <span>
                    {showOtherCerts
                      ? "Hide certifications"
                      : "I have few more certifications"}
                  </span>
                </button>

                {showOtherCerts && (
                  <div id="other-certificates-panel" className="mt-4">
                    <CertificateList items={OTHER_CERTIFICATES} muted />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= LINKEDIN PROFILE ================= */}
        {(activeTab === "ALL" || activeTab === "LINKEDIN") && (
          <div
            data-cursor="view"
            className="border border-[color:var(--color-border-hairline)] bg-[#0f1419] rounded-lg overflow-hidden font-sans transition-all duration-300 hover:border-white/40"
          >
            {/* LinkedIn Header Navbar */}
            <div className="bg-[#181e25] px-6 py-3.5 border-b border-[#2d3748] flex items-center justify-between font-mono text-xs text-[#a0aec0]">
              <div className="flex items-center gap-3">
                <svg className="h-5 w-5 fill-current text-white" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.78a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28Z" />
                </svg>
                <span className="font-semibold text-white">linkedin.com / in / meh-akshaya</span>
              </div>
              <a
                href="https://www.linkedin.com/in/meh-akshaya/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#2b3748] hover:bg-[#3b4a5e] text-white border border-[#4a5568] px-3 py-1.5 rounded transition-colors text-xs font-mono"
              >
                OPEN ON LINKEDIN ↗
              </a>
            </div>

            {/* LinkedIn Profile Content */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="md:col-span-1 flex flex-col items-start gap-4">
                <div className="relative h-24 w-24 rounded-full overflow-hidden border-2 border-[#4a5568] bg-black">
                  <Image
                    src="/images/profile.jpg"
                    alt="Akshaya Verma LinkedIn"
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Akshaya Verma</h3>
                  <p className="text-xs text-[#a0aec0] font-mono">@meh-akshaya &bull; LinkedIn</p>
                </div>
                <div className="text-xs text-[#a0aec0] font-mono space-y-1">
                  <p>📍 Bhopal, Madhya Pradesh, India</p>
                  <p>🎓 Student at VIT Bhopal University</p>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col gap-5 justify-center">
                <div className="bg-[#181e25] p-5 rounded-md border border-[#2d3748] space-y-3 font-mono text-xs">
                  <p className="text-[#a0aec0] uppercase tracking-wider text-xs">Professional Focus &amp; Network</p>
                  <p className="text-white font-sans text-sm leading-relaxed">
                    Cybersecurity &amp; Full-Stack Engineer. Building hardened systems, hunting threats with KQL, and securing apps from the inside out.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2 text-xs">
                    <span className="border border-[#4a5568] bg-[#0f1419] px-2.5 py-1 text-white">
                      Cybersecurity
                    </span>
                    <span className="border border-[#4a5568] bg-[#0f1419] px-2.5 py-1 text-white">
                      SC-200 / KQL
                    </span>
                    <span className="border border-[#4a5568] bg-[#0f1419] px-2.5 py-1 text-white">
                      Full-Stack Engineering
                    </span>
                    <span className="border border-[#4a5568] bg-[#0f1419] px-2.5 py-1 text-white">
                      RAG Security
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= CODEFORCES PROFILE ================= */}
        {(activeTab === "ALL" || activeTab === "CODEFORCES") && (
          <div
            data-cursor="view"
            className="border border-[color:var(--color-border-hairline)] bg-[#1a1a1a] rounded-lg overflow-hidden font-sans transition-all duration-300 hover:border-white/40"
          >
            <div className="bg-[#111111] px-6 py-3.5 border-b border-[#333333] flex items-center justify-between font-mono text-xs text-[#cccccc]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 font-bold text-white tracking-tighter text-sm">
                  <span>CODEFORCES</span>
                </div>
                <span className="text-[#888888]">| Handle: meh_akshaya</span>
              </div>
              <a
                href="https://codeforces.com/profile/meh_akshaya"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#2a2a2a] hover:bg-[#383838] text-white border border-[#444444] px-3 py-1.5 rounded transition-colors text-xs font-mono"
              >
                OPEN ON CODEFORCES ↗
              </a>
            </div>

            <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start justify-between gap-8">
              <div className="flex-1 space-y-4">
                <div>
                  <p className="text-xs font-mono text-[#888888] uppercase tracking-wide">
                    Rank: <span className="text-white font-bold uppercase">{cfData?.rank || "Newbie"}</span>
                  </p>
                  <h3 className="text-3xl font-bold text-white mt-1">meh_akshaya</h3>
                </div>

                <div className="space-y-2 text-sm font-mono text-[#cccccc] bg-[#111111] p-4 rounded border border-[#333333]">
                  <p className="flex justify-between">
                    <span className="text-[#888888]">Contest Rating:</span>
                    <span className="text-white font-bold">
                      {cfData?.rating ?? 819}{" "}
                      <span className="text-[#888888] font-normal">(max. {cfData?.maxRating ?? 905})</span>
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#888888]">Organization:</span>
                    <span className="text-white">{cfData?.organization || "VIT University, Bhopal"}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#888888]">Country:</span>
                    <span className="text-white">India 🇮🇳</span>
                  </p>

                  {/* League Progress Bar */}
                  {(() => {
                    const rating = cfData?.rating ?? 819;
                    const LEAGUES = [
                      { name: "Newbie", min: 0, max: 1199, nextName: "Pupil", nextRating: 1200 },
                      { name: "Pupil", min: 1200, max: 1399, nextName: "Specialist", nextRating: 1400 },
                      { name: "Specialist", min: 1400, max: 1599, nextName: "Expert", nextRating: 1600 },
                      { name: "Expert", min: 1600, max: 1899, nextName: "Candidate Master", nextRating: 1900 },
                      { name: "Candidate Master", min: 1900, max: 2099, nextName: "Master", nextRating: 2100 },
                      { name: "Master", min: 2100, max: 2299, nextName: "International Master", nextRating: 2300 },
                      { name: "International Master", min: 2300, max: 2399, nextName: "Grandmaster", nextRating: 2400 },
                      { name: "Grandmaster", min: 2400, max: 2599, nextName: "International Grandmaster", nextRating: 2600 },
                      { name: "International Grandmaster", min: 2600, max: 2999, nextName: "Legendary Grandmaster", nextRating: 3000 },
                    ];

                    const curLeague = LEAGUES.find((l) => rating >= l.min && rating <= l.max) || LEAGUES[0];
                    const range = curLeague.nextRating - curLeague.min;
                    const progress = rating - curLeague.min;
                    const progressPercent = Math.min(100, Math.max(0, Math.round((progress / range) * 100)));
                    const remainingPercent = 100 - progressPercent;
                    const pointsNeeded = Math.max(0, curLeague.nextRating - rating);

                    return (
                      <div className="mt-4 pt-4 border-t border-[#333333] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#888888]">
                            League Goal: <strong className="text-white">{curLeague.nextName}</strong> ({curLeague.nextRating} pts)
                          </span>
                          <span className="text-white font-bold bg-[#222222] border border-[#444444] px-2 py-0.5 rounded text-xs">
                            {remainingPercent}% LEFT TO {curLeague.nextName.toUpperCase()}
                          </span>
                        </div>

                        {/* Visual Progress Bar Track */}
                        <div className="h-2.5 w-full bg-[#222222] rounded-full border border-[#444444] overflow-hidden relative">
                          <div
                            className="h-full bg-gradient-to-r from-gray-400 to-white transition-all duration-700 rounded-full"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs text-[#888888] pt-0.5">
                          <span>{progressPercent}% completed ({rating} pts)</span>
                          <span>{pointsNeeded} pts remaining</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="border border-[#444444] p-2 bg-[#111111] rounded shadow-lg">
                <div className="h-32 w-32 overflow-hidden rounded bg-black flex items-center justify-center font-mono font-bold text-lg text-white">
                  {cfData?.avatar && !cfData.avatar.includes("no-avatar") ? (
                    <Image
                      src={cfData.avatar}
                      alt="Codeforces Avatar"
                      width={128}
                      height={128}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    "CF"
                  )}
                </div>
                <p className="text-xs font-mono text-center text-[#888888] mt-2">@meh_akshaya</p>
              </div>
            </div>
          </div>
        )}

        {/* ================= CODECHEF PROFILE ================= */}
        {(activeTab === "ALL" || activeTab === "CODECHEF") && (
          <div
            data-cursor="view"
            className="border border-[color:var(--color-border-hairline)] bg-[#161616] rounded-lg overflow-hidden font-sans transition-all duration-300 hover:border-white/40"
          >
            {/* Header Navbar */}
            <div className="bg-[#0b0b0b] px-6 py-3.5 border-b border-[#262626] flex items-center justify-between font-mono text-xs text-[#aaaaaa]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 font-bold text-white text-sm">
                  <span className="bg-white text-black px-1.5 py-0.5 rounded font-mono text-xs font-extrabold">CC</span>
                  <span>CODECHEF</span>
                </div>
                <span className="text-[#666666]">| Profile: codechef.com/users/meh_akshaya</span>
              </div>
              <a
                href="https://www.codechef.com/users/meh_akshaya"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#222222] hover:bg-[#333333] text-white border border-[#333333] px-3 py-1.5 rounded transition-colors text-xs font-mono"
              >
                OPEN ON CODECHEF ↗
              </a>
            </div>

            {/* CodeChef Real Profile Layout */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Profile Bio Column */}
              <div className="md:col-span-1 flex flex-col items-start gap-4">
                <div className="h-24 w-24 rounded-full border-2 border-[#333333] bg-[#0b0b0b] flex items-center justify-center font-mono text-3xl font-bold text-white">
                  {ccData?.stars || "1★"}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{ccData?.name || "akshayaverma"}</h3>
                  <p className="text-xs text-[#888888] font-mono">1★ meh_akshaya</p>
                </div>
                <div className="text-xs text-[#888888] font-mono space-y-1">
                  <p>🇮🇳 India</p>
                  <p>Student @ VIT Bhopal</p>
                </div>
              </div>

              {/* Stats & Rating Section */}
              <div className="md:col-span-3 flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Rating Box */}
                  <div className="bg-[#0b0b0b] p-5 rounded border border-[#262626] text-center">
                    <p className="text-xs font-mono text-[#888888] uppercase tracking-wider mb-1">CodeChef Rating</p>
                    <p className="text-3xl font-extrabold text-white">{ccData?.rating ?? 1217}</p>
                    <p className="text-xs font-mono text-[#aaaaaa] mt-1">({ccData?.division || "Div 4"}) &bull; {ccData?.stars || "1★"}</p>
                    <p className="text-xs font-mono text-[#666666] mt-2">Highest Rating: {ccData?.highestRating ?? 1217}</p>
                  </div>

                  {/* Global Rank */}
                  <div className="bg-[#0b0b0b] p-5 rounded border border-[#262626] text-center flex flex-col justify-center">
                    <p className="text-xs font-mono text-[#888888] uppercase tracking-wider mb-1">Global Rank</p>
                    <p className="text-2xl font-bold text-white">{(ccData?.globalRank ?? 88381).toLocaleString()}</p>
                    <p className="text-xs font-mono text-[#666666] mt-2">Worldwide Rank</p>
                  </div>

                  {/* Country Rank */}
                  <div className="bg-[#0b0b0b] p-5 rounded border border-[#262626] text-center flex flex-col justify-center">
                    <p className="text-xs font-mono text-[#888888] uppercase tracking-wider mb-1">Country Rank</p>
                    <p className="text-2xl font-bold text-white">{(ccData?.countryRank ?? 84517).toLocaleString()}</p>
                    <p className="text-xs font-mono text-[#666666] mt-2">India Rank 🇮🇳</p>
                  </div>
                </div>

                {/* Submissions & Contests Info Bar */}
                <div className="bg-[#0b0b0b] p-5 rounded border border-[#262626] font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="text-xs text-[#666666]">CONTESTS PARTICIPATED</p>
                      <p className="text-base font-bold text-white mt-0.5">{ccData?.contests ?? 16} Contests</p>
                    </div>
                    <div className="h-8 w-px bg-[#262626]" />
                    <div>
                      <p className="text-xs text-[#666666]">INSTITUTION</p>
                      <p className="text-xs font-semibold text-white mt-0.5">Vellore Institute of Technology, Bhopal</p>
                    </div>
                  </div>

                  <a
                    href="https://www.codechef.com/users/meh_akshaya"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-white underline underline-offset-4 hover:opacity-80 transition-opacity"
                  >
                    View Rating Graph &rarr;
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
