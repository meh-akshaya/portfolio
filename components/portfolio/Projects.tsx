"use client";

import { useState } from "react";

interface Project {
  number: string;
  title: string;
  category: string;
  description?: string;
  bullets?: string[];
  tags: string[];
  liveUrl: string;
  githubUrl: string;
}

const PROJECTS_DATA: Project[] = [
  {
    number: "01",
    title: "CYBERSEC RAG",
    category: "Security-First RAG Platform for Cybersecurity Engineering | Full Stack",
    description:
      "FastAPI, PostgreSQL 16 + pgvector, Redis, and Next.js 15 platform built to resist cross-user leakage, indirect prompt injection, and secret exposure.",
    bullets: [
      "Hybrid RAG: pgvector HNSW + PostgreSQL GIN via RRF and CrossEncoder reranking.",
      "Auth: Argon2id, pinned HS256 JWTs, Redis JTI revocation & refresh-token rotation.",
      "Injection defense: multi-chunk scanning, auto-quarantine & [C#] citation checks.",
      "End-to-end DLP redaction across chunks, SSE streams, logs & citations.",
    ],
    tags: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "pgvector",
      "Redis",
      "Next.js 15",
      "Tailwind CSS",
      "HuggingFace",
      "Gemini API",
      "Docker",
    ],
    liveUrl: "https://github.com/meh-akshaya/Cyberag",
    githubUrl: "https://github.com/meh-akshaya/Cyberag",
  },
  {
    number: "02",
    title: "PERSONA",
    category: "Privacy-Focused Anonymous Community Platform | Full Stack",
    description:
      "Anonymous discussion platform with React, Node.js/Express, PostgreSQL, Prisma, JWT auth, and server-side privacy validation.",
    bullets: [
      "Privacy-leak filter blocks emails, phone numbers & personal links before storage.",
      "API hardening with auth checks, Prisma field selection & rate limiting.",
      "JWT authentication and Helmet security headers protecting sessions.",
      "Persistent anonymous identities with trust scoring for reputation.",
    ],
    tags: ["React", "Node.js", "Express", "PostgreSQL", "Prisma", "JWT"],
    liveUrl: "https://persona.akshayaverma.dev/",
    githubUrl: "https://github.com/meh-akshaya/persona",
  },
  {
    number: "03",
    title: "BREAKCASE",
    category: "Secure Code Execution & Counterexample Testing Platform | Full Stack",
    description:
      "Sandboxed C++17 execution and counterexample generator built with React, TypeScript, Node.js/Express, and Prisma.",
    bullets: [
      "Sandboxed untrusted C++17 code via controlled Node.js child processes.",
      "Enforced execution timeouts, output limits & strict input validation.",
      "Automated counterexamples to catch bugs in flawed solutions.",
    ],
    tags: [
      "React",
      "TypeScript",
      "Node.js",
      "Express",
      "Prisma",
      "C++17",
    ],
    liveUrl: "https://github.com/meh-akshaya/BreakCase",
    githubUrl: "https://github.com/meh-akshaya/BreakCase",
  },
];

