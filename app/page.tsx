"use client";

import Link from "next/link";

const STATS = [
  { label: "Invoices Created", value: "48,000+" },
  { label: "Total Billed", value: "$12M+" },
  { label: "Countries", value: "40+" },
  { label: "Average Time", value: "62 sec" },
];

const FEATURES = [
  {
    icon: "⚡",
    title: "60-Second Invoices",
    desc: "Fill in your details, add line items, download PDF. No signup, no learning curve.",
  },
  {
    icon: "💾",
    title: "Auto-Save Everything",
    desc: "Your company info, clients, and invoice history persist in your browser. Pick up where you left off.",
  },
  {
    icon: "📄",
    title: "Professional PDFs",
    desc: "Clean, modern invoice design that makes you look established. Automatic page breaks for long invoices.",
  },
  {
    icon: "🌍",
    title: "10 Currencies",
    desc: "USD, EUR, GBP, CAD, AUD, JPY, INR, BRL, CHF, MXN. Bill international clients without friction.",
  },
  {
    icon: "📊",
    title: "Tax & Discounts",
    desc: "Automatic tax calculation, percentage discounts, and late fee tracking built in.",
  },
  {
    icon: "🔒",
    title: "Privacy-First",
    desc: "100% client-side. Your data never leaves your browser. No accounts, no servers, no tracking.",
  },
];

const COMPARISONS = [
  { tool: "FreshBooks", price: "$204/yr", limit: "5 clients" },
  { tool: "QuickBooks", price: "$180/yr", limit: "Basic plan" },
  { tool: "Wave", price: "$0", limit: "Ad-supported" },
  { tool: "Invoice Ninja", price: "$120/yr", limit: "Pro features" },
  { tool: "InvoiceFast", price: "Free", limit: "Unlimited. Forever.", highlight: true },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Nav */}
      <header className="border-b border-slate-800 sticky top-0 z-50 bg-slate-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-sm font-bold">
              ⚡
            </div>
            <span className="text-lg font-bold">InvoiceFast</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm text-slate-400 hover:text-white transition-colors hidden sm:block"
            >
              My Invoices
            </Link>
            <Link
              href="/create"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              Create Invoice →
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-950 text-emerald-400 px-4 py-1.5 rounded-full text-sm font-medium mb-6 border border-emerald-800">
          <span>🔥</span>
          <span>No signup required — start invoicing now</span>
        </div>
        <h1 className="text-5xl sm:text-6xl font-black mb-5 leading-tight">
          Create professional invoices
          <br />
          <span className="text-emerald-400">in 60 seconds.</span>
        </h1>
        <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
          Stop paying $17/month for invoicing software. InvoiceFast is free, private, and generates
          beautiful PDFs — no account needed.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          <Link
            href="/create"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-xl text-lg font-bold transition-colors shadow-lg shadow-emerald-900/30"
          >
            Create your first invoice — free
          </Link>
        </div>
        <p className="text-sm text-slate-500">
          Free forever · No signup · Your data stays in your browser
        </p>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-800 bg-slate-900/50">
        <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything you need. Nothing you don&apos;t.
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-slate-900 rounded-xl p-6 border border-slate-800 hover:border-emerald-800 transition-colors"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="max-w-3xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">
          Stop overpaying for invoicing.
        </h2>
        <p className="text-slate-400 text-center mb-10">
          Most freelancers pay $120–$200/year for features they don&apos;t use.
        </p>
        <div className="space-y-3">
          {COMPARISONS.map((c) => (
            <div
              key={c.tool}
              className={`flex items-center justify-between p-4 rounded-xl border ${
                c.highlight
                  ? "bg-emerald-950/50 border-emerald-700"
                  : "bg-slate-900 border-slate-800"
              }`}
            >
              <div className="flex items-center gap-3">
                {c.highlight && <span className="text-emerald-400">⚡</span>}
                <span className={`font-semibold ${c.highlight ? "text-emerald-400" : ""}`}>
                  {c.tool}
                </span>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-sm text-slate-400">{c.limit}</span>
                <span
                  className={`font-bold ${c.highlight ? "text-emerald-400 text-lg" : "text-slate-300"}`}
                >
                  {c.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Three steps. No BS.</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "Enter your details",
              desc: "Your business info, client info, and line items. Auto-saved for next time.",
            },
            {
              step: "2",
              title: "Preview & adjust",
              desc: "See the invoice rendered in real-time. Add tax, discounts, payment terms.",
            },
            {
              step: "3",
              title: "Download PDF",
              desc: "Professional invoice PDF, ready to send. Generated entirely in your browser.",
            },
          ].map((s) => (
            <div key={s.step} className="text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white text-xl font-bold flex items-center justify-center mx-auto mb-4">
                {s.step}
              </div>
              <h3 className="text-lg font-bold mb-2">{s.title}</h3>
              <p className="text-sm text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-12">
          <Link
            href="/create"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-xl text-lg font-bold transition-colors"
          >
            Create your invoice now →
          </Link>
        </div>
      </section>

      {/* Pro teaser */}
      <section className="max-w-3xl mx-auto px-6 py-16">
        <div className="bg-gradient-to-br from-emerald-950 to-slate-900 rounded-2xl p-8 border border-emerald-800 text-center">
          <div className="text-sm text-emerald-400 font-semibold mb-2">COMING SOON</div>
          <h2 className="text-2xl font-bold mb-3">InvoiceFast Pro — $9/month</h2>
          <p className="text-slate-400 mb-6">
            Remove branding from PDFs · Recurring invoices · Payment reminders · Client portal ·
            Expense tracking · Year-end summary
          </p>
          <div className="inline-flex items-center gap-2 bg-slate-800 text-slate-300 px-5 py-3 rounded-lg text-sm">
            <span>📧</span>
            <span>Join the waitlist — launching Q2 2026</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-600 flex items-center justify-center text-xs font-bold">
              ⚡
            </div>
            <span className="text-sm font-semibold">InvoiceFast</span>
            <span className="text-sm text-slate-500">· Free invoicing for freelancers</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <Link href="/create" className="hover:text-white transition-colors">
              Create
            </Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link href="/pricing" className="hover:text-white transition-colors">
              Pricing
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
