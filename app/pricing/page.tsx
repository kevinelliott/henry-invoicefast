"use client";

import Link from "next/link";

const FREE_FEATURES = [
  "Unlimited invoices",
  "Professional PDF generation",
  "10 currencies supported",
  "Auto-save company info",
  "Client address book",
  "Tax & discount calculations",
  "Late fee tracking",
  "Invoice history dashboard",
  "Status tracking (draft/sent/paid)",
  "100% private — no accounts",
];

const PRO_FEATURES = [
  "Everything in Free, plus:",
  "Remove InvoiceFast branding from PDFs",
  "Recurring invoices (weekly/monthly)",
  "Automatic payment reminders",
  "Client portal with pay button",
  "Expense tracking & profit reports",
  "Year-end summary (1099 ready)",
  "Custom invoice templates",
  "Logo on invoices",
  "Priority support",
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Nav */}
      <header className="border-b border-slate-800 sticky top-0 z-50 bg-slate-950/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-sm font-bold">
              ⚡
            </div>
            <span className="text-lg font-bold">InvoiceFast</span>
          </Link>
          <Link
            href="/create"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Create Invoice →
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">Simple pricing. Generous free tier.</h1>
          <p className="text-xl text-slate-400">
            Most freelancers never need to upgrade. We mean it.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Free */}
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">
            <div className="text-sm text-slate-400 font-medium mb-2">FREE</div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-4xl font-bold">$0</span>
              <span className="text-slate-400">/forever</span>
            </div>
            <p className="text-sm text-slate-400 mb-6">
              Everything you need to send professional invoices.
            </p>
            <Link
              href="/create"
              className="block w-full text-center bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold transition-colors border border-slate-700 mb-8"
            >
              Start free →
            </Link>
            <ul className="space-y-3">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <span className="text-emerald-400 mt-0.5">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pro */}
          <div className="bg-gradient-to-br from-emerald-950 to-slate-900 rounded-2xl p-8 border border-emerald-700 relative">
            <div className="absolute -top-3 right-6 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full">
              COMING SOON
            </div>
            <div className="text-sm text-emerald-400 font-medium mb-2">PRO</div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-4xl font-bold">$9</span>
              <span className="text-slate-400">/month</span>
            </div>
            <p className="text-sm text-slate-400 mb-6">
              For freelancers who want automation and polish.
            </p>
            <div className="block w-full text-center bg-emerald-600/30 text-emerald-300 py-3 rounded-xl font-semibold border border-emerald-700 mb-8 cursor-not-allowed">
              Join waitlist
            </div>
            <ul className="space-y-3">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <span className="text-emerald-400 mt-0.5">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-4 max-w-2xl mx-auto">
            {[
              {
                q: "Is it really free?",
                a: "Yes. Unlimited invoices, unlimited clients, forever. We make money from the Pro tier — the free tier is complete and will stay free.",
              },
              {
                q: "Where is my data stored?",
                a: "In your browser's localStorage. Your data never touches our servers. We can't see your invoices, clients, or any business information. Period.",
              },
              {
                q: "Can I remove the InvoiceFast branding?",
                a: "The free tier includes a small 'Created with InvoiceFast' footer on PDFs. The Pro tier removes it. We think it's a fair trade for a free product.",
              },
              {
                q: "What if I clear my browser data?",
                a: "Your invoices are stored in localStorage. If you clear browser data, they're gone. The Pro tier will include cloud backup. For now, download PDFs of important invoices.",
              },
              {
                q: "Can I use this for my business?",
                a: "Absolutely. InvoiceFast generates standard invoices suitable for any freelance or small business use. We're not accountants — consult one for tax advice.",
              },
            ].map((faq) => (
              <div key={faq.q} className="bg-slate-900 rounded-xl p-5 border border-slate-800">
                <h3 className="font-bold mb-2">{faq.q}</h3>
                <p className="text-sm text-slate-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
