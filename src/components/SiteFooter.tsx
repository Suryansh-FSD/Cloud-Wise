import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-hairline)] mt-12 sm:mt-16">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
        <div className="space-y-1">
          <div className="font-medium text-[var(--text-secondary)]">
            CloudWise — Cloud Service-Model &amp; Cost Advisor
          </div>
          <div>
            ABES Cloud Hackathon 2026 · Problem 2 · Simulated ABES rates · No
            real cloud resources provisioned.
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5"
        >
          <Link href="/" className="hover:text-[var(--text-primary)]">
            Home
          </Link>
          <Link href="/workload" className="hover:text-[var(--text-primary)]">
            Plan
          </Link>
          <Link
            href="/how-we-decide"
            className="hover:text-[var(--text-primary)]"
          >
            Methodology
          </Link>
          <Link href="/scenarios" className="hover:text-[var(--text-primary)]">
            Scenarios
          </Link>
          <Link href="/api-docs" className="hover:text-[var(--text-primary)]">
            API
          </Link>
        </nav>
      </div>
    </footer>
  );
}
