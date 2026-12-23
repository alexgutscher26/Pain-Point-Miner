import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { GridSection, iconTile } from "@/components/landing/primitives";
import { constructMetadata, siteConfig } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "Privacy Policy",
  description:
    "Our Privacy Policy describes how we collect, use, and protect your personal information when you use ThreddIQ.",
  path: "/privacy",
});

export default function PrivacyPage() {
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
                <ShieldCheck className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Legal &amp; trust
              </span>
            </div>
            <h1 className="font-display mt-3 text-4xl leading-[1.15] font-medium text-neutral-900 sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-3 font-mono text-xs text-neutral-500">
              Last updated: {lastUpdated}
            </p>
          </div>

          <article className="mx-auto max-w-3xl px-5 py-10 sm:px-10 sm:py-14">
            <div className="space-y-9 text-[15px] leading-relaxed text-neutral-600">
              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  1. Introduction
                </h2>
                <p>
                  Welcome to ThreddIQ. We respect your privacy and are committed
                  to protecting your personal data. This Privacy Policy explains
                  how we collect, use, and safeguard your information when you
                  visit our website and use our services.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  2. Information We Collect
                </h2>
                <p>
                  We collect information that you provide directly to us when
                  you create an account, purchase a plan, or communicate with
                  us. This may include:
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-neutral-500">
                  <li>
                    Contact information (such as name and email address,
                    including your email when you subscribe to our newsletter)
                  </li>
                  <li>
                    Payment and billing information (processed securely through
                    Stripe)
                  </li>
                  <li>User profile information and preferences</li>
                  <li>
                    Log and usage data when you interact with our services
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  3. How We Use Your Information
                </h2>
                <p>We use the information we collect to:</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-neutral-500">
                  <li>Provide, maintain, and improve our services</li>
                  <li>Process transactions and send related information</li>
                  <li>
                    Send technical notices, updates, and administrative messages
                  </li>
                  <li>
                    Send the weekly digest and product updates you ask for (you
                    can unsubscribe at any time with the link in each email or
                    by contacting us)
                  </li>
                  <li>Respond to your comments and questions</li>
                  <li>
                    Monitor and analyze trends, usage, and activities in
                    connection with our services
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  4. Data Security
                </h2>
                <p>
                  We implement industry-standard security measures to protect
                  your personal information. However, no method of transmission
                  over the Internet or electronic storage is 100% secure, and we
                  cannot guarantee its absolute security.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  5. Third-Party Services
                </h2>
                <p>
                  We use third-party services like Stripe for payment
                  processing, Loops for email delivery, Vercel for hosting and
                  analytics, and optional error monitoring providers. These
                  third parties have their own privacy policies governing how
                  they use your data. We do not sell your personal data to third
                  parties.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  6. Your Data Rights
                </h2>
                <p>
                  Depending on your location, you may have rights to access,
                  correct, or delete your personal data. You can manage most of
                  your data through your account settings or by contacting us
                  directly.
                </p>
              </section>

              <section>
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  7. Cookies
                </h2>
                <p>
                  We use cookies to improve your experience on our site,
                  remember your preferences, and understand how you use our
                  service. We also set a first-party attribution cookie (
                  <code>threddiq_attribution</code>, 90 days) that remembers UTM
                  campaign parameters and the external referring URL from your
                  first visit. If you create an account, we store those values,
                  the landing page path, and your optional onboarding answer to
                  &quot;How did you hear about ThreddIQ?&quot; on your user
                  record to understand which channels bring people to ThreddIQ.
                  This cookie is not used for third-party advertising and is not
                  sold or shared with advertisers. You can control or clear
                  cookies through your browser settings.
                </p>
              </section>

              <section className="border-t border-neutral-200 pt-8">
                <h2 className="font-display mb-3 text-xl font-medium text-neutral-900">
                  8. Contact Us
                </h2>
                <p>
                  If you have any questions about this Privacy Policy, please
                  contact us at{" "}
                  <a
                    href={`mailto:${siteConfig.supportEmail}`}
                    className={cn(
                      "font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-[#c2410c]",
                    )}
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
