"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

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

type TabKey =
  | "ALL"
  | "GITHUB"
  | "CERTIFICATES"
  | "LINKEDIN"
  | "CODEFORCES"
  | "CODECHEF";

type CardKey = Exclude<TabKey, "ALL">;

const DEFAULT_CARD_ORDER: CardKey[] = [
  "GITHUB",
  "CERTIFICATES",
  "CODEFORCES",
  "CODECHEF",
  "LINKEDIN",
];

const SPRING_LAYOUT = {
  type: "spring",
  stiffness: 290,
  damping: 28,
  mass: 0.9,
} as const;

/**
 * Editable certificates list.
 * Keep your top/featured credential(s) visible by default, and add the rest
 * inside OTHER_CERTIFICATES so visitors can expand "I have few more certifications".
 */
const FEATURED_CERTIFICATES: Certificate[] = [
  {
    name: "Microsoft Certified: Security Operations Analyst Associate (SC-200)",
    issuer: "Microsoft",
    url: "https://learn.microsoft.com/en-in/users/akshayaverma-1792/credentials/8a39beb04277494c?ref=https%3A%2F%2Fwww.linkedin.com%2F",
    image: "/images/sc-200-certificate.jpg",
    learned:
      "Threat hunting with KQL, incident response, Microsoft Sentinel & Defender XDR.",
  },
  {
    name: "Developing Secure Software (LFD121)",
    issuer: "The Linux Foundation • OpenSSF",
    url: "https://drive.google.com/file/d/15qUaZWvTSEwGla96Vqx0U0sIHiGIMVCU/view?usp=sharing",
    image: "/images/openssf-lfd121-certificate.jpg",
    learned:
      "Secure coding fundamentals, input validation, authentication, vulnerability mitigation & open-source supply-chain security.",
  },
];

