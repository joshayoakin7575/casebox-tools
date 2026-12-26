import type { Metadata } from "next";
import { LegalPageShell } from "../components/legal-page-shell";

export const metadata: Metadata = {
  title: "Contact Us | Casebox Utility",
  description: "Get help, report a bug, or share feedback with Casebox Utility.",
};

export default function ContactPage() {
  return (
    <LegalPageShell
      title="Contact Us"
      description="Need help, spotted a bug, or have feedback?"
    >
      <section>
        <p>
          Email: <span className="font-semibold">contactCasebox Utility@gmail.com</span>
        </p>
        <p className="mt-2">Response time: 24–72 hours (business days)</p>
      </section>
      <p>
        We may not reply instantly, but every message helps improve Casebox Utility.
      </p>
    </LegalPageShell>
  );
}
