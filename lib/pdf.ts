import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { InvoiceData, CURRENCIES } from "./types";

export function generateInvoicePDF(invoice: InvoiceData, branded: boolean = true): jsPDF {
  const doc = new jsPDF();
  const currency = CURRENCIES[invoice.currency] || CURRENCIES.USD;
  const fmt = (n: number) => `${currency.symbol}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;

  // Header
  doc.setFontSize(28);
  doc.setTextColor(30, 30, 30);
  doc.text("INVOICE", margin, 30);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(invoice.invoiceNumber, margin, 38);

  // Status badge
  const statusColors: Record<string, [number, number, number]> = {
    draft: [156, 163, 175],
    sent: [59, 130, 246],
    paid: [34, 197, 94],
    overdue: [239, 68, 68],
  };
  const sc = statusColors[invoice.status] || statusColors.draft;
  doc.setFillColor(sc[0], sc[1], sc[2]);
  const statusText = invoice.status.toUpperCase();
  const statusWidth = doc.getTextWidth(statusText) + 8;
  doc.roundedRect(pageWidth - margin - statusWidth, 22, statusWidth, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(statusText, pageWidth - margin - statusWidth + 4, 29);

  // From / To
  let y = 55;
  doc.setFontSize(8);
  doc.setTextColor(140, 140, 140);
  doc.text("FROM", margin, y);
  doc.text("BILL TO", pageWidth / 2 + 10, y);

  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(30, 30, 30);
  doc.text(invoice.from.name || "Your Business", margin, y);
  doc.text(invoice.to.company || invoice.to.name || "Client", pageWidth / 2 + 10, y);

  y += 5;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);

  const fromLines = [
    invoice.from.email,
    invoice.from.phone,
    invoice.from.address,
    invoice.from.website,
  ].filter(Boolean);
  fromLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 4.5;
  });

  let yRight = 66;
  const toLines = [
    invoice.to.name,
    invoice.to.email,
    invoice.to.address,
  ].filter(Boolean);
  toLines.forEach((line) => {
    doc.text(line, pageWidth / 2 + 10, yRight);
    yRight += 4.5;
  });

  // Dates
  y = Math.max(y, yRight) + 8;
  doc.setFillColor(248, 249, 250);
  doc.rect(margin, y - 4, pageWidth - margin * 2, 14, "F");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text("Issue Date", margin + 4, y + 2);
  doc.text("Due Date", margin + 60, y + 2);
  doc.text("Payment Terms", margin + 120, y + 2);
  doc.setTextColor(30, 30, 30);
  doc.text(invoice.issueDate, margin + 4, y + 7);
  doc.text(invoice.dueDate, margin + 60, y + 7);
  doc.text(invoice.paymentTerms, margin + 120, y + 7);

  // Line Items Table
  y += 20;
  autoTable(doc, {
    startY: y,
    head: [["#", "Description", "Qty", "Rate", "Amount"]],
    body: invoice.items.map((item, i) => [
      String(i + 1),
      item.description,
      String(item.quantity),
      fmt(item.rate),
      fmt(item.amount),
    ]),
    theme: "plain",
    headStyles: {
      fillColor: [30, 30, 30],
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: "bold",
      cellPadding: 4,
    },
    bodyStyles: {
      fontSize: 9,
      cellPadding: 4,
      textColor: [60, 60, 60],
    },
    alternateRowStyles: {
      fillColor: [250, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 12, halign: "center" },
      1: { cellWidth: "auto" },
      2: { cellWidth: 20, halign: "center" },
      3: { cellWidth: 30, halign: "right" },
      4: { cellWidth: 35, halign: "right" },
    },
    margin: { left: margin, right: margin },
  });

  // Totals
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY = (doc as any).lastAutoTable?.finalY || y + 40;
  let totY = finalY + 8;
  const totX = pageWidth - margin - 70;

  const drawTotalLine = (label: string, value: string, bold = false) => {
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(label, totX, totY);
    doc.setTextColor(30, 30, 30);
    if (bold) {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
    }
    doc.text(value, pageWidth - margin, totY, { align: "right" });
    if (bold) doc.setFont("helvetica", "normal");
    totY += 6;
  };

  drawTotalLine("Subtotal", fmt(invoice.subtotal));
  if (invoice.discountPercent > 0) {
    drawTotalLine(`Discount (${invoice.discountPercent}%)`, `-${fmt(invoice.discount)}`);
  }
  if (invoice.taxRate > 0) {
    drawTotalLine(`Tax (${invoice.taxRate}%)`, fmt(invoice.tax));
  }
  totY += 2;
  doc.setDrawColor(200, 200, 200);
  doc.line(totX, totY - 4, pageWidth - margin, totY - 4);
  drawTotalLine("TOTAL DUE", fmt(invoice.total), true);

  if (invoice.lateFeePercent > 0) {
    totY += 2;
    doc.setFontSize(7);
    doc.setTextColor(200, 100, 100);
    doc.text(
      `Late fee: ${invoice.lateFeePercent}% per month on overdue balance`,
      totX,
      totY
    );
  }

  // Notes
  if (invoice.notes) {
    totY += 12;
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text("NOTES", margin, totY);
    totY += 5;
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    const noteLines = doc.splitTextToSize(invoice.notes, pageWidth - margin * 2);
    doc.text(noteLines, margin, totY);
  }

  // Branded footer
  if (branded) {
    const footerY = doc.internal.pageSize.getHeight() - 12;
    doc.setFontSize(7);
    doc.setTextColor(180, 180, 180);
    doc.text(
      "Created with InvoiceFast — invoicefast.app — Free invoicing for freelancers",
      pageWidth / 2,
      footerY,
      { align: "center" }
    );
  }

  return doc;
}
