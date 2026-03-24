import { CompanyInfo, InvoiceData, ClientInfo } from "./types";

const COMPANY_KEY = "invoicefast_company";
const INVOICES_KEY = "invoicefast_invoices";
const CLIENTS_KEY = "invoicefast_clients";

export function saveCompanyInfo(info: CompanyInfo): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(COMPANY_KEY, JSON.stringify(info));
  }
}

export function loadCompanyInfo(): CompanyInfo | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem(COMPANY_KEY);
  return data ? JSON.parse(data) : null;
}

export function saveInvoice(invoice: InvoiceData): void {
  if (typeof window === "undefined") return;
  const invoices = loadInvoices();
  const idx = invoices.findIndex((i) => i.id === invoice.id);
  if (idx >= 0) {
    invoices[idx] = invoice;
  } else {
    invoices.unshift(invoice);
  }
  localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
}

export function loadInvoices(): InvoiceData[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(INVOICES_KEY);
  return data ? JSON.parse(data) : [];
}

export function deleteInvoice(id: string): void {
  if (typeof window === "undefined") return;
  const invoices = loadInvoices().filter((i) => i.id !== id);
  localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
}

export function saveClient(client: ClientInfo): void {
  if (typeof window === "undefined") return;
  const clients = loadClients();
  const existing = clients.find(
    (c) => c.email === client.email || (c.company === client.company && c.name === client.name)
  );
  if (!existing) {
    clients.unshift(client);
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  }
}

export function loadClients(): ClientInfo[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(CLIENTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getNextInvoiceNumber(): string {
  const invoices = loadInvoices();
  if (invoices.length === 0) return "INV-001";
  const nums = invoices
    .map((i) => {
      const match = i.invoiceNumber.match(/(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !isNaN(n));
  const max = nums.length > 0 ? Math.max(...nums) : 0;
  return `INV-${String(max + 1).padStart(3, "0")}`;
}
