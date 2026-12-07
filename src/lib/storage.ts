import { CalculatedInvoice, InvoiceLineInput, PartyDetails } from "./gst";
import { SAMPLE_CATALOG_ITEMS, SAMPLE_CUSTOMERS } from "../data/samples";

const KEYS = {
  customers: "gst_customers_v1",
  items: "gst_items_v1",
  history: "gst_history_v1",
};

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const loadCustomers = (): PartyDetails[] => loadJson(KEYS.customers, SAMPLE_CUSTOMERS);
export const saveCustomers = (v: PartyDetails[]) => saveJson(KEYS.customers, v);
export const loadCatalogItems = (): InvoiceLineInput[] => loadJson(KEYS.items, SAMPLE_CATALOG_ITEMS);
export const saveCatalogItems = (v: InvoiceLineInput[]) => saveJson(KEYS.items, v);
export const loadHistory = (): CalculatedInvoice[] => loadJson(KEYS.history, []);
export const saveHistory = (v: CalculatedInvoice[]) => saveJson(KEYS.history, v);
