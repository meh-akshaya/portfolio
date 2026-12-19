"use client";

import { useState } from "react";

interface SkillCategory {
  title: string;
  skills: string;
}

interface ResumeProject {
  title: string;
  subtitle: string;
  badge?: string;
  tech: string;
  liveUrl?: string;
  displayUrl?: string;
  githubUrl?: string;
  bullets: string[];
}

interface Achievement {
  title: string;
  description: string;
}

interface Certification {
  title: string;
  issuer?: string;
  meta: string;
  url?: string;
}

const PROFESSIONAL_SUMMARY =
  "Final-year B.Tech Cyber Security student at VIT who builds systems and then attacks them. Built BreakCase, a platform that runs untrusted user code in a sandbox, and Persona, an anonymous discussion platform secured with JWT auth, RBAC, rate limiting, and sensitive-data leak detection. Currently building a RAG-based security assistant with prompt-injection defences.";

const EDUCATION_INFO = {
  institution: "VIT University",
  location: "Bhopal",
  period: "2023 — 2027",
  degree: "B.Tech in Computer Science Engineering (Cyber Security)",
  cgpa: "8.09 / 10.00",
  coursework: [
    "Ethical Hacking",
    "Software Vulnerability Testing",
    "Cyber Threat Analysis",
    "Computer Networks",
    "Operating Systems",
    "Data Privacy",
    "DBMS",
  ],
};

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: "Application Security",
    skills: "OWASP Top 10, SQL Injection, XSS, CSRF, IDOR, JWT, RBAC, Rate Limiting",
  },
  {
    title: "Security Tools",
    skills: "Burp Suite, Nmap, Wireshark, Microsoft Sentinel, KQL, Defender XDR",
  },
  {
    title: "Networking & OS",
    skills: "TCP/IP, DNS, HTTP/HTTPS, TLS, Linux",
  },
  { title: "Languages", skills: "C++, JavaScript" },
  {
    title: "Backend & Cloud",
    skills: "Node.js, Express.js, REST APIs, PostgreSQL, Prisma, AWS (EC2, S3, IAM)",
  },
  { title: "Tools", skills: "Git, Postman" },
];

const RESUME_PROJECTS: ResumeProject[] = [
  {
    title: "Persona",
    subtitle: "Privacy-Focused Anonymous Community Platform",
    tech: "Node.js, Express, PostgreSQL, Prisma, React, JWT",
    liveUrl: "https://persona.akshayaverma.dev/",
    displayUrl: "persona.akshayaverma.dev",
    githubUrl: "https://github.com/meh-akshaya/persona",
    bullets: [
      "Implemented privacy-leak detection that scans user content for emails, phone numbers, and personal links before it is stored.",
      "Secured the API against broken access control, excessive data exposure, and abuse using authorization checks, Prisma field-level selection, and rate limiting.",
      "Applied JWT authentication and Helmet security headers to protect sessions and harden HTTP responses.",
      "Designed persistent anonymous identities with trust scoring, letting users build reputation without exposing real account identity.",
    ],
  },
  {
    title: "BreakCase",
    subtitle: "Secure Code Execution & Counterexample Testing Platform",
    tech: "React, TypeScript, Node.js, Express, Prisma, C++17",
    liveUrl: "https://github.com/meh-akshaya/BreakCase",
    githubUrl: "https://github.com/meh-akshaya/BreakCase",
    bullets: [
      "Sandboxed untrusted C++17 submissions using controlled Node.js child processes to contain runaway CPU usage and uncontrolled output.",
      "Tested programs against malformed, excessive, and adversarial inputs, enforcing timeouts, output limits, input validation, and resource constraints.",
      "Automated counterexample generation to expose incorrect logic in seemingly correct solutions.",
    ],
  },
  {
    title: "CyberSec RAG",
    subtitle: "AI-Powered Cybersecurity Knowledge Assistant",
    badge: "In Development",
    tech: "Node.js, Express, LLM APIs, RAG, Vector DB",
    liveUrl: "https://github.com/meh-akshaya/Cyberag",
    githubUrl: "https://github.com/meh-akshaya/Cyberag",
    bullets: [
      "Building a Node.js pipeline that chunks security documents, generates embeddings, and retrieves relevant material for incoming security queries.",
      "Designed a retrieve-then-generate flow that grounds LLM answers in vetted security documentation rather than model memory.",
      "Analysing AI-specific threats such as prompt injection and over-permissioned tool calling to keep the assistant safe.",
    ],
  },
];

