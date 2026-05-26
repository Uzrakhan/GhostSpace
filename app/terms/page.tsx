export default function TermsPage() {
  return (
    <main
      className="min-h-screen text-white px-6 py-16"
      style={{ backgroundColor: "#080808" }}
    >
      <div className="max-w-4xl mx-auto">
        <p className="text-zinc-600 text-xs tracking-[0.3em] uppercase mb-4">
          Legal
        </p>

        <h1 className="text-5xl font-bold mb-8">Terms of Service</h1>

        <p className="text-zinc-400 mb-12">
          Last Updated: May 2026
        </p>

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
              GhostSpace provides storage analytics, file insights, and cleanup
              recommendations for connected Google accounts.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              User Responsibilities
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Maintain control of your Google account</li>
              <li>Review recommendations before deleting content</li>
              <li>Use the service lawfully</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Data and Deletion
            </h2>
            <p>
              Users remain solely responsible for any files, emails, or content
              they choose to remove through recommendations provided by
              GhostSpace.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Disclaimer
            </h2>
            <p>
              GhostSpace is provided on an "as is" and "as available" basis
              without warranties of any kind.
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
            <h2 className="text-2xl font-semibold text-white mb-3">
              Contact
            </h2>
            <p>
              Questions regarding these terms may be directed to:
              <br />
              your-email@gmail.com
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}