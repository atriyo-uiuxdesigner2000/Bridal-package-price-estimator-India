import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';

const SUPPORT_EMAIL = 'hello@saajquote.com';

interface LegalPageProps {
  page: 'about' | 'privacy' | 'disclaimer' | 'contact';
  onNavigate: (path: string) => void;
}

export function LegalPage({ page, onNavigate }: LegalPageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="text-xs font-medium text-[#6E2235] hover:underline underline-offset-4"
        >
          ← Back to SaajQuote Estimator
        </a>
      </div>

      {page === 'about' && (
        <article className="rounded-lg border border-[#E8E4DE] bg-white p-6 sm:p-10">
          <h1 className="font-editorial text-3xl font-semibold text-[#1C1C1C]">
            About &amp; Estimation Methodology
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5E5A55]">
            SaajQuote is built to replace opaque "DM for price" threads with calm, transparent Indian bridal and salon budgeting.
          </p>

          <div className="mt-8 space-y-6 border-t border-[#E8E4DE] pt-6 text-sm leading-relaxed text-[#1C1C1C]">
            <section>
              <h2 className="font-editorial text-xl font-semibold">
                1. City-Tier Pricing Multipliers
              </h2>
              <p className="mt-2 text-[#5E5A55]">
                Public benchmarks group Indian wedding markets into Tier-1 Metros (Mumbai, Delhi NCR, Bengaluru), Tier-1.5 Cultural Hubs (Kolkata, Pune, Jaipur, Hyderabad, Chennai, Ahmedabad), and Tier-2 Cities (Lucknow, Chandigarh, Siliguri), reflecting real studio overhead, product kit imports, and travel logistics.
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-semibold">
                2. Smart Bulk Guest Discount Floor
              </h2>
              <p className="mt-2 text-[#5E5A55]">
                Family and sider bookings of 10 or more guests automatically unlock a 15% group reduction while enforcing a strict per-guest minimum floor (default ₹2,000/guest). This keeps quotes realistic without compromising brush hygiene or skin-prep standards.
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-semibold">
                3. Ready-by Time &amp; Artist Team Sizing
              </h2>
              <p className="mt-2 text-[#5E5A55]">
                Our scheduling formula allocates 2.5 to 3 hours for the lead bride and ~45 minutes per guest (plus draping and floral hair add-ons), automatically computing how many assistant artists are needed in parallel so everyone is ready before the target lagna or reception window.
              </p>
            </section>
          </div>
        </article>
      )}

      {page === 'privacy' && (
        <article className="rounded-lg border border-[#E8E4DE] bg-white p-6 sm:p-10">
          <h1 className="font-editorial text-3xl font-semibold text-[#1C1C1C]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#5E5A55]">Last updated: December 2026</p>

          <div className="mt-6 space-y-5 border-t border-[#E8E4DE] pt-6 text-sm leading-relaxed text-[#5E5A55]">
            <p>
              SaajQuote is designed with privacy-first local persistence. All estimator selections, studio rate cards, and sample booking folders are stored locally inside your browser&apos;s <span className="font-mono text-xs text-[#1C1C1C]">localStorage</span> so your progress persists across refreshes without forcing account registration or phone verification.
            </p>
            <p>
              When you choose &ldquo;Request This Date on WhatsApp&rdquo;, your browser opens a standard WhatsApp <span className="font-mono text-xs text-[#1C1C1C]">wa.me</span> link pre-filled with your selected package details. SaajQuote does not intercept or store your WhatsApp messages.
            </p>
            <p>
              Public calculator pages may display standard AdSense-compliant reserved ad slots; branded Studio pages (<span className="font-mono text-xs text-[#1C1C1C]">/studio/*</span>) and the MUA Dashboard (<span className="font-mono text-xs text-[#1C1C1C]">/dashboard</span>) remain strictly ad-free.
            </p>
          </div>
        </article>
      )}

      {page === 'disclaimer' && (
        <article className="rounded-lg border border-[#E8E4DE] bg-white p-6 sm:p-10">
          <h1 className="font-editorial text-3xl font-semibold text-[#1C1C1C]">
            Pricing &amp; Availability Disclaimer
          </h1>
          <div className="mt-6 space-y-5 border-t border-[#E8E4DE] pt-6 text-sm leading-relaxed text-[#5E5A55]">
            <p>
              Public estimates displayed on SaajQuote city benchmarks and package guides represent indicative market averages compiled across independent makeup artists and boutique salons in India.
            </p>
            <p>
              Final pricing, auspicious date availability, advance deposit terms, outstation travel reimbursements, and 18% GST applicability are confirmed solely by the individual makeup studio or artist you book with.
            </p>
            <p>
              When viewing a studio&apos;s branded rate page (for example, <span className="font-mono text-xs text-[#1C1C1C]">/studio/glam-by-riya</span>), figures reflect the rate card configured by that studio owner, subject to final slot confirmation.
            </p>
          </div>
        </article>
      )}

      {page === 'contact' && (
        <article className="rounded-lg border border-[#E8E4DE] bg-white p-6 sm:p-10">
          <h1 className="font-editorial text-3xl font-semibold text-[#1C1C1C]">
            Contact SaajQuote
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5E5A55]">
            Reach our team directly for city rate benchmark updates, makeup studio onboarding, or support—no ticket forms or automated waitlists.
          </p>

          <div className="mt-8 rounded-lg border border-[#E8E4DE] bg-[#FAF8F5] p-6">
            <p className="text-xs font-medium text-[#5E5A55]">Direct Editorial &amp; Studio Desk</p>
            <p className="mt-2 font-mono text-lg font-semibold text-[#1C1C1C]">
              {SUPPORT_EMAIL}
            </p>
            <p className="mt-2 text-xs text-[#5E5A55]">
              Typical response within 1 business day · Monday to Saturday, 10:00 AM – 6:30 PM IST
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#E8E4DE] bg-white px-4 py-2 text-sm font-medium text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#1F6F6B]" />
                    <span>Copied ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#5E5A55]" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('SaajQuote Studio / Rate Enquiry')}`}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#6E2235] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#581A2A]"
              >
                <Mail className="h-4 w-4" />
                <span>Send Email</span>
              </a>
            </div>
          </div>
        </article>
      )}
    </main>
  );
}
