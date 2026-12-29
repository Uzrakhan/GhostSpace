import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main
      className="min-h-screen text-white px-6 py-16"
      style={{ backgroundColor: "#080808" }}
    >
      <div className="max-w-4xl mx-auto">
        <Link
          href="/"
          className="text-zinc-500 hover:text-white text-xs tracking-[0.2em] uppercase inline-block mb-8 transition"
        >
          ← Back to GhostSpace
        </Link>

        <p className="text-zinc-600 text-xs tracking-[0.3em] uppercase mb-4">
          Legal
        </p>

        <h1 className="text-5xl font-bold mb-8">Privacy Policy</h1>

        <p className="text-zinc-400 mb-12">Last Updated: December 2026</p>

        <div className="space-y-10 text-zinc-300 leading-8">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">Overview</h2>
            <p>
              GhostSpace helps users understand and reclaim Google Drive and
              Gmail storage. We access only the Google API scopes required to
              analyze storage usage and move items you explicitly select to
              Trash.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Information We Access
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Basic Google profile information (name, email, avatar)</li>
              <li>
                Google Drive file metadata (file names, sizes, MIME types,
                timestamps, MD5 checksums) and storage quota
              </li>
              <li>
                Gmail message metadata (sender, subject, date, size) and, only
                when you open an email in the viewer, its body and attachments
              </li>
              <li>
                Trash/untrash permissions strictly for emails and Drive files
                you explicitly confirm to clean up
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Caching &amp; Data Retention
            </h2>
            <p>
              OAuth tokens are stored exclusively in encrypted, HTTP-only
              server-side session cookies and are never exposed to client-side
              JavaScript. To avoid hitting Google API rate limits, scan metadata
              is temporarily cached per user in Upstash Redis using a SHA-256
              hashed user key and automatically expires after 5–15 minutes (or
              immediately when you refresh or clean up files). GhostSpace does
              not persist email bodies or file contents in any database.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Third-Party Services
            </h2>
            <p>
              GhostSpace uses Google APIs in accordance with the Google API
              Services User Data Policy, including Limited Use requirements. If
              you choose to ask a question in the optional AI Storage Advisor,
              only aggregate storage metrics (and top sender domains / file
              names) are sent to Google Gemini to generate your cleanup plan —
              never email body contents.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Revoking Access
            </h2>
            <p>
              You can revoke GhostSpace&apos;s access to your Google account at
              any time via{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-white"
              >
                myaccount.google.com/permissions
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">Contact</h2>
            <p>
              For privacy-related questions, open an issue or reach out via the
              project repository at{" "}
              <a
                href="https://github.com/Uzrakhan/GhostSpace"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-white"
              >
                github.com/Uzrakhan/GhostSpace
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
