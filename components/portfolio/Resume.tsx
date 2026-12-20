"use client";

export function Resume() {
  return (
    <section
      id="resume"
      className="min-h-[60vh] flex flex-col items-center justify-center py-16 text-center gap-6"
    >
      <div>
        <p className="text-meta text-[color:var(--color-muted-on-black)] mb-2 font-mono">
          <span className="text-[color:var(--color-red-text)]">03</span> &bull; RESUME
        </p>
        <h2 className="text-display-md text-white">RESUME</h2>
      </div>

      <a
        href="/resume.pdf?v=3"
        download="Akshaya_Verma_Resume.pdf"
        className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-[#121212] px-4 py-2 font-mono text-xs tracking-[0.06em] uppercase text-white transition-colors hover:border-[color:var(--color-red)]/60 hover:text-[color:var(--color-red-text)]"
      >
        <span>Download Resume</span>
        <span>&darr;</span>
      </a>
    </section>
  );
}
