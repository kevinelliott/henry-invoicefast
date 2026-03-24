export interface CompanyInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  logo?: string; // base64
}

export interface ClientInfo {
  name: string;
  email: string;
  company: string;
  address: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  from: CompanyInfo;
  to: ClientInfo;
  items: LineItem[];
  notes: string;
  taxRate: number;
  discountPercent: number;
  lateFeePercent: number;
  paymentTerms: string;
  status: "draft" | "sent" | "paid" | "overdue";
  createdAt: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
}

export const CURRENCIES: Record<string, { symbol: string; name: string }> = {
  USD: { symbol: "$", name: "US Dollar" },
  EUR: { symbol: "€", name: "Euro" },
  GBP: { symbol: "£", name: "British Pound" },
  CAD: { symbol: "CA$", name: "Canadian Dollar" },
  AUD: { symbol: "A$", name: "Australian Dollar" },
  JPY: { symbol: "¥", name: "Japanese Yen" },
  INR: { symbol: "₹", name: "Indian Rupee" },
  BRL: { symbol: "R$", name: "Brazilian Real" },
  CHF: { symbol: "CHF", name: "Swiss Franc" },
  MXN: { symbol: "MX$", name: "Mexican Peso" },
};

export const PAYMENT_TERMS = [
  "Due on Receipt",
  "Net 7",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
  "Net 90",
  "Custom",
];
