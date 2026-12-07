import { describe, expect, it } from "vitest";
import { calculateInvoice, exportInvoicesCsv, numberToIndianWords } from "../src/lib/gst";
import { buildInvoicePdf } from "../src/lib/pdf";

describe("gst-invoice-generator", () => {
  const seller = { name: "Seller Co", gstin: "29ABCDE1234F1Z5", stateCode: "29", address: "Belagavi" };

  it("computes intra-state CGST + SGST split accurately", () => {
    const buyer = { name: "Local Buyer", gstin: "29ZZZZZ1234F1Z5", stateCode: "29", address: "Bengaluru" };
    const inv = calculateInvoice({
      invoiceNumber: "INV-1",
      date: "2026-12-06",
      seller,
      buyer,
      items: [{ description: "Consulting", hsn: "9983", qty: 2, rate: 500, gstRate: 18 }],
    });
    expect(inv.supplyType).toBe("INTRA");
    expect(inv.subtotal).toBe(1000);
    expect(inv.totalCgst).toBe(90);
    expect(inv.totalSgst).toBe(90);
    expect(inv.totalIgst).toBe(0);
    expect(inv.grandTotal).toBe(1180);
  });

  it("computes inter-state IGST for different state codes", () => {
    const buyer = { name: "Outstation Buyer", gstin: "27ZZZZZ1234F1Z5", stateCode: "27", address: "Pune" };
    const inv = calculateInvoice({
      invoiceNumber: "INV-2",
      date: "2026-12-06",
      seller,
      buyer,
      items: [{ description: "Hardware", hsn: "8471", qty: 1, rate: 2000, gstRate: 12 }],
    });
    expect(inv.supplyType).toBe("INTER");
    expect(inv.totalCgst).toBe(0);
    expect(inv.totalSgst).toBe(0);
    expect(inv.totalIgst).toBe(240);
    expect(inv.grandTotal).toBe(2240);
  });

  it("formats Indian numbering system words with Lakh, Crore, and Paise", () => {
    expect(numberToIndianWords(0)).toBe("Rupees Zero Only");
    expect(numberToIndianWords(123456.78)).toBe(
      "Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Seventy Eight Paise Only",
    );
    expect(numberToIndianWords(10500000)).toBe("Rupees One Crore Five Lakh Only");
  });

  it("exports CSV with proper quote escaping", () => {
    const buyer = { name: 'Acme, "India" Ltd', gstin: "29ZZZZZ1234F1Z5", stateCode: "29", address: "KA" };
    const inv = calculateInvoice({
      invoiceNumber: "INV-3",
      date: "2026-12-06",
      seller,
      buyer,
      items: [{ description: "Item", hsn: "1001", qty: 1, rate: 100, gstRate: 5 }],
    });
    const csv = exportInvoicesCsv([inv]);
    expect(csv).toContain('"Acme, ""India"" Ltd"');
    expect(csv).toContain("105.00");
  });

  it("generates a valid PDF document via jsPDF", () => {
    const buyer = { name: "Client", gstin: "29ZZZZZ1234F1Z5", stateCode: "29", address: "KA" };
    const inv = calculateInvoice({
      invoiceNumber: "INV-PDF-1",
      date: "2026-12-06",
      seller,
      buyer,
      items: [{ description: "Design", hsn: "998314", qty: 1, rate: 1000, gstRate: 18 }],
    });
    const doc = buildInvoicePdf(inv);
    const pdfOutput = doc.output();
    expect(pdfOutput.startsWith("%PDF-")).toBe(true);
  });
});
