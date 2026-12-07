import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, Plus, Trash2 } from "lucide-react";
import { DEFAULT_SELLER } from "./data/samples";
import {
  calculateInvoice,
  CalculatedInvoice,
  exportInvoicesCsv,
  INDIAN_STATES,
  InvoiceLineInput,
  PartyDetails,
} from "./lib/gst";
import { downloadInvoicePdf } from "./lib/pdf";
import {
  loadCatalogItems,
  loadCustomers,
  loadHistory,
  saveCatalogItems,
  saveCustomers,
  saveHistory,
} from "./lib/storage";

export default function App() {
  const [tab, setTab] = useState<"create" | "saved" | "history">("create");
  const [customers, setCustomers] = useState<PartyDetails[]>(loadCustomers);
  const [catalog, setCatalog] = useState<InvoiceLineInput[]>(loadCatalogItems);
  const [history, setHistory] = useState<CalculatedInvoice[]>(loadHistory);

  const [invoiceNumber, setInvoiceNumber] = useState(`INV-2026-${String(history.length + 1).padStart(3, "0")}`);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [seller, setSeller] = useState<PartyDetails>(DEFAULT_SELLER);
  const [buyer, setBuyer] = useState<PartyDetails>(customers[0] || DEFAULT_SELLER);
  const [items, setItems] = useState<InvoiceLineInput[]>([catalog[0] || { description: "Service", hsn: "9983", qty: 1, rate: 1000, gstRate: 18 }]);
  const [notes, setNotes] = useState("Thank you for your business.");

  const [newCustomer, setNewCustomer] = useState<PartyDetails>({ name: "", gstin: "", stateCode: "29", address: "" });
  const [newItem, setNewItem] = useState<InvoiceLineInput>({ description: "", hsn: "", qty: 1, rate: 0, gstRate: 18 });

  const calculated = useMemo(
    () => calculateInvoice({ invoiceNumber, date, seller, buyer, items, notes }),
    [invoiceNumber, date, seller, buyer, items, notes],
  );

  function saveAndDownload() {
    const nextHistory = [calculated, ...history];
    setHistory(nextHistory);
    saveHistory(nextHistory);
    downloadInvoicePdf(calculated);
    setInvoiceNumber(`INV-2026-${String(nextHistory.length + 1).padStart(3, "0")}`);
  }

  function downloadHistoryCsv() {
    const csv = exportInvoicesCsv(history);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gst_invoices_history.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function updateItem(idx: number, patch: Partial<InvoiceLineInput>) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }

  return (
    <div className="wrap">
      <header>
        <div>
          <h1 style={{ margin: 0 }}>GST Invoice Generator</h1>
          <small style={{ color: "#64748b" }}>Client-side CGST/SGST/IGST calculator + PDF & CSV export</small>
        </div>
        <div className="tabs">
          <button className={`btn ${tab === "create" ? "primary" : ""}`} onClick={() => setTab("create")}>Create Invoice</button>
          <button className={`btn ${tab === "saved" ? "primary" : ""}`} onClick={() => setTab("saved")}>Customers & Items</button>
          <button className={`btn ${tab === "history" ? "primary" : ""}`} onClick={() => setTab("history")}>History ({history.length})</button>
        </div>
      </header>

      {tab === "create" && (
        <>
          <div className="card grid2">
            <div>
              <label>Invoice Number</label>
              <input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
            </div>
            <div>
              <label>Invoice Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          <div className="grid2">
            <div className="card">
              <h3>Seller Details</h3>
              <label>Business Name</label>
              <input value={seller.name} onChange={(e) => setSeller({ ...seller, name: e.target.value })} />
              <label>GSTIN</label>
              <input value={seller.gstin} onChange={(e) => setSeller({ ...seller, gstin: e.target.value.toUpperCase() })} />
              <label>State</label>
              <select value={seller.stateCode} onChange={(e) => setSeller({ ...seller, stateCode: e.target.value })}>
                {Object.entries(INDIAN_STATES).map(([code, name]) => (
                  <option key={code} value={code}>{code} - {name}</option>
                ))}
              </select>
            </div>

            <div className="card">
              <h3>Buyer Details</h3>
              <label>Load Saved Customer</label>
              <select
                value=""
                onChange={(e) => {
                  const found = customers[Number(e.target.value)];
                  if (found) setBuyer(found);
                }}
              >
                <option value="">-- Select customer --</option>
                {customers.map((c, i) => <option key={i} value={i}>{c.name}</option>)}
              </select>
              <label>Customer Name</label>
              <input value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} />
              <label>GSTIN</label>
              <input value={buyer.gstin} onChange={(e) => setBuyer({ ...buyer, gstin: e.target.value.toUpperCase() })} />
              <label>Place of Supply (State)</label>
              <select value={buyer.stateCode} onChange={(e) => setBuyer({ ...buyer, stateCode: e.target.value })}>
                {Object.entries(INDIAN_STATES).map(([code, name]) => (
                  <option key={code} value={code}>{code} - {name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ margin: 0 }}>
                Line Items <span className="badge">{calculated.supplyType === "INTRA" ? "Intra-State (CGST+SGST)" : "Inter-State (IGST)"}</span>
              </h3>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <select
                  value=""
                  onChange={(e) => {
                    const found = catalog[Number(e.target.value)];
                    if (found) setItems((p) => [...p, { ...found }]);
                  }}
                >
                  <option value="">+ Add saved item</option>
                  {catalog.map((c, i) => <option key={i} value={i}>{c.description} (₹{c.rate})</option>)}
                </select>
                <button className="btn" onClick={() => setItems((p) => [...p, { description: "", hsn: "", qty: 1, rate: 0, gstRate: 18 }])}>
                  <Plus size={15} /> Blank Row
                </button>
              </div>
            </div>

            <table>
              <thead>
                <tr><th>Description</th><th>HSN</th><th>Qty</th><th>Rate</th><th>GST %</th><th>Total</th><th /></tr>
              </thead>
              <tbody>
                {items.map((it, idx) => (
                  <tr key={idx}>
                    <td><input value={it.description} onChange={(e) => updateItem(idx, { description: e.target.value })} /></td>
                    <td><input value={it.hsn} onChange={(e) => updateItem(idx, { hsn: e.target.value })} /></td>
                    <td><input type="number" min={0} value={it.qty} onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })} /></td>
                    <td><input type="number" min={0} value={it.rate} onChange={(e) => updateItem(idx, { rate: Number(e.target.value) })} /></td>
                    <td>
                      <select value={it.gstRate} onChange={(e) => updateItem(idx, { gstRate: Number(e.target.value) })}>
                        {[0, 5, 12, 18, 28].map((r) => <option key={r} value={r}>{r}%</option>)}
                      </select>
                    </td>
                    <td>₹{calculated.computedItems[idx]?.lineTotal.toFixed(2)}</td>
                    <td>
                      <button className="btn" onClick={() => setItems((p) => p.filter((_, i) => i !== idx))} disabled={items.length <= 1}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="totals" style={{ marginTop: "1rem" }}>
              <div>Subtotal: <strong>₹{calculated.subtotal.toFixed(2)}</strong></div>
              {calculated.supplyType === "INTRA" ? (
                <>
                  <div>CGST: ₹{calculated.totalCgst.toFixed(2)}</div>
                  <div>SGST: ₹{calculated.totalSgst.toFixed(2)}</div>
                </>
              ) : (
                <div>IGST: ₹{calculated.totalIgst.toFixed(2)}</div>
              )}
              <div style={{ fontSize: "1.15rem" }}>Grand Total: <strong>₹{calculated.grandTotal.toFixed(2)}</strong></div>
              <small style={{ color: "#475569" }}>{calculated.amountInWords}</small>
            </div>

            <label>Notes</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} />

            <div style={{ marginTop: "1rem" }}>
              <button className="btn primary" onClick={saveAndDownload}>
                <Download size={16} /> Save & Download PDF
              </button>
            </div>
          </div>
        </>
      )}

      {tab === "saved" && (
        <div className="grid2">
          <div className="card">
            <h3>Saved Customers ({customers.length})</h3>
            <label>Name</label>
            <input value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} />
            <label>GSTIN</label>
            <input value={newCustomer.gstin} onChange={(e) => setNewCustomer({ ...newCustomer, gstin: e.target.value.toUpperCase() })} />
            <label>State</label>
            <select value={newCustomer.stateCode} onChange={(e) => setNewCustomer({ ...newCustomer, stateCode: e.target.value })}>
              {Object.entries(INDIAN_STATES).map(([c, n]) => <option key={c} value={c}>{c} - {n}</option>)}
            </select>
            <button
              className="btn primary"
              style={{ marginTop: "0.75rem" }}
              onClick={() => {
                if (!newCustomer.name.trim()) return;
                const next = [...customers, newCustomer];
                setCustomers(next);
                saveCustomers(next);
                setNewCustomer({ name: "", gstin: "", stateCode: "29", address: "" });
              }}
            >
              Add Customer
            </button>
          </div>
          <div className="card">
            <h3>Saved Items ({catalog.length})</h3>
            <label>Description</label>
            <input value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} />
            <label>HSN Code</label>
            <input value={newItem.hsn} onChange={(e) => setNewItem({ ...newItem, hsn: e.target.value })} />
            <label>Default Rate</label>
            <input type="number" value={newItem.rate} onChange={(e) => setNewItem({ ...newItem, rate: Number(e.target.value) })} />
            <button
              className="btn primary"
              style={{ marginTop: "0.75rem" }}
              onClick={() => {
                if (!newItem.description.trim()) return;
                const next = [...catalog, newItem];
                setCatalog(next);
                saveCatalogItems(next);
                setNewItem({ description: "", hsn: "", qty: 1, rate: 0, gstRate: 18 });
              }}
            >
              Add Item
            </button>
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <h3 style={{ margin: 0 }}>Invoice History</h3>
            <button className="btn primary" onClick={downloadHistoryCsv} disabled={history.length === 0}>
              <FileSpreadsheet size={16} /> Export CSV
            </button>
          </div>
          {history.length === 0 ? (
            <p style={{ color: "#64748b" }}>No saved invoices yet. Create one to see it here.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Invoice #</th><th>Date</th><th>Buyer</th><th>Supply</th><th>Total</th><th /></tr>
              </thead>
              <tbody>
                {history.map((inv) => (
                  <tr key={inv.id}>
                    <td>{inv.invoiceNumber}</td>
                    <td>{inv.date}</td>
                    <td>{inv.buyer.name}</td>
                    <td>{inv.supplyType}</td>
                    <td>₹{inv.grandTotal.toFixed(2)}</td>
                    <td><button className="btn" onClick={() => downloadInvoicePdf(inv)}><Download size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
