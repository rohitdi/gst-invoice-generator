import { InvoiceLineInput, PartyDetails } from "../lib/gst";

export const DEFAULT_SELLER: PartyDetails = {
  name: "Belagavi Digital Works",
  gstin: "29ABCDE1234F1Z5",
  stateCode: "29",
  address: "Tilakwadi, Belagavi, Karnataka",
};

export const SAMPLE_CUSTOMERS: PartyDetails[] = [
  {
    name: "Kaveri Retail Pvt Ltd",
    gstin: "29PQRST5678G1Z2",
    stateCode: "29",
    address: "Indiranagar, Bengaluru, Karnataka",
  },
  {
    name: "Sahyadri Traders",
    gstin: "27LMNOP9999H1Z8",
    stateCode: "27",
    address: "Kothrud, Pune, Maharashtra",
  },
];

export const SAMPLE_CATALOG_ITEMS: InvoiceLineInput[] = [
  { description: "Web Design & Setup", hsn: "998314", qty: 1, rate: 15000, gstRate: 18 },
  { description: "Annual Maintenance Plan", hsn: "998313", qty: 1, rate: 6000, gstRate: 18 },
  { description: "Printed User Manual", hsn: "4901", qty: 10, rate: 150, gstRate: 5 },
];
