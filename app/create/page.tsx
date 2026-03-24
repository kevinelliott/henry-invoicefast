"use client";

import { useState, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import Link from "next/link";
import {
  InvoiceData,
  LineItem,
  CompanyInfo,
  ClientInfo,
  CURRENCIES,
  PAYMENT_TERMS,
} from "@/lib/types";
import {
  saveCompanyInfo,
  loadCompanyInfo,
  saveInvoice,
  loadClients,
  saveClient,
  getNextInvoiceNumber,
} from "@/lib/storage";
import { calculateInvoiceTotals, formatDueDate } from "@/lib/calculations";
import { generateInvoicePDF } from "@/lib/pdf";

const today = () => new Date().toISOString().split("T")[0];

function emptyItem(): LineItem {
  return { id: uuidv4(), description: "", quantity: 1, rate: 0, amount: 0 };
}

function defaultFrom(): CompanyInfo {
  return { name: "", email: "", phone: "", address: "", website: "" };
}

function defaultTo(): ClientInfo {
  return { name: "", email: "", company: "", address: "" };
}

export default function CreateInvoicePage() {
  const [mounted, setMounted] = useState(false);
  const [from, setFrom] = useState<CompanyInfo>(defaultFrom());
  const [to, setTo] = useState<ClientInfo>(defaultTo());
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);
  const [invoiceNumber, setInvoiceNumber] = useState("INV-001");
  const [issueDate, setIssueDate] = useState(today());
  const [paymentTerms, setPaymentTerms] = useState("Net 30");
  const [dueDate, setDueDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [taxRate, setTaxRate] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [lateFeePercent, setLateFeePercent] = useState(0);
  const [notes, setNotes] = useState("Thank you for your business!");
  const [savedClients, setSavedClients] = useState<ClientInfo[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = loadCompanyInfo();
    if (saved) setFrom(saved);
    setInvoiceNumber(getNextInvoiceNumber());
    setSavedClients(loadClients());
  }, []);

  useEffect(() => {
    if (mounted) {
      setDueDate(formatDueDate(paymentTerms, issueDate));
    }
  }, [paymentTerms, issueDate, mounted]);

  const totals = calculateInvoiceTotals(items, taxRate, discountPercent);
  const currSymbol = CURRENCIES[currency]?.symbol || "$";

  const updateItem = useCallback(
    (id: string, field: keyof LineItem, value: string | number) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const updated = { ...item, [field]: value };
          if (field === "quantity" || field === "rate") {
            updated.amount = Number(updated.quantity) * Number(updated.rate);
          }
          return updated;
        })
      );
    },
    []
  );

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);
  const removeItem = (id: string) =>
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((i) => i.id !== id)));

  const buildInvoice = (): InvoiceData => ({
    id: uuidv4(),
    invoiceNumber,
    issueDate,
    dueDate,
    currency,
    from,
    to,
    items,
    notes,
    taxRate,
    discountPercent,
    lateFeePercent,
    paymentTerms,
    status: "draft",
    createdAt: new Date().toISOString(),
    ...totals,
  });

  const handleDownload = () => {
    const invoice = buildInvoice();
    saveCompanyInfo(from);
    saveClient(to);
    saveInvoice(invoice);
    setSavedClients(loadClients());

    const doc = generateInvoicePDF(invoice);
    doc.save(`${invoiceNumber}.pdf`);

    // Auto-increment for next invoice
    setInvoiceNumber(getNextInvoiceNumber());
    // Reset client + items for next invoice
    setTo(defaultTo());
    setItems([emptyItem()]);
    setNotes("Thank you for your business!");
  };

  const handlePreview = () => {
    const invoice = buildInvoice();
    const doc = generateInvoicePDF(invoice);
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  const selectClient = (client: ClientInfo) => {
    setTo(client);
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
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              My Invoices
            </Link>
            <button
              onClick={handlePreview}
              className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors border border-slate-700"
            >
              Preview
            </button>
            <button
              onClick={handleDownload}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              Download PDF ↓
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Invoice details */}
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4">Invoice Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Invoice Number</label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  >
                    {Object.entries(CURRENCIES).map(([code, { name, symbol }]) => (
                      <option key={code} value={code}>
                        {symbol} — {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Payment Terms</label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  >
                    {PAYMENT_TERMS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* From */}
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">From (Your Business)</h2>
                {from.name && (
                  <span className="text-xs text-emerald-400 bg-emerald-950 px-2 py-1 rounded">
                    Auto-saved
                  </span>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Business Name</label>
                  <input
                    type="text"
                    placeholder="Acme Design Co."
                    value={from.name}
                    onChange={(e) => setFrom({ ...from, name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="hello@acme.com"
                    value={from.email}
                    onChange={(e) => setFrom({ ...from, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Phone</label>
                  <input
                    type="tel"
                    placeholder="(555) 123-4567"
                    value={from.phone}
                    onChange={(e) => setFrom({ ...from, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Website</label>
                  <input
                    type="url"
                    placeholder="https://acme.com"
                    value={from.website}
                    onChange={(e) => setFrom({ ...from, website: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400 block mb-1">Address</label>
                  <input
                    type="text"
                    placeholder="123 Main St, Suite 100, San Francisco, CA 94105"
                    value={from.address}
                    onChange={(e) => setFrom({ ...from, address: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* To */}
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Bill To (Client)</h2>
                {savedClients.length > 0 && (
                  <div className="relative">
                    <select
                      onChange={(e) => {
                        const idx = parseInt(e.target.value);
                        if (!isNaN(idx)) selectClient(savedClients[idx]);
                      }}
                      className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-emerald-600"
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Load saved client...
                      </option>
                      {savedClients.map((c, i) => (
                        <option key={i} value={i}>
                          {c.company || c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Client Name</label>
                  <input
                    type="text"
                    placeholder="Jane Smith"
                    value={to.name}
                    onChange={(e) => setTo({ ...to, name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Company</label>
                  <input
                    type="text"
                    placeholder="Client Corp"
                    value={to.company}
                    onChange={(e) => setTo({ ...to, company: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="jane@clientcorp.com"
                    value={to.email}
                    onChange={(e) => setTo({ ...to, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Address</label>
                  <input
                    type="text"
                    placeholder="456 Oak Ave, New York, NY 10001"
                    value={to.address}
                    onChange={(e) => setTo({ ...to, address: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4">Line Items</h2>
              <div className="space-y-3">
                {/* Header */}
                <div className="grid grid-cols-12 gap-2 text-xs text-slate-400 px-1">
                  <div className="col-span-5">Description</div>
                  <div className="col-span-2">Qty</div>
                  <div className="col-span-2">Rate ({currSymbol})</div>
                  <div className="col-span-2 text-right">Amount</div>
                  <div className="col-span-1"></div>
                </div>
                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-5">
                      <input
                        type="text"
                        placeholder="Web development"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(item.id, "description", e.target.value)
                        }
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, "quantity", parseFloat(e.target.value) || 0)
                        }
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) =>
                          updateItem(item.id, "rate", parseFloat(e.target.value) || 0)
                        }
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div className="col-span-2 text-right text-sm font-mono text-emerald-400">
                      {currSymbol}
                      {item.amount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </div>
                    <div className="col-span-1 text-center">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors text-lg"
                        title="Remove item"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={addItem}
                className="mt-4 text-sm text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
              >
                <span className="text-lg">+</span> Add line item
              </button>
            </div>

            {/* Notes */}
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
              <h2 className="text-lg font-bold mb-4">Notes</h2>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Payment instructions, thank you message, etc."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600 resize-none"
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Totals */}
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 sticky top-20">
              <h2 className="text-lg font-bold mb-4">Summary</h2>

              <div className="space-y-3 mb-6">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Tax Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    Late Fee (% per month)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="25"
                    step="0.5"
                    value={lateFeePercent}
                    onChange={(e) => setLateFeePercent(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="border-t border-slate-700 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Subtotal</span>
                  <span>
                    {currSymbol}
                    {totals.subtotal.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Discount ({discountPercent}%)</span>
                    <span className="text-red-400">
                      -{currSymbol}
                      {totals.discount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                )}
                {taxRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Tax ({taxRate}%)</span>
                    <span>
                      {currSymbol}
                      {totals.tax.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                )}
                <div className="border-t border-slate-700 pt-2 flex justify-between">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-lg text-emerald-400">
                    {currSymbol}
                    {totals.total.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={handleDownload}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-bold transition-colors"
                >
                  Download PDF ↓
                </button>
                <button
                  onClick={handlePreview}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold transition-colors border border-slate-700"
                >
                  Preview Invoice
                </button>
                <button
                  onClick={() => {
                    const invoice = buildInvoice();
                    saveCompanyInfo(from);
                    saveClient(to);
                    saveInvoice(invoice);
                    setSavedClients(loadClients());
                    setShowPreview(true);
                    setTimeout(() => setShowPreview(false), 2000);
                  }}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold transition-colors border border-slate-700"
                >
                  💾 Save Draft
                </button>
              </div>

              {showPreview && (
                <div className="mt-3 text-center text-sm text-emerald-400 animate-pulse">
                  ✓ Draft saved!
                </div>
              )}

              <div className="mt-4 text-xs text-slate-500 text-center">
                All data stored locally in your browser.
                <br />
                Nothing is sent to any server.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