export function Projects() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleProject = (number: string) => {
    setExpanded((prev) => ({ ...prev, [number]: !prev[number] }));
  };

  return (
    <section id="projects" className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-12">
        <div>
          <p className="text-meta text-[color:var(--color-muted-on-black)] mb-2 font-mono">
            <span className="text-[color:var(--color-red-text)]">01</span> &bull; SELECTED WORK
          </p>
          <h2 className="text-display-md text-[color:var(--color-ink-on-black)]">
            PROJECTS
          </h2>
        </div>
        <p className="hidden sm:block text-meta text-[color:var(--color-muted-on-black)] font-mono">
          2024 &mdash; 2026
        </p>
      </div>

      {/* Projects List */}
      <div className="flex flex-col space-y-6">
        {PROJECTS_DATA.map((project) => {
          const isOpen = !!expanded[project.number];
          const detailsId = `project-details-${project.number}`;

          return (
          <div
            key={project.number}
            className="group rounded-xl border border-[color:var(--color-hairline-on-black)] bg-[#121212] p-6 sm:p-8 transition-colors duration-200 hover:border-white/25"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              {/* Project Identity & Number (Title redirects to Live Demo) */}
              <div className="flex items-baseline gap-6 sm:gap-10">
                <span className="font-mono text-sm text-[color:var(--color-muted-on-black)] group-hover:text-[color:var(--color-red-text)] transition-colors">
                  {project.number}
                </span>
                <div>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block group/title"
                    title={`Open Live Demo (${project.liveUrl})`}
                  >
                    <h3 className="text-display-md text-[color:var(--color-white-soft)] tracking-tight transition-all duration-200 ease-out group-hover/title:scale-[1.01] group-hover/title:text-[color:var(--color-red-text)] group-hover/title:underline underline-offset-4 origin-left flex items-center gap-2.5">
                      <span>{project.title}</span>
                      <span className="text-sm text-[color:var(--color-muted-on-black)] group-hover/title:text-[color:var(--color-red-text)] transition-colors">
                        ↗
                      </span>
                    </h3>
                  </a>
                  <p className="text-meta mt-1 text-[color:var(--color-muted-on-black)] font-mono text-xs group-hover:text-[color:var(--color-white-soft)] transition-colors">
                    {project.category}
                  </p>
                </div>
              </div>

              {/* Explore CTA (Redirects to GitHub Repo) */}
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 self-end lg:self-center group/explore py-1 transition-colors"
                title={`Explore GitHub Repo (${project.githubUrl})`}
              >
                <span className="text-meta font-mono text-xs text-[color:var(--color-muted-on-black)] group-hover/explore:text-[color:var(--color-red-text)] transition-colors">
                  EXPLORE REPO
                </span>
                <span className="text-base text-[color:var(--color-muted-on-black)] group-hover/explore:text-[color:var(--color-red-text)] transition-transform duration-200 group-hover/explore:translate-x-1">
                  &rarr;
                </span>
              </a>
            </div>

            {/* Clickable summary line that toggles sub-bullets */}
            <div className="mt-5 pl-0 sm:pl-16 max-w-3xl">
              {project.description && (
                <div>
                  <button
                    type="button"
                    onClick={() => toggleProject(project.number)}
                    aria-expanded={isOpen}
                    aria-controls={detailsId}
                    className="group/toggle w-full text-left flex items-start gap-3 text-body text-[color:var(--color-muted-on-black)] hover:text-[color:var(--color-white-soft)] transition-colors duration-150 leading-relaxed"
                  >
                    <span className="shrink-0 font-mono text-sm mt-1 text-[color:var(--color-muted-on-black)] group-hover/toggle:text-white transition-colors">
                      {isOpen ? "−" : "+"}
                    </span>
                    <span>{project.description}</span>
                  </button>
                  {!isOpen && (
                    <button
                      type="button"
                      onClick={() => toggleProject(project.number)}
                      aria-expanded={isOpen}
                      aria-controls={detailsId}
                      className="mt-2 ml-6 font-mono text-[12px] tracking-[0.06em] uppercase text-[color:var(--color-muted-on-black)] hover:text-[color:var(--color-red-text)] hover:underline underline-offset-4 transition-colors"
                    >
                      read more
                    </button>
                  )}
                </div>
              )}

              <div
                id={detailsId}
                aria-hidden={!isOpen}
                inert={!isOpen ? true : undefined}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="mt-4 pl-6">
                    {project.bullets && project.bullets.length > 0 && (
                      <ul className="space-y-2 mb-5">
                        {project.bullets.map((bullet, idx) => (
                          <li
                            key={idx}
                            className="group/line flex items-start gap-3 text-sm text-[color:var(--color-muted-on-black)] hover:text-[color:var(--color-white-soft)] transition-colors duration-150 leading-relaxed"
                          >
                            <span className="text-[color:var(--color-muted-on-black)] group-hover/line:text-white transition-colors duration-150 select-none">
                              &bull;
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Tech Stack */}
                    <p className="mt-4 text-xs font-mono text-[color:var(--color-muted-on-black)] leading-relaxed">
                      {project.tags.join(" · ")}
                    </p>

                    {/* Quick Action Links: Live Demo & GitHub Repo */}
                    <div className="mt-5 flex flex-wrap items-center gap-6">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-white hover:text-[color:var(--color-red-text)] transition-colors flex items-center gap-1.5"
                      >
                        <span>LIVE DEMO</span>
                        <span>↗</span>
                      </a>

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-[color:var(--color-muted-on-black)] hover:text-[color:var(--color-red-text)] transition-colors flex items-center gap-1.5"
                      >
                        <span>GITHUB REPO</span>
                        <span>↗</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleProject(project.number)}
                      aria-expanded={isOpen}
                      aria-controls={detailsId}
                      className="mt-5 font-mono text-[12px] tracking-[0.06em] uppercase text-[color:var(--color-muted-on-black)] hover:text-[color:var(--color-red-text)] hover:underline underline-offset-4 transition-colors"
                    >
                      show less
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          );
        })}
      </div>
      </div>
    </section>
  );
}


