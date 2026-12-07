export const INDIAN_STATES: Record<string, string> = {
  "07": "Delhi",
  "24": "Gujarat",
  "27": "Maharashtra",
  "29": "Karnataka",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "36": "Telangana",
};

export interface PartyDetails {
  name: string;
  gstin: string;
  stateCode: string;
  address: string;
}

export interface InvoiceLineInput {
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  gstRate: number;
}

export interface ComputedLineItem extends InvoiceLineInput {
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  lineTotal: number;
}

export interface InvoiceInput {
  invoiceNumber: string;
  date: string;
  seller: PartyDetails;
  buyer: PartyDetails;
  items: InvoiceLineInput[];
  notes?: string;
}

export interface CalculatedInvoice extends InvoiceInput {
  id: string;
  supplyType: "INTRA" | "INTER";
  computedItems: ComputedLineItem[];
  subtotal: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  grandTotal: number;
  amountInWords: string;
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigitWords(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${TENS[t]} ${ONES[o]}` : TENS[t];
}

function integerToIndianWords(num: number): string {
  if (num === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(num / 10_000_000);
  num %= 10_000_000;
  const lakh = Math.floor(num / 100_000);
  num %= 100_000;
  const thousand = Math.floor(num / 1000);
  num %= 1000;
  const hundred = Math.floor(num / 100);
  const rest = num % 100;

  if (crore) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigitWords(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigitWords(thousand)} Thousand`);
  if (hundred) parts.push(`${ONES[hundred]} Hundred`);
  if (rest) parts.push(twoDigitWords(rest));
  return parts.join(" ");
}

export function numberToIndianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "Rupees Zero Only";
  const totalPaise = Math.round(amount * 100);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;
  const rupeeText = integerToIndianWords(rupees);
  if (paise > 0) {
    return `Rupees ${rupeeText} and ${twoDigitWords(paise)} Paise Only`;
  }
  return `Rupees ${rupeeText} Only`;
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function calculateInvoice(input: InvoiceInput, id = `inv-${Date.now()}`): CalculatedInvoice {
  const supplyType = input.seller.stateCode === input.buyer.stateCode ? "INTRA" : "INTER";

  const computedItems: ComputedLineItem[] = input.items.map((item) => {
    const qty = Math.max(0, Number(item.qty) || 0);
    const rate = Math.max(0, Number(item.rate) || 0);
    const gstRate = Math.max(0, Number(item.gstRate) || 0);
    const taxableValue = round2(qty * rate);
    const totalTax = round2((taxableValue * gstRate) / 100);

    let cgst = 0;
    let sgst = 0;
    let igst = 0;
    if (supplyType === "INTRA") {
      cgst = round2(totalTax / 2);
      sgst = round2(totalTax - cgst);
    } else {
      igst = totalTax;
    }

    return {
      ...item,
      qty,
      rate,
      gstRate,
      taxableValue,
      cgst,
      sgst,
      igst,
      lineTotal: round2(taxableValue + cgst + sgst + igst),
    };
  });

  const subtotal = round2(computedItems.reduce((s, i) => s + i.taxableValue, 0));
  const totalCgst = round2(computedItems.reduce((s, i) => s + i.cgst, 0));
  const totalSgst = round2(computedItems.reduce((s, i) => s + i.sgst, 0));
  const totalIgst = round2(computedItems.reduce((s, i) => s + i.igst, 0));
  const grandTotal = round2(subtotal + totalCgst + totalSgst + totalIgst);

  return {
    ...input,
    id,
    supplyType,
    computedItems,
    subtotal,
    totalCgst,
    totalSgst,
    totalIgst,
    grandTotal,
    amountInWords: numberToIndianWords(grandTotal),
  };
}

function csvCell(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportInvoicesCsv(invoices: CalculatedInvoice[]): string {
  const header = [
    "Invoice No",
    "Date",
    "Buyer Name",
    "Buyer GSTIN",
    "Supply Type",
    "Subtotal",
    "CGST",
    "SGST",
    "IGST",
    "Grand Total",
  ];
  const rows = invoices.map((inv) =>
    [
      inv.invoiceNumber,
      inv.date,
      inv.buyer.name,
      inv.buyer.gstin,
      inv.supplyType,
      inv.subtotal.toFixed(2),
      inv.totalCgst.toFixed(2),
      inv.totalSgst.toFixed(2),
      inv.totalIgst.toFixed(2),
      inv.grandTotal.toFixed(2),
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}
