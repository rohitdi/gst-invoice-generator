import { jsPDF } from "jspdf";
import { CalculatedInvoice, INDIAN_STATES } from "./gst";

export function buildInvoicePdf(inv: CalculatedInvoice): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  let y = 44;

  doc.setFontSize(16);
  doc.text("TAX INVOICE", 40, y);
  doc.setFontSize(10);
  doc.text(`Invoice #: ${inv.invoiceNumber}`, 400, y - 4);
  doc.text(`Date: ${inv.date}`, 400, y + 12);

  y += 30;
  doc.setFontSize(11);
  doc.text(`Seller: ${inv.seller.name}`, 40, y);
  doc.text(`Buyer: ${inv.buyer.name}`, 310, y);
  y += 14;
  doc.setFontSize(9);
  doc.text(`GSTIN: ${inv.seller.gstin || "N/A"} (${INDIAN_STATES[inv.seller.stateCode] || inv.seller.stateCode})`, 40, y);
  doc.text(`GSTIN: ${inv.buyer.gstin || "Unregistered"} (${INDIAN_STATES[inv.buyer.stateCode] || inv.buyer.stateCode})`, 310, y);
  y += 14;
  doc.text(inv.seller.address || "", 40, y);
  doc.text(inv.buyer.address || "", 310, y);

  y += 28;
  doc.line(40, y, 555, y);
  y += 14;
  doc.setFontSize(9);
  doc.text("Item", 40, y);
  doc.text("HSN", 210, y);
  doc.text("Qty", 270, y);
  doc.text("Rate", 315, y);
  doc.text("GST%", 375, y);
  doc.text("Taxable", 425, y);
  doc.text("Total", 505, y);
  y += 6;
  doc.line(40, y, 555, y);

  for (const item of inv.computedItems) {
    y += 16;
    doc.text(item.description.slice(0, 30), 40, y);
    doc.text(item.hsn || "-", 210, y);
    doc.text(String(item.qty), 270, y);
    doc.text(item.rate.toFixed(2), 315, y);
    doc.text(`${item.gstRate}%`, 375, y);
    doc.text(item.taxableValue.toFixed(2), 425, y);
    doc.text(item.lineTotal.toFixed(2), 505, y);
  }

  y += 18;
  doc.line(40, y, 555, y);
  y += 18;
  doc.text(`Subtotal: INR ${inv.subtotal.toFixed(2)}`, 390, y);
  if (inv.supplyType === "INTRA") {
    y += 14;
    doc.text(`CGST: INR ${inv.totalCgst.toFixed(2)}`, 390, y);
    y += 14;
    doc.text(`SGST: INR ${inv.totalSgst.toFixed(2)}`, 390, y);
  } else {
    y += 14;
    doc.text(`IGST: INR ${inv.totalIgst.toFixed(2)}`, 390, y);
  }
  y += 16;
  doc.setFontSize(11);
  doc.text(`Grand Total: INR ${inv.grandTotal.toFixed(2)}`, 390, y);

  y += 26;
  doc.setFontSize(9);
  doc.text(`Amount in words: ${inv.amountInWords}`, 40, y);

  if (inv.notes) {
    y += 18;
    doc.text(`Notes: ${inv.notes}`, 40, y);
  }

  return doc;
}

export function downloadInvoicePdf(inv: CalculatedInvoice): void {
  const safeName = inv.invoiceNumber.replace(/[^A-Za-z0-9_-]/g, "_");
  buildInvoicePdf(inv).save(`Invoice_${safeName}.pdf`);
}
