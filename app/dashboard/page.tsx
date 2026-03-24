"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { InvoiceData, CURRENCIES } from "@/lib/types";
import { loadInvoices, deleteInvoice, saveInvoice } from "@/lib/storage";
import { generateInvoicePDF } from "@/lib/pdf";
import { getDaysUntilDue } from "@/lib/calculations";

export default function DashboardPage() {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    setMounted(true);
    setInvoices(loadInvoices());
  }, []);

  const handleDelete = (id: string) => {
    if (confirm("Delete this invoice?")) {
      deleteInvoice(id);
      setInvoices(loadInvoices());
    }
  };

  const handleStatusChange = (id: string, status: InvoiceData["status"]) => {
    const inv = invoices.find((i) => i.id === id);
    if (!inv) return;
    inv.status = status;
    saveInvoice(inv);
    setInvoices(loadInvoices());
  };

  const handleDownload = (invoice: InvoiceData) => {
    const doc = generateInvoicePDF(invoice);
    doc.save(`${invoice.invoiceNumber}.pdf`);
  };

  const filtered = invoices.filter((i) => filter === "all" || i.status === filter);

  const totalOutstanding = invoices
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + i.total, 0);

  const totalPaid = invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + i.total, 0);

  const statusColors: Record<string, string> = {
    draft: "bg-slate-700 text-slate-300",
    sent: "bg-blue-900 text-blue-300",
    paid: "bg-emerald-900 text-emerald-300",
    overdue: "bg-red-900 text-red-300",
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-500">Loading...</div>
      </div>
    );
  }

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
            + New Invoice
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-6">My Invoices</h1>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="text-xs text-slate-400 mb-1">Total Invoices</div>
            <div className="text-2xl font-bold">{invoices.length}</div>
          </div>
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="text-xs text-slate-400 mb-1">Outstanding</div>
            <div className="text-2xl font-bold text-amber-400">
              ${totalOutstanding.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="text-xs text-slate-400 mb-1">Paid</div>
            <div className="text-2xl font-bold text-emerald-400">
              ${totalPaid.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          {["all", "draft", "sent", "paid", "overdue"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Invoice list */}
        {filtered.length === 0 ? (
          <div className="bg-slate-900 rounded-xl p-12 border border-slate-800 text-center">
            <div className="text-4xl mb-3">📄</div>
            <p className="text-slate-400 mb-4">
              {invoices.length === 0
                ? "No invoices yet. Create your first one!"
                : "No invoices match this filter."}
            </p>
            <Link
              href="/create"
              className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              Create Invoice
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((inv) => {
              const curr = CURRENCIES[inv.currency] || CURRENCIES.USD;
              const daysLeft = getDaysUntilDue(inv.dueDate);
              const isOverdue = daysLeft < 0 && inv.status !== "paid";

              return (
                <div
                  key={inv.id}
                  className="bg-slate-900 rounded-xl p-5 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="font-bold">{inv.invoiceNumber}</div>
                        <div className="text-sm text-slate-400">
                          {inv.to.company || inv.to.name || "Unknown Client"}
                        </div>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          isOverdue ? statusColors.overdue : statusColors[inv.status]
                        }`}
                      >
                        {isOverdue ? "OVERDUE" : inv.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-bold text-lg">
                          {curr.symbol}
                          {inv.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-xs text-slate-500">
                          Due {inv.dueDate}
                          {!isOverdue && daysLeft > 0 && (
                            <span className="text-slate-400"> ({daysLeft}d)</span>
                          )}
                          {isOverdue && (
                            <span className="text-red-400">
                              {" "}
                              ({Math.abs(daysLeft)}d overdue)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={inv.status}
                          onChange={(e) =>
                            handleStatusChange(
                              inv.id,
                              e.target.value as InvoiceData["status"]
                            )
                          }
                          className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs focus:outline-none"
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="paid">Paid</option>
                          <option value="overdue">Overdue</option>
                        </select>
                        <button
                          onClick={() => handleDownload(inv)}
                          className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs transition-colors border border-slate-700"
                          title="Download PDF"
                        >
                          ↓ PDF
                        </button>
                        <button
                          onClick={() => handleDelete(inv.id)}
                          className="text-slate-500 hover:text-red-400 transition-colors text-sm"
                          title="Delete"
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
