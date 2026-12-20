"use client";

import { motion } from "motion/react";
import Link from "next/link";

export function Hero() {
  return (
    <section id="hero" className="relative min-h-[80vh] flex flex-col justify-center py-12 sm:py-20 [font-synthesis:none]">
      {/* Main Hero Statement */}
      <div className="my-auto py-8 max-w-2xl sm:ml-8 md:ml-14 lg:ml-20">
        {/* "Hi there, I am" */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-sm sm:text-base font-normal tracking-[0.06em] text-white/90 mb-3 font-mono"
        >
          Hi there, I am
        </motion.p>

        {/* "<Akshaya/>" */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-normal text-[clamp(2.35rem,5.5vw,4.5rem)] leading-[1.05] tracking-[0.03em] text-[color:var(--color-ink-on-black)]"
        >
          <span className="text-[color:var(--color-red)]">&lt;</span>
          Akshaya
          <span className="text-[color:var(--color-red)]">/&gt;</span>
        </motion.h1>

        {/* Personal Statement Paragraphs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mt-7 space-y-5 text-sm sm:text-base font-normal tracking-[0.03em] text-[color:var(--color-white-soft)] leading-[1.65] max-w-2xl"
        >
          <p>
            Currently, I live in Bhopal as a final-year student at VIT University. I love building some of the hundreds of ideas that cross my mind every day.
          </p>
          <p>
            I&rsquo;ve featured a few of them in the{" "}
            <Link
              href="/projects"
              className="text-white underline decoration-[color:var(--color-red)] underline-offset-4 hover:text-[color:var(--color-red-text)] transition-colors"
            >
              projects section
            </Link>{" "}
            of my portfolio — if you&rsquo;re interested, do check them out!
          </p>
          <div className="pt-3 text-[color:var(--color-muted-on-black)] font-mono text-xs sm:text-sm tracking-[0.03em] leading-[1.6] space-y-1.5">
            <p>Got an idea? Let&apos;s talk.</p>
            <p>
              You can{" "}
              <a
                href="mailto:connect.akshayaverma@gmail.com"
                className="text-white underline underline-offset-4 hover:opacity-80 transition-opacity"
              >
                send me a message here &rarr;
              </a>
            </p>
          </div>
        </motion.div>

        {/* Page Shortcut Links */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-10 flex flex-wrap items-center gap-6"
        >
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 py-1 text-xs font-normal tracking-[0.08em] text-[color:var(--color-ink-on-black)] transition-colors duration-200 hover:text-white"
          >
            <span>
              EXPLORE{" "}
              <span className="transition-colors duration-200 group-hover:text-[color:var(--color-red-text)]">
                PROJECTS
              </span>
              .
            </span>
            <span className="opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>

          <Link
            href="/coding"
            className="group inline-flex items-center gap-2 py-1 text-xs font-normal tracking-[0.08em] text-[color:var(--color-muted-on-black)] transition-colors duration-200 hover:text-[color:var(--color-ink-on-black)]"
          >
            <span>
              VIEW{" "}
              <span className="transition-colors duration-200 group-hover:text-[color:var(--color-red-text)]">
                CREDENTIALS
              </span>
              .
            </span>
            <span className="text-white opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