const OTHER_CERTIFICATES: Certificate[] = [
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

function CertificateCard({ cert, muted }: { cert: Certificate; muted?: boolean }) {
  const inner = (
    <>
      <div className="min-w-0">
        <span
          className={`text-sm font-normal block leading-snug ${muted ? "text-white/90" : "text-white"
            } ${cert.url
              ? "group-hover/cert:text-[color:var(--color-red-text)] group-hover/cert:underline underline-offset-4 transition-colors"
              : ""
            }`}
        >
          {cert.name}
          {cert.url && (
            <span className="ml-1.5 text-xs text-[#8f8f8c] group-hover/cert:text-[color:var(--color-red-text)] transition-colors">
              ↗
            </span>
          )}
        </span>
        {cert.issuer && (
          <span className="block text-xs text-[#8f8f8c] mt-0.5">{cert.issuer}</span>
        )}
      </div>

      {cert.image && (
        <div className="relative w-full aspect-[4/3] overflow-hidden rounded-md border border-[#2a2a2a] bg-[#0b0b0b] transition-colors group-hover/cert:border-white/40">
          <Image
            src={cert.image}
            alt={`${cert.name} certificate`}
            width={640}
            height={480}
            className="h-full w-full object-contain transition-transform duration-300 group-hover/cert:scale-[1.02]"
          />
        </div>
      )}

      <p
        className={`text-xs leading-relaxed ${muted ? "text-[#a8a8a4]" : "text-[#c8c8c4]"
          }`}
      >
        {cert.learned}
      </p>
    </>
  );

  const cls =
    "group/cert flex flex-col gap-3 rounded-lg border border-[#222222] bg-[#0d0d0d] p-4 transition-colors hover:border-white/30";

  if (cert.url) {
    return (
      <a
        href={cert.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        title={`Verify ${cert.name}`}
      >
        {inner}
      </a>
    );
  }

  return <div className={cls}>{inner}</div>;
}

export function CodingProfiles() {
  const [cfData, setCfData] = useState<CodeforcesData | null>(null);
  const [ghData, setGhData] = useState<GithubData | null>(null);
  const [ccData, setCcData] = useState<CodeChefData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOtherCerts, setShowOtherCerts] = useState(false);
  const [cardOrder, setCardOrder] = useState<CardKey[]>(DEFAULT_CARD_ORDER);
  const [activeTab, setActiveTab] = useState<TabKey>("ALL");

  // Always promote the clicked card to the top full-width slot so all 5 cards
  // pack into 1 wide + 2x2 equal rows with zero blank spaces.
  const featuredCard: CardKey = activeTab !== "ALL" ? activeTab : cardOrder[0];

  const focusCard = (card: CardKey) => {
    setCardOrder((prev) => [card, ...prev.filter((k) => k !== card)]);
    if (card === "CERTIFICATES") {
      setShowOtherCerts(true);
    }
  };

  const fetchData = async () => {
    setLoading(true);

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

    try {
      const ghRes = await fetch("https://api.github.com/users/meh-akshaya");
      if (ghRes.ok) {
        const json = await ghRes.json();
        setGhData(json);
      }
    } catch {
      // Fallback
    }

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

  const isWide = (card: CardKey) =>
    card === "CERTIFICATES" || card === "LINKEDIN" || featuredCard === card;

  const visibleCards =
    activeTab === "ALL" ? cardOrder : cardOrder.filter((k) => k === activeTab);

  const rating = cfData?.rating ?? 819;
  const curLeague =
    LEAGUES.find((l) => rating >= l.min && rating <= l.max) || LEAGUES[0];
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((rating - curLeague.min) / (curLeague.nextRating - curLeague.min)) * 100))
  );
  const remainingPercent = 100 - progressPercent;
  const pointsNeeded = Math.max(0, curLeague.nextRating - rating);

  const cardBase =
    "h-full flex flex-col rounded-xl border border-[color:var(--color-hairline-on-black)] bg-[#121212] overflow-hidden transition-colors duration-200 hover:border-white/25 cursor-pointer";

  const headerBase =
    "bg-[#171717] px-5 py-3 border-b border-white/[0.08] flex items-center justify-between gap-3 font-mono text-xs text-[#cfcfcb] select-none";

  return (
    <MotionConfig reducedMotion="user">
      <section id="coding" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-meta text-[color:var(--color-muted-on-black)] mb-2 font-mono text-xs">
                <span>
                  <span className="text-[color:var(--color-red-text)]">02</span> &bull; TECHNICAL PROFILES &amp; METRICS
                </span>
              </div>
              <h2 className="text-display-md text-white">CREDENTIALS</h2>
            </div>

            <button
              type="button"
              onClick={fetchData}
              disabled={loading}
              className="self-start sm:self-auto font-mono text-xs text-[color:var(--color-muted-on-black)] hover:text-[color:var(--color-red-text)] flex items-center gap-2 px-2 py-1 transition-colors"
            >
              <span className={loading ? "animate-spin" : ""}>↻</span>
              <span>{loading ? "SYNCING..." : "LIVE SYNC"}</span>
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-8 font-mono text-xs">
            {(["ALL", "GITHUB", "CERTIFICATES", "LINKEDIN", "CODEFORCES", "CODECHEF"] as const).map(
              (tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab);
                      if (tab !== "ALL") {
                        focusCard(tab);
                      }
                    }}
                    className={`relative px-3 py-1.5 rounded-md border transition-colors ${active
                      ? "border-[color:var(--color-red)]/60 text-[color:var(--color-red-text)]"
                      : "border-transparent text-[color:var(--color-muted-on-black)] hover:text-white"
                      }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="credentials-active-tab"
                        transition={SPRING_LAYOUT}
                        className="absolute inset-0 -z-10 rounded-md bg-white/[0.08]"
                      />
                    )}
                    {tab}
                  </button>
                );
              }
            )}
          </div>

          {/* Dynamic Animated Grid: 1 featured wide row + 2x2 equal cards (zero blank spaces) */}
          <motion.div
            layout
            transition={SPRING_LAYOUT}
            className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch grid-flow-row-dense"
          >
            <AnimatePresence mode="popLayout">
              {visibleCards.map((cardKey) => {
                const wide = isWide(cardKey);
                const motionProps = {
                  layout: true,
                  initial: { opacity: 0, scale: 0.96, y: 12 },
                  animate: { opacity: 1, scale: 1, y: 0 },
                  exit: { opacity: 0, scale: 0.95, y: -8 },
                  transition: SPRING_LAYOUT,
                  onClick: () => focusCard(cardKey),
                  className: `${cardBase} ${wide ? "md:col-span-2 ring-1 ring-white/15" : ""}`,
                };

                if (cardKey === "GITHUB") {
                  return (
                    <motion.div key="GITHUB" {...motionProps}>
                      <div className={headerBase}>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <svg className="h-4 w-4 shrink-0 fill-current text-white" viewBox="0 0 16 16">
                            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
                          </svg>
                          <span className="text-white truncate">GITHUB / meh-akshaya</span>
                        </div>
                        <a
                          href="https://github.com/meh-akshaya"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 text-[#8f8f8c] hover:text-[color:var(--color-red-text)] transition-colors"
                        >
                          OPEN ↗
                        </a>
                      </div>

                      <div className={`p-5 flex-1 grid gap-4 ${wide ? "md:grid-cols-[260px_1fr] md:items-center" : "grid-cols-1 content-between"}`}>
                        <div className="space-y-4">
                          <div className="flex items-center gap-4">
                            <div className="relative h-14 w-14 shrink-0 rounded-full overflow-hidden border border-white/15 bg-black">
                              <Image
                                src={ghData?.avatar_url || "https://avatars.githubusercontent.com/u/266464144?v=4"}
                                alt="GitHub Avatar"
                                width={56}
                                height={56}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-lg text-white leading-tight">Akshaya</h3>
                              <p className="text-xs text-[#8f8f8c]">
                                {ghData?.followers ?? 8} followers &bull; {ghData?.following ?? 8} following
                              </p>
                            </div>
                          </div>

                          <div className="rounded-lg border border-[#222222] bg-[#0d0d0d] p-3.5 space-y-1.5">
                            <a
                              href="https://github.com/meh-akshaya/persona"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-sm text-white hover:text-[color:var(--color-red-text)] transition-colors inline-flex items-center gap-1.5"
                            >
                              <span>PERSONA</span>
                              <span className="text-xs text-[#8f8f8c]">↗</span>
                            </a>
                            <p className="text-xs text-[#9b9b98] leading-relaxed">
                              Anonymous discussion platform with persistent personas and encrypted identity layers.
                            </p>
                            <p className="text-xs text-[#70706d]">TypeScript · Node.js · PostgreSQL</p>
                          </div>
                        </div>

                        <div className="rounded-lg border border-[#222222] bg-[#0d0d0d] p-2.5 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/api/profile-data?platform=github-heatmap"
                            alt="GitHub Contribution Heatmap"
                            className="w-full h-auto"
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                if (cardKey === "CERTIFICATES") {
                  return (
                    <motion.div key="CERTIFICATES" {...motionProps}>
                      <div className={headerBase}>
                        <div className="flex items-center gap-2.5">
                          <span className="text-white uppercase tracking-wider">Certificates</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="hidden sm:inline text-[#8f8f8c]">
                            {FEATURED_CERTIFICATES.length} featured • {OTHER_CERTIFICATES.length} more
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const next = !showOtherCerts;
                              setShowOtherCerts(next);
                              if (next) focusCard("CERTIFICATES");
                            }}
                            aria-expanded={showOtherCerts}
                            aria-controls="other-certificates-panel"
                            className="bg-[#222222] hover:bg-[#2c2c2c] text-white hover:text-[color:var(--color-red-text)] border border-[#363636] px-2.5 py-1 rounded transition-colors text-xs uppercase tracking-wider"
                          >
                            {showOtherCerts ? "Show less" : "See all"}
                          </button>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5"
                        >
                          {FEATURED_CERTIFICATES.map((cert) => (
                            <CertificateCard key={cert.name} cert={cert} />
                          ))}
                          {showOtherCerts &&
                            OTHER_CERTIFICATES.map((cert) => (
                              <CertificateCard key={cert.name} cert={cert} muted />
                            ))}
                        </div>

                        <div id="other-certificates-panel">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const next = !showOtherCerts;
                              setShowOtherCerts(next);
                              if (next) focusCard("CERTIFICATES");
                            }}
                            aria-expanded={showOtherCerts}
                            aria-controls="other-certificates-panel"
                            className={`inline-flex items-center gap-2 font-mono text-sm text-[#cfcfcb] hover:text-[color:var(--color-red-text)] border border-[#2f2f2f] bg-[#161616] hover:border-white/30 rounded-md px-4 py-2 transition-colors ${!showOtherCerts ? "human-blink" : ""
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
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                if (cardKey === "LINKEDIN") {
                  return (
                    <motion.div
                      key="LINKEDIN"
                      {...motionProps}
                      className={`${motionProps.className} !h-auto self-start`}
                    >
                      <div className={headerBase}>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <svg className="h-4 w-4 shrink-0 fill-current text-white" viewBox="0 0 24 24">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.78a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28Z" />
                          </svg>
                          <span className="text-white truncate">LINKEDIN / meh-akshaya</span>
                        </div>
                        <a
                          href="https://www.linkedin.com/in/meh-akshaya/"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 text-[#8f8f8c] hover:text-[color:var(--color-red-text)] transition-colors"
                        >
                          OPEN ↗
                        </a>
                      </div>

                      <div className={`p-4 flex flex-col gap-3 ${wide ? "md:flex-row md:items-center" : ""}`}>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="relative h-11 w-11 shrink-0 rounded-full overflow-hidden border border-white/15 bg-black">
                            <Image
                              src="/images/profile.jpg"
                              alt="Akshaya Verma LinkedIn"
                              width={44}
                              height={44}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base text-white leading-tight">Akshaya Verma</h3>
                            <p className="text-xs text-[#8f8f8c]">@meh-akshaya &bull; VIT Bhopal</p>
                          </div>
                        </div>

                        <div className="rounded-lg border border-[#222222] bg-[#0d0d0d] p-3 space-y-2">
                          <p className="text-xs uppercase tracking-wider text-[#8f8f8c]">
                            Cybersecurity &amp; Full-Stack Engineer
                          </p>
                          <p className="text-xs text-[#c8c8c4] leading-relaxed">
                            Building hardened systems, hunting threats with KQL, and securing apps from the inside out.
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {["Cybersecurity", "SC-200 / KQL", "Full-Stack", "RAG Security"].map(
                              (skill) => (
                                <span
                                  key={skill}
                                  className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#cfcfcb]"
                                >
                                  {skill}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                if (cardKey === "CODEFORCES") {
                  return (
                    <motion.div key="CODEFORCES" {...motionProps}>
                      <div className={headerBase}>
                        <span className="text-white">CODEFORCES / meh_akshaya</span>
                        <a
                          href="https://codeforces.com/profile/meh_akshaya"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 text-[#8f8f8c] hover:text-[color:var(--color-red-text)] transition-colors"
                        >
                          OPEN ↗
                        </a>
                      </div>

                      <div className={`p-5 flex-1 flex flex-col justify-between gap-4 ${wide ? "md:flex-row md:items-center" : ""}`}>
                        <div className="flex items-center justify-between gap-4 shrink-0 md:min-w-[220px]">
                          <div>
                            <p className="text-xs text-[#8f8f8c] uppercase">
                              Rank: <span className="text-white">{cfData?.rank || "Newbie"}</span>
                            </p>
                            <h3 className="text-2xl text-white mt-0.5">meh_akshaya</h3>
                          </div>
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[#2a2a2a] bg-black flex items-center justify-center text-white text-sm">
                            {cfData?.avatar && !cfData.avatar.includes("no-avatar") ? (
                              <Image
                                src={cfData.avatar}
                                alt="Codeforces Avatar"
                                width={56}
                                height={56}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              "CF"
                            )}
                          </div>
                        </div>

                        <div className="flex-1 rounded-lg border border-[#222222] bg-[#0d0d0d] p-3.5 space-y-2 text-xs text-[#cfcfcb]">
                          <div className="flex justify-between">
                            <span className="text-[#8f8f8c]">Rating</span>
                            <span className="text-white">
                              {rating}{" "}
                              <span className="text-[#8f8f8c]">(max. {cfData?.maxRating ?? 905})</span>
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#8f8f8c]">Goal: {curLeague.nextName}</span>
                            <span className="text-white">{remainingPercent}% left</span>
                          </div>
                          <div className="h-2 w-full bg-[#1d1d1d] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#8f8f8c] to-white rounded-full transition-all duration-700"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-[#8f8f8c]">
                            <span>{progressPercent}% done</span>
                            <span>{pointsNeeded} pts left</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                return (
                  <motion.div key="CODECHEF" {...motionProps}>
                    <div className={headerBase}>
                      <div className="flex items-center gap-2">
                        <span className="bg-white text-black px-1.5 py-0.5 rounded text-xs">CC</span>
                        <span className="text-white">CODECHEF / meh_akshaya</span>
                      </div>
                      <a
                        href="https://www.codechef.com/users/meh_akshaya"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0 text-[#8f8f8c] hover:text-[color:var(--color-red-text)] transition-colors"
                      >
                        OPEN ↗
                      </a>
                    </div>

                    <div className={`p-5 flex-1 flex flex-col justify-between gap-4 ${wide ? "md:flex-row md:items-center" : ""}`}>
                      <div className="flex items-center gap-4 shrink-0 md:min-w-[220px]">
                        <div className="h-14 w-14 shrink-0 rounded-full border border-[#2f2f2f] bg-[#0b0b0b] flex items-center justify-center text-xl text-white">
                          {ccData?.stars || "1★"}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-lg text-white leading-tight">
                            {ccData?.name || "akshayaverma"}
                          </h3>
                          <p className="text-xs text-[#8f8f8c]">
                            {ccData?.division || "Div 4"} &bull; {ccData?.contests ?? 16} contests
                          </p>
                        </div>
                      </div>

                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-3 gap-2.5 text-center">
                          <div className="rounded-lg border border-[#222222] bg-[#0d0d0d] p-3">
                            <p className="text-xs text-[#8f8f8c]">Rating</p>
                            <p className="text-lg text-white mt-0.5">{ccData?.rating ?? 1217}</p>
                          </div>
                          <div className="rounded-lg border border-[#222222] bg-[#0d0d0d] p-3">
                            <p className="text-xs text-[#8f8f8c]">Global</p>
                            <p className="text-lg text-white mt-0.5">
                              {(ccData?.globalRank ?? 88381).toLocaleString()}
                            </p>
                          </div>
                          <div className="rounded-lg border border-[#222222] bg-[#0d0d0d] p-3">
                            <p className="text-xs text-[#8f8f8c]">India</p>
                            <p className="text-lg text-white mt-0.5">
                              {(ccData?.countryRank ?? 84517).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#8f8f8c]">
                            Max rating: <span className="text-white">{ccData?.highestRating ?? 1217}</span>
                          </span>
                          <a
                            href="https://www.codechef.com/users/meh_akshaya"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-white hover:text-[color:var(--color-red-text)] transition-colors"
                          >
                            Rating Graph →
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
