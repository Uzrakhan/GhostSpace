import Link from "next/link";

export default function TermsPage() {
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

        <h1 className="text-5xl font-bold mb-8">Terms of Service</h1>

        <p className="text-zinc-400 mb-12">Last Updated: December 2026</p>

        <div className="space-y-10 text-zinc-300 leading-8">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Acceptance of Terms
            </h2>
            <p>
              By accessing or using GhostSpace, you agree to be bound by these
              Terms of Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Service Description
            </h2>
            <p>
              GhostSpace provides storage analytics, duplicate detection, AI
              cleanup recommendations, and user-initiated trash actions for
              connected Google Drive and Gmail accounts.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              User Responsibilities
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Maintain control of your Google account and credentials</li>
              <li>Review selected items carefully before confirming cleanup</li>
              <li>Use the service lawfully and within Google&apos;s terms</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Data and Deletion
            </h2>
            <p>
              Cleanup actions move selected emails and Drive files to Google
              Trash rather than permanently deleting them, allowing recovery for
              30 days inside Gmail or Google Drive. You remain solely
              responsible for any content you choose to trash or delete.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Disclaimer
            </h2>
            <p>
              GhostSpace is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of any kind.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Limitation of Liability
            </h2>
            <p>
              GhostSpace shall not be liable for indirect, incidental, or
              consequential damages resulting from use of the service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">Contact</h2>
            <p>
              Questions regarding these terms may be directed via{" "}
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
