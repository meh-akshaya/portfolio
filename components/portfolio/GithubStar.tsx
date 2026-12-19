"use client";

export function GithubStar() {
  return (
    <footer id="github-star" className="py-12 hairline-top">
      {/* Footer Navigation & Credits */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-meta text-[color:var(--color-muted-on-black)]">
        <div className="flex flex-wrap items-center gap-6">
          <a
            href="https://github.com/meh-akshaya"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            GITHUB
          </a>
          <span>&middot;</span>
          <a
            href="https://www.linkedin.com/in/meh-akshaya/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors font-semibold text-white"
          >
            LINKEDIN
          </a>
          <span>&middot;</span>
          <a
            href="https://codeforces.com/profile/meh_akshaya"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            CODEFORCES
          </a>
          <span>&middot;</span>
          <a
            href="https://www.codechef.com/users/meh_akshaya"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            CODECHEF
          </a>
          <span>&middot;</span>
          <a
            href="mailto:connect.akshayaverma@gmail.com"
            className="hover:text-white transition-colors"
          >
            EMAIL
          </a>
        </div>

        <div className="font-mono text-xs text-[color:var(--color-muted-on-black)]">
          &copy; 2026 AKSHAYA &middot; ALL RIGHTS RESERVED
        </div>
      </div>
    </footer>
  );
}