const CERTIFICATIONS: Certification[] = [
  {
    title: "Microsoft Certified: Security Operations Analyst Associate (SC-200)",
    meta: "Certificate ID: 8A39BEB04277494C",
    url: "https://learn.microsoft.com/en-in/users/akshayaverma-1792/credentials/8a39beb04277494c?ref=https%3A%2F%2Fwww.linkedin.com%2F",
  },
  {
    title: "Developing Secure Software (LFD121)",
    issuer: "The Linux Foundation & OpenSSF",
    meta: "Certificate ID: LF-6k1wfjevdh",
    url: "https://drive.google.com/file/d/15qUaZWvTSEwGla96Vqx0U0sIHiGIMVCU/view?usp=sharing",
  },
  {
    title: "Privacy and Security in Online Social Media",
    issuer: "NPTEL",
    meta: "View Certificate",
    url: "https://drive.google.com/file/d/1RdwA9z_xtgpfp5R9jh5eOf9Uhq7kjTcK/view?usp=sharing",
  },
];

const ACHIEVEMENTS: Achievement[] = [
  {
    title: "Health Hackathon — Finalist",
    description: "Reached the final round among 100+ teams.",
  },
  {
    title: "Competitive Programming",
    description: "25+ contests on CodeChef and Codeforces.",
  },
];

