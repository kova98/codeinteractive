export default function PrivacyPolicy() {
  return (
    <div className="container max-w-3xl py-12">
      <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>

      <div className="space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-4">1. Information We Collect</h2>
          <p className="text-muted-foreground">We collect information you provide directly to us when you:</p>
          <ul className="list-disc ml-6 mt-2 text-muted-foreground">
            <li>Create an account</li>
            <li>Use our interactive coding features</li>
            <li>Communicate with us</li>
            <li>Submit feedback</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">2. How We Use Your Information</h2>
          <p className="text-muted-foreground">We use the information we collect to:</p>
          <ul className="list-disc ml-6 mt-2 text-muted-foreground">
            <li>Provide, maintain, and improve our services</li>
            <li>Track your progress in tutorials</li>
            <li>Send you technical notices and updates</li>
            <li>Respond to your comments and questions</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">3. Data Storage and Security</h2>
          <p className="text-muted-foreground">
            We implement appropriate security measures to protect your personal information. Your data is stored
            securely and we regularly review our security practices.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">4. Contact Us</h2>
          <p className="text-muted-foreground">
            If you have any questions about this Privacy Policy, please contact us at: roko@codeinteractive.dev
          </p>
        </section>
      </div>
    </div>
  );
}
