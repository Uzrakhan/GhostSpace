export default function PrivacyPage() {
  return (
    <main
      className="min-h-screen text-white px-6 py-16"
      style={{ backgroundColor: "#080808" }}
    >
      <div className="max-w-4xl mx-auto">
        <p className="text-zinc-600 text-xs tracking-[0.3em] uppercase mb-4">
          Legal
        </p>

        <h1 className="text-5xl font-bold mb-8">Privacy Policy</h1>

        <p className="text-zinc-400 mb-12">
          Last Updated: May 2026
        </p>

        <div className="space-y-10 text-zinc-300 leading-8">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Overview
            </h2>
            <p>
              GhostSpace helps users understand and optimize their Google
              storage usage by analyzing Drive and Gmail data. We are committed
              to protecting your privacy and handling your data responsibly.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Information We Access
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Basic Google profile information</li>
              <li>Google Drive file metadata and storage usage</li>
              <li>Gmail metadata used for storage analysis</li>
              <li>Storage quota information</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              How We Use Information
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Analyze storage consumption</li>
              <li>Identify large files and cleanup opportunities</li>
              <li>Generate storage insights and recommendations</li>
              <li>Improve the user experience</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Data Storage
            </h2>
            <p>
              GhostSpace does not sell personal data. User data is accessed only
              to provide storage analysis functionality. We do not share your
              information with advertisers or unrelated third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Third-Party Services
            </h2>
            <p>
              GhostSpace uses Google APIs. Use of information received from
              Google APIs adheres to the Google API Services User Data Policy,
              including Limited Use requirements.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-3">
              Contact
            </h2>
            <p>
              For privacy-related questions, contact:
              <br />
              your-email@gmail.com
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}