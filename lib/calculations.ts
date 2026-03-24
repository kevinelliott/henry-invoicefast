import { LineItem, InvoiceData } from "./types";

export function calculateLineItem(item: Partial<LineItem>): number {
  return (item.quantity || 0) * (item.rate || 0);
}

export function calculateInvoiceTotals(
  items: LineItem[],
  taxRate: number,
  discountPercent: number
): { subtotal: number; tax: number; discount: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discount = subtotal * (discountPercent / 100);
  const afterDiscount = subtotal - discount;
  const tax = afterDiscount * (taxRate / 100);
  const total = afterDiscount + tax;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    tax: Math.round(tax * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
}

export function getDaysUntilDue(dueDate: string): number {
  const due = new Date(dueDate);
  const now = new Date();
  const diffMs = due.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function isOverdue(invoice: InvoiceData): boolean {
  if (invoice.status === "paid") return false;
  return getDaysUntilDue(invoice.dueDate) < 0;
}

export function calculateLateFee(invoice: InvoiceData): number {
  if (!isOverdue(invoice) || invoice.lateFeePercent <= 0) return 0;
  const daysOverdue = Math.abs(getDaysUntilDue(invoice.dueDate));
  const monthsOverdue = daysOverdue / 30;
  return Math.round(invoice.total * (invoice.lateFeePercent / 100) * monthsOverdue * 100) / 100;
}

export function formatDueDate(paymentTerms: string, issueDate: string): string {
  const date = new Date(issueDate);
  const daysMap: Record<string, number> = {
    "Due on Receipt": 0,
    "Net 7": 7,
    "Net 15": 15,
    "Net 30": 30,
    "Net 45": 45,
    "Net 60": 60,
    "Net 90": 90,
  };
  const days = daysMap[paymentTerms];
  if (days !== undefined) {
    date.setDate(date.getDate() + days);
  } else {
    date.setDate(date.getDate() + 30);
  }
  return date.toISOString().split("T")[0];
}