export function Resume() {
  const [viewMode, setViewMode] = useState<"web" | "pdf">("pdf");

  return (
    <section id="resume" className="py-20 hairline-top">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <p className="text-meta text-[color:var(--color-muted-on-black)] mb-2 font-mono">
            <span className="text-[color:var(--color-red-text)]">03</span> &bull; EXPERIENCE &amp; RESUME
          </p>
          <h2 className="text-display-md text-white">RESUME</h2>
        </div>

        {/* View Controls & Download CTA */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Toggle View Mode */}
          <div className="inline-flex border border-[color:var(--color-hairline-on-black)] bg-black p-1">
            <button
              onClick={() => setViewMode("web")}
              className={`px-3 py-1.5 font-mono text-xs transition-colors ${
                viewMode === "web"
                  ? "bg-white text-black font-semibold"
                  : "text-[color:var(--color-muted-on-black)] hover:text-white"
              }`}
            >
              DOCUMENT VIEW
            </button>
            <button
              onClick={() => setViewMode("pdf")}
              className={`px-3 py-1.5 font-mono text-xs transition-colors ${
                viewMode === "pdf"
                  ? "bg-white text-black font-semibold"
                  : "text-[color:var(--color-muted-on-black)] hover:text-white"
              }`}
            >
              PDF PREVIEW
            </button>
          </div>

          {/* Download Action */}
          <a
            href="/resume.pdf?v=3"
            download="Akshaya_Verma_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center gap-2 border border-[color:var(--color-hairline-on-black)] bg-[color:var(--color-black-soft)] px-5 py-2.5 text-nav text-white transition-all duration-300 hover:border-white hover:bg-black hover:text-white"
          >
            <span className="font-mono text-xs text-[color:var(--color-muted-on-black)] group-hover:text-white">
              [
            </span>
            <span>DOWNLOAD RESUME PDF</span>
            <span className="text-white group-hover:translate-y-0.5 transition-transform">
              &darr;
            </span>
            <span className="font-mono text-xs text-[color:var(--color-muted-on-black)] group-hover:text-white">
              ]
            </span>
          </a>
        </div>
      </div>

      {/* PDF View Mode */}
      {viewMode === "pdf" && (
        <div className="border border-[color:var(--color-hairline-on-black)] bg-neutral-900 p-2 sm:p-4 rounded-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[color:var(--color-hairline-on-black)] px-2">
            <span className="font-mono text-xs text-[color:var(--color-muted-on-black)]">
              PDF VIEWER &bull; public/resume.pdf?v=3
            </span>
            <a
              href="/resume.pdf?v=3"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-white hover:underline flex items-center gap-1"
            >
              Open in full window &nearr;
            </a>
          </div>
          <iframe
            src="/resume.pdf?v=3"
            className="w-full h-[750px] border border-[color:var(--color-hairline-on-black)] bg-white rounded-sm"
            title="Akshaya Verma Resume PDF"
          />
        </div>
      )}

      {/* Web Document View Mode */}
      {viewMode === "web" && (
        <div className="border border-[color:var(--color-hairline-on-black)] bg-[color:var(--color-black-soft)] p-6 sm:p-12 space-y-10">
          {/* Header Identity */}
          <div className="border-b border-[color:var(--color-hairline-on-black)] pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h1 className="text-display-md text-3xl sm:text-4xl text-white tracking-tight">
                AKSHAYA VERMA
              </h1>
              <p className="text-meta font-mono text-sm text-[color:var(--color-muted-on-black)] mt-2">
                B.Tech Computer Science &amp; Engineering (Cyber Security) &bull; VIT
                University, Bhopal
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[color:var(--color-muted-on-black)]">
              <a
                href="https://akshayaverma.dev"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white underline underline-offset-2"
              >
                akshayaverma.dev
              </a>
              <span>&bull;</span>
              <a
                href="tel:9685976397"
                className="hover:text-white underline underline-offset-2"
              >
                9685976397
              </a>
              <span>&bull;</span>
              <a
                href="mailto:connect.akshayaverma@gmail.com"
                className="hover:text-white underline underline-offset-2"
              >
                connect.akshayaverma@gmail.com
              </a>
              <span>&bull;</span>
              <a
                href="https://github.com/meh-akshaya"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white underline underline-offset-2"
              >
                github.com/meh-akshaya
              </a>
            </div>
          </div>

          {/* 01. Professional Summary */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs text-[color:var(--color-muted-on-black)] tracking-wider uppercase border-b border-[color:var(--color-hairline-on-black)] pb-2">
              01 &bull; PROFESSIONAL SUMMARY
            </h3>
            <p className="text-sm text-[color:var(--color-white-soft)] leading-relaxed pt-1">
              {PROFESSIONAL_SUMMARY}
            </p>
          </div>

          {/* 02. Education */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs text-[color:var(--color-muted-on-black)] tracking-wider uppercase border-b border-[color:var(--color-hairline-on-black)] pb-2">
              02 &bull; EDUCATION
            </h3>
            <div className="pt-1 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h4 className="text-lg font-bold text-white">
                    {EDUCATION_INFO.institution}
                  </h4>
                  <p className="text-sm text-[color:var(--color-muted-on-black)] font-medium">
                    {EDUCATION_INFO.degree} &bull;{" "}
                    <span className="text-white">CGPA: {EDUCATION_INFO.cgpa}</span>
                  </p>
                </div>
                <div className="text-left sm:text-right font-mono text-xs text-[color:var(--color-muted-on-black)]">
                  <p className="text-white">{EDUCATION_INFO.period}</p>
                  <p>{EDUCATION_INFO.location}</p>
                </div>
              </div>

              <div className="text-xs text-[color:var(--color-muted-on-black)]">
                <span className="font-mono text-white">Relevant Coursework: </span>
                {EDUCATION_INFO.coursework.join(", ")}
              </div>
            </div>
          </div>

          {/* 03. Technical Skills */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs text-[color:var(--color-muted-on-black)] tracking-wider uppercase border-b border-[color:var(--color-hairline-on-black)] pb-2">
              03 &bull; TECHNICAL SKILLS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
              {SKILL_CATEGORIES.map((sc, i) => (
                <div
                  key={i}
                  className="border border-[color:var(--color-hairline-on-black)] bg-black p-3.5"
                >
                  <span className="font-mono text-xs text-white block font-semibold mb-1">
                    {sc.title}
                  </span>
                  <span className="text-xs text-[color:var(--color-muted-on-black)] leading-relaxed">
                    {sc.skills}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 04. Technical Projects */}
          <div className="space-y-6">
            <h3 className="font-mono text-xs text-[color:var(--color-muted-on-black)] tracking-wider uppercase border-b border-[color:var(--color-hairline-on-black)] pb-2">
              04 &bull; TECHNICAL PROJECTS
            </h3>
            <div className="space-y-8">
              {RESUME_PROJECTS.map((p, i) => (
                <div key={i} className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-lg font-bold text-white">
                        {p.liveUrl ? (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                            title={`Open Live Demo (${p.liveUrl})`}
                          >
                            <span>{p.title}</span>
                            <span className="text-xs text-[color:var(--color-muted-on-black)]">
                              ↗
                            </span>
                          </a>
                        ) : (
                          p.title
                        )}{" "}
                        <span className="text-sm font-normal text-[color:var(--color-muted-on-black)]">
                          | {p.subtitle}
                        </span>
                      </h4>
                      {p.badge && (
                        <span className="font-mono text-xs text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded-xs">
                          {p.badge}
                        </span>
                      )}
                      {p.displayUrl && (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs text-white hover:underline"
                        >
                          {p.displayUrl}
                        </a>
                      )}
                    </div>

                    {p.githubUrl ? (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-[color:var(--color-muted-on-black)] bg-black px-2 py-0.5 border border-[color:var(--color-hairline-on-black)] hover:border-white hover:text-white transition-colors self-start sm:self-auto"
                        title={`View GitHub Repository (${p.githubUrl})`}
                      >
                        {p.tech} ↗
                      </a>
                    ) : (
                      <span className="font-mono text-xs text-[color:var(--color-muted-on-black)] bg-black px-2 py-0.5 border border-[color:var(--color-hairline-on-black)] self-start sm:self-auto">
                        {p.tech}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 pl-1">
                    {p.bullets.map((b, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-[color:var(--color-muted-on-black)] leading-relaxed"
                      >
                        <span className="text-white select-none mt-1 text-[10px]">
                          ■
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* 05. Certifications */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs text-[color:var(--color-muted-on-black)] tracking-wider uppercase border-b border-[color:var(--color-hairline-on-black)] pb-2">
              05 &bull; CERTIFICATIONS
            </h3>
            <div className="space-y-3 pt-1">
              {CERTIFICATIONS.map((c, i) => (
                <div key={i} className="space-y-0.5">
                  <h4 className="text-xs font-mono font-bold text-white flex items-start gap-2">
                    <span className="text-white select-none mt-0.5 text-[10px]">■</span>
                    <span>
                      {c.title}
                      {c.issuer && (
                        <span className="font-normal text-[color:var(--color-muted-on-black)]">
                          {" "}— {c.issuer}
                        </span>
                      )}
                    </span>
                  </h4>
                  <p className="pl-4 text-xs text-[color:var(--color-muted-on-black)]">
                    {c.url ? (
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white underline underline-offset-2"
                      >
                        {c.meta} &nearr;
                      </a>
                    ) : (
                      c.meta
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 06. Achievements */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs text-[color:var(--color-muted-on-black)] tracking-wider uppercase border-b border-[color:var(--color-hairline-on-black)] pb-2">
              06 &bull; ACHIEVEMENTS
            </h3>
            <div className="space-y-3 pt-1">
              {ACHIEVEMENTS.map((a, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-3">
                  <h4 className="text-xs font-mono font-bold text-white whitespace-nowrap">
                    {a.title}:
                  </h4>
                  <p className="text-xs text-[color:var(--color-muted-on-black)] leading-relaxed">
                    {a.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}


