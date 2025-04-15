export default function TermsOfService() {
  return (
    <div className="container max-w-3xl py-12">
      <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>
      
      <div className="space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground">
            By accessing and using this website, you accept and agree to be bound by the terms
            and provision of this agreement.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">2. Use License</h2>
          <p className="text-muted-foreground">
            Permission is granted to temporarily access the materials (information or software)
            on our website for personal, non-commercial transitory viewing only.
          </p>
          <p className="text-muted-foreground mt-2">
            This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul className="list-disc ml-6 mt-2 text-muted-foreground">
            <li>Modify or copy the materials</li>
            <li>Use the materials for any commercial purpose</li>
            <li>Transfer the materials to another person</li>
            <li>Attempt to decompile or reverse engineer any software contained on the website</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">3. User Account</h2>
          <p className="text-muted-foreground">
            To access certain features of the website, you may be required to create an account.
            You are responsible for maintaining the confidentiality of your account and password.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">4. Disclaimer</h2>
          <p className="text-muted-foreground">
            The materials on our website are provided on an &apos;as is&apos; basis. We make no
            warranties, expressed or implied, and hereby disclaim and negate all other warranties
            including, without limitation, implied warranties or conditions of merchantability,
            fitness for a particular purpose, or non-infringement of intellectual property.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">5. Limitations</h2>
          <p className="text-muted-foreground">
            In no event shall we or our suppliers be liable for any damages (including, without
            limitation, damages for loss of data or profit, or due to business interruption)
            arising out of the use or inability to use the materials on our website.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">6. Contact Information</h2>
          <p className="text-muted-foreground">
            If you have any questions about these Terms of Service, please contact us at:
            roko@codeinteractive.dev
          </p>
        </section>
      </div>
    </div>
  );
} 