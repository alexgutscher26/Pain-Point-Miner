import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Scale } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { GridSection, iconTile } from "@/components/landing/primitives";
import { constructMetadata, siteConfig } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "Terms and Conditions",
  description:
    "By using ThreddIQ, you agree to these Terms and Conditions. Please review them carefully.",
  path: "/terms",
});

export default function TermsPage() {
  const lastUpdated = "December 23, 2026";

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />
      <main className="flex w-full flex-col">
        <GridSection>
          <div className="border-b border-[#e5e5e5] px-5 pt-12 pb-10 sm:px-10 sm:pt-16">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <ArrowLeft className="size-3.5" />
              Back to home
            </Link>
            <div className="mt-6 flex items-center gap-2">
              <span className={cn(iconTile, "bg-green-400 text-green-900")}>
                <Scale className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Legal &amp; trust
              </span>
            </div>
            <h1 className="font-display mt-3 text-4xl leading-[1.15] font-medium text-neutral-900 sm:text-5xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-3 font-mono text-xs text-neutral-500">
              Last updated: {lastUpdated}
            </p>
          </div>

          <article className="mx-auto max-w-3xl px-5 py-10 sm:px-10 sm:py-14">
            <div className="space-y-9 text-[15px] leading-relaxed text-neutral-600">
              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  1. Agreement to Terms
                </h2>
                <p>
                  By accessing or using ThreddIQ, you agree to be bound by these
                  Terms and Conditions. If you disagree with any part of these
                  terms, you may not access the service.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  2. Use of Service
                </h2>
                <p>
                  You must be at least 18 years old to use ThreddIQ. You agree
                  to use the service only for lawful purposes and in accordance
                  with these Terms. Unauthorized use of our service may result
                  in termination of your account.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  3. User Accounts
                </h2>
                <p>
                  When you create an account, you must provide accurate and
                  complete information. You are responsible for maintaining the
                  confidentiality of your account credentials and for all
                  activities that occur under your account. Please notify us
                  immediately of any security breaches.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  4. Fees, Payments, and Billing
                </h2>
                <p>
                  ThreddIQ offers a free starter tier and paid Lifetime Deals.
                  Paid Lifetime Deals are one-time payments processed securely
                  by Stripe. Fees are non-refundable except under the 14-day
                  money-back guarantee or where required by law. We reserve the
                  right to change our fees for future purchases upon notice.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  5. Intellectual Property
                </h2>
                <p>
                  The service and its original content, features, and
                  functionality are and will remain the exclusive property of
                  ThreddIQ. Our trademarks and trade dress may not be used
                  without our prior written consent.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  6. Data and Privacy
                </h2>
                <p>
                  Your use of ThreddIQ is also governed by our Privacy Policy.
                  By using the service, you consent to the terms of our Privacy
                  Policy.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  7. Termination
                </h2>
                <p>
                  We may terminate or suspend your account and access to the
                  service immediately, without prior notice, for conduct that we
                  believe violates these Terms or is harmful to other users of
                  the service, us, or third parties, or for any other reason in
                  our sole discretion.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  8. Limitation of Liability
                </h2>
                <p>
                  In no event shall ThreddIQ, its directors, employees, or
                  partners, be liable for any indirect, incidental, special,
                  consequential, or punitive damages, including without
                  limitation, loss of profits, data, use, goodwill, or other
                  intangible losses.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  9. Governing Law
                </h2>
                <p>
                  These Terms shall be governed and construed in accordance with
                  the laws of the United States, without regard to its conflict
                  of law provisions.
                </p>
              </section>

              <section className="border-t border-neutral-200 pt-8">
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  10. Contact Us
                </h2>
                <p>
                  If you have any questions about these Terms, please contact us
                  at{" "}
                  <a
                    href={`mailto:${siteConfig.supportEmail}`}
                    className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-[#c2410c]"
                  >
                    {siteConfig.supportEmail}
                  </a>
                  .
                </p>
              </section>
            </div>
          </article>
        </GridSection>
      </main>
      <Footer />
    </div>
  );
}
